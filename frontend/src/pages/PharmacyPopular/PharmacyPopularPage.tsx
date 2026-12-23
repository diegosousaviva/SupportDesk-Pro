import { useEffect, useRef, useState } from "react";
import { Alert, AlertTitle, Button, Paper, Stack, Typography } from "@mui/material";
import LocalPharmacyOutlinedIcon from "@mui/icons-material/LocalPharmacyOutlined";
import RefreshOutlinedIcon from "@mui/icons-material/RefreshOutlined";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import MainLayout from "../../components/layout/MainLayout";
import PageHeader from "../../components/common/PageHeader";
import { checkPharmacyPopular, PHARMACY_POPULAR_URL } from "../../services/pharmacyPopularService";
import type { PharmacyPopularStatus } from "../../services/pharmacyPopularService";

export default function PharmacyPopularPage() {
  const [result, setResult] = useState<PharmacyPopularStatus | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);

  useEffect(() => () => { request.current?.abort(); }, []);

  async function handleCheck() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setChecking(true);
    setError("");
    setResult(null);
    try {
      setResult(await checkPharmacyPopular(controller.signal));
    } catch (checkError) {
      if (!controller.signal.aborted) {
        setError(checkError instanceof Error ? checkError.message : "Não foi possível realizar a verificação.");
      }
    } finally {
      if (!controller.signal.aborted) setChecking(false);
      request.current = null;
    }
  }

  return (
    <MainLayout title="Farmácia Popular">
      <PageHeader title="Farmácia Popular" subtitle="Consulte a disponibilidade do endereço do autorizador." />
      <Paper sx={{ p: { xs: 2.5, md: 4 }, maxWidth: 850 }}>
        <Stack spacing={3}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <LocalPharmacyOutlinedIcon color="primary" sx={{ fontSize: 32 }} />
            <Typography variant="h6" fontWeight={700}>Verificar disponibilidade</Typography>
          </Stack>
          <Typography color="text.secondary">
            Clique para consultar se o endereço do autorizador do Farmácia Popular está acessível.
            A consulta é feita pelo servidor do Suporte Droga Viva e pode levar até 10 segundos.
          </Typography>
          <Button
            variant="contained"
            size="large"
            loading={checking}
            loadingPosition="start"
            startIcon={<RefreshOutlinedIcon />}
            onClick={() => { void handleCheck(); }}
            sx={{ alignSelf: "flex-start" }}
          >
            {checking ? "Verificando..." : "Verificar agora"}
          </Button>
          <Stack spacing={1} aria-live="polite" aria-busy={checking}>
            {checking && <Typography color="text.secondary">Consultando o autorizador...</Typography>}
            {error && (
              <Alert severity="warning">
                <AlertTitle>Verificação não concluída</AlertTitle>
                Não foi possível consultar pelo Suporte Droga Viva. Tente novamente ou abra o endereço abaixo.
              </Alert>
            )}
            {result && (
              <>
                <Alert severity={result.status === "available" ? "success" : "error"}>
                  <AlertTitle>
                    {result.status === "available" ? "Autorizador acessível" : "Autorizador indisponível nesta verificação"}
                  </AlertTitle>
                  {result.message}
                </Alert>
                <Typography variant="body2" color="text.secondary">
                  Última verificação em {new Date(result.checkedAt).toLocaleString("pt-BR")}.
                </Typography>
              </>
            )}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            O resultado confirma o acesso ao endereço consultado. A autorização de vendas também depende
            das demais etapas do serviço. Resultados podem ser reutilizados por até 15 segundos.
          </Typography>
          <Button
            component="a"
            href={PHARMACY_POPULAR_URL}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<OpenInNewOutlinedIcon />}
            sx={{ alignSelf: "flex-start" }}
          >
            Abrir endereço do autorizador
          </Button>
        </Stack>
      </Paper>
    </MainLayout>
  );
}
