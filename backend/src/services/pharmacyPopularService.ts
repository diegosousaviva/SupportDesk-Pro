export const PHARMACY_POPULAR_URL =
  "https://farmaciapopular-autorizador.saude.gov.br/farmaciapopular-autorizador/services/ServicoSolicitacaoWS?wsdl";

export interface PharmacyPopularStatus {
  status: "available" | "unavailable";
  message: string;
  checkedAt: string;
}

const TIMEOUT_MS = 10_000;
const CACHE_DURATION_MS = 15_000;
const MAX_RESPONSE_BYTES = 512 * 1024;
let cachedResult: PharmacyPopularStatus | undefined;
let pendingCheck: Promise<PharmacyPopularStatus> | undefined;

async function checkAuthorizer(): Promise<PharmacyPopularStatus> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
  try {
    const response = await fetch(PHARMACY_POPULAR_URL, {
      signal: controller.signal,
      redirect: "error",
      headers: { Accept: "application/wsdl+xml, application/xml, text/xml" },
    });
    if (!response.ok || !response.body) {
      await response.body?.cancel();
      return {
        status: "unavailable",
        message: "O endereço do autorizador não respondeu normalmente. Tente verificar novamente em instantes.",
        checkedAt: new Date().toISOString(),
      };
    }
    reader = response.body.getReader();
    const decoder = new TextDecoder();
    let document = "";
    let bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_RESPONSE_BYTES) throw new Error("Unexpected authorizer response size.");
      document += decoder.decode(value, { stream: true });
    }
    document += decoder.decode();
    const available =
      /<(?:[\w.-]+:)?definitions\b/.test(document) &&
      document.includes("http://schemas.xmlsoap.org/wsdl/") &&
      /<(?:[\w.-]+:)?service\b[^>]*\bname\s*=\s*["']ServicoSolicitacaoWSService["']/.test(document);
    return {
      status: available ? "available" : "unavailable",
      message: available
        ? "O endereço do autorizador respondeu e retornou a descrição esperada do serviço."
        : "O endereço respondeu, mas não retornou a descrição esperada do autorizador. Tente novamente em instantes.",
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return {
      status: "unavailable",
      message: controller.signal.aborted
        ? "O autorizador não respondeu em até 10 segundos. Pode haver indisponibilidade ou lentidão."
        : "Não foi possível acessar o autorizador a partir do servidor. Pode haver indisponibilidade ou falha de conexão.",
      checkedAt: new Date().toISOString(),
    };
  } finally {
    clearTimeout(timeout);
    await reader?.cancel().catch(() => {});
  }
}

export function getPharmacyPopularStatus(): Promise<PharmacyPopularStatus> {
  if (cachedResult && Date.now() - Date.parse(cachedResult.checkedAt) < CACHE_DURATION_MS) {
    return Promise.resolve(cachedResult);
  }
  pendingCheck ??= checkAuthorizer()
    .then((result) => {
      cachedResult = result;
      return result;
    })
    .finally(() => { pendingCheck = undefined; });
  return pendingCheck;
}
