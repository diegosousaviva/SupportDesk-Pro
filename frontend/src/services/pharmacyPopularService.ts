import { API_BASE_URL } from "./apiBaseUrl";
import { getAuthToken } from "./sessionService";

export const PHARMACY_POPULAR_URL =
  "https://farmaciapopular-autorizador.saude.gov.br/farmaciapopular-autorizador/services/ServicoSolicitacaoWS?wsdl";

export interface PharmacyPopularStatus {
  status: "available" | "unavailable";
  message: string;
  checkedAt: string;
}

export async function checkPharmacyPopular(signal: AbortSignal): Promise<PharmacyPopularStatus> {
  const token = getAuthToken();
  if (!token) throw new Error("Sua sessão expirou. Entre novamente.");
  const response = await fetch(`${API_BASE_URL}/api/pharmacy-popular/status`, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
    cache: "no-store",
  });
  const data = await response.json() as {
    success: boolean;
    result?: PharmacyPopularStatus;
    message?: string;
  };
  if (!response.ok || !data.success || !data.result) {
    throw new Error(data.message || "Não foi possível realizar a verificação. Tente novamente.");
  }
  return data.result;
}
