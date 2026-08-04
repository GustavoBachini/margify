/**
 * Códigos de ativação do plano Pro.
 *
 * Formato: `MGFY-AAAA-BBBB-CCCC-DDDD` (16 caracteres úteis)
 *   - 1º caractere  = plano  ("M" = mensal 30 dias, "V" = vitalícia)
 *   - 2º ao 8º      = identificador aleatório do código
 *   - 9º ao 16º     = assinatura HMAC-SHA256 truncada do bloco acima
 *
 * A assinatura impede que alguém invente um código no chute — só quem tem o
 * segredo (`scripts/gerar-codigos.mjs`) consegue gerar códigos válidos.
 *
 * LIMITAÇÃO CONHECIDA: como o app roda 100% no navegador, o segredo vai junto
 * no bundle e a validação acontece no cliente. Isso significa que (a) o mesmo
 * código pode ser ativado em quantos dispositivos quiserem e (b) alguém com
 * conhecimento técnico consegue burlar. Para resolver de verdade é preciso um
 * backend que registre cada código como usado — ver README de licenciamento.
 */

/** Alfabeto sem caracteres ambíguos (sem I, L, O, 0, 1) para digitação manual. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

const PAYLOAD_LENGTH = 8;
const SIGNATURE_LENGTH = 8;
const CODE_LENGTH = PAYLOAD_LENGTH + SIGNATURE_LENGTH;

export const LICENSE_SECRET =
  process.env.NEXT_PUBLIC_MARGIFY_LICENSE_SECRET ?? "margify-chave-padrao-trocar-antes-de-vender";

export type PlanoPro = "mensal" | "vitalicia";

export const PLANO_POR_LETRA: Record<string, PlanoPro> = {
  M: "mensal",
  V: "vitalicia",
};

export const DIAS_PLANO_MENSAL = 30;

/** Converte bytes em caracteres do alfabeto legível. */
export function bytesToCode(bytes: Uint8Array, length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i % bytes.length] % ALPHABET.length];
  }
  return out;
}

async function hmacBytes(payload: string): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(LICENSE_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return new Uint8Array(signature);
}

/** Assinatura derivada do payload — mesma lógica usada pelo gerador em Node. */
export async function signPayload(payload: string): Promise<string> {
  return bytesToCode(await hmacBytes(payload), SIGNATURE_LENGTH);
}

/** Remove hífens, espaços e o prefixo MGFY, deixando só os 16 caracteres úteis. */
export function normalizeCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .replace(/^MGFY/, "");
}

/** `M7K2P9XQ...` -> `MGFY-M7K2-P9XQ-...` */
export function formatCode(raw: string): string {
  const groups = raw.match(/.{1,4}/g) ?? [];
  return ["MGFY", ...groups].join("-");
}

export type ValidationResult =
  | { ok: true; plano: PlanoPro; codigo: string }
  | { ok: false; motivo: "formato" | "invalido" };

export async function validateCode(input: string): Promise<ValidationResult> {
  const raw = normalizeCode(input);

  if (raw.length !== CODE_LENGTH) return { ok: false, motivo: "formato" };

  const payload = raw.slice(0, PAYLOAD_LENGTH);
  const signature = raw.slice(PAYLOAD_LENGTH);
  const plano = PLANO_POR_LETRA[payload[0]];

  if (!plano) return { ok: false, motivo: "invalido" };
  if ((await signPayload(payload)) !== signature) return { ok: false, motivo: "invalido" };

  return { ok: true, plano, codigo: formatCode(raw) };
}
