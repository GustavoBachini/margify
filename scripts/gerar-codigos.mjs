#!/usr/bin/env node
/**
 * Gerador de códigos de ativação do Margify Pro.
 *
 * Uso:
 *   node scripts/gerar-codigos.mjs mensal 10      # 10 códigos de 30 dias
 *   node scripts/gerar-codigos.mjs vitalicia 5    # 5 códigos vitalícios
 *
 * O segredo precisa ser o MESMO usado pelo app. Em produção defina
 * NEXT_PUBLIC_MARGIFY_LICENSE_SECRET no ambiente (e no .env.local do projeto)
 * antes de gerar qualquer código para venda.
 */

import { createHmac, randomBytes } from "node:crypto";

const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const PAYLOAD_LENGTH = 8;
const SIGNATURE_LENGTH = 8;

const SECRET =
  process.env.NEXT_PUBLIC_MARGIFY_LICENSE_SECRET ?? "margify-chave-padrao-trocar-antes-de-vender";

const LETRA_POR_PLANO = { mensal: "M", vitalicia: "V" };

function bytesToCode(bytes, length) {
  let out = "";
  for (let i = 0; i < length; i++) {
    out += ALPHABET[bytes[i % bytes.length] % ALPHABET.length];
  }
  return out;
}

function signPayload(payload) {
  const digest = createHmac("sha256", SECRET).update(payload).digest();
  return bytesToCode(new Uint8Array(digest), SIGNATURE_LENGTH);
}

function formatCode(raw) {
  return ["MGFY", ...raw.match(/.{1,4}/g)].join("-");
}

function gerarCodigo(plano) {
  const letra = LETRA_POR_PLANO[plano];
  const aleatorio = bytesToCode(new Uint8Array(randomBytes(32)), PAYLOAD_LENGTH - 1);
  const payload = letra + aleatorio;
  return formatCode(payload + signPayload(payload));
}

const [, , plano = "mensal", quantidadeArg = "1"] = process.argv;
const quantidade = Number(quantidadeArg);

if (!LETRA_POR_PLANO[plano]) {
  console.error(`Plano inválido: "${plano}". Use "mensal" ou "vitalicia".`);
  process.exit(1);
}

if (!Number.isInteger(quantidade) || quantidade < 1) {
  console.error(`Quantidade inválida: "${quantidadeArg}".`);
  process.exit(1);
}

if (SECRET.includes("chave-padrao")) {
  console.warn("AVISO: usando o segredo padrão. Defina NEXT_PUBLIC_MARGIFY_LICENSE_SECRET antes de vender.\n");
}

console.log(`# ${quantidade} código(s) — plano ${plano}\n`);
for (let i = 0; i < quantidade; i++) {
  console.log(gerarCodigo(plano));
}
