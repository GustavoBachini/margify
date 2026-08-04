"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DIAS_PLANO_MENSAL, type PlanoPro } from "@/lib/license/codes";

export type LicencaAtiva = {
  plano: PlanoPro;
  codigo: string;
  ativadoEmISO: string;
  /** `null` para a licença vitalícia. */
  expiraEmISO: string | null;
};

type LicenseState = {
  licenca: LicencaAtiva | null;
  ativar: (plano: PlanoPro, codigo: string) => void;
  desativar: () => void;
};

function calcularExpiracao(plano: PlanoPro, base: Date): string | null {
  if (plano === "vitalicia") return null;
  const expira = new Date(base);
  expira.setDate(expira.getDate() + DIAS_PLANO_MENSAL);
  return expira.toISOString();
}

export const useLicenseStore = create<LicenseState>()(
  persist(
    (set) => ({
      licenca: null,
      ativar: (plano, codigo) => {
        const agora = new Date();
        set({
          licenca: {
            plano,
            codigo,
            ativadoEmISO: agora.toISOString(),
            expiraEmISO: calcularExpiracao(plano, agora),
          },
        });
      },
      desativar: () => set({ licenca: null }),
    }),
    {
      name: "margify:licenca",
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
    }
  )
);

/** Uma licença mensal vencida deixa de valer — vitalícia nunca expira. */
export function licencaEstaValida(licenca: LicencaAtiva | null): boolean {
  if (!licenca) return false;
  if (!licenca.expiraEmISO) return true;
  return new Date(licenca.expiraEmISO).getTime() > Date.now();
}

export function diasRestantes(licenca: LicencaAtiva | null): number | null {
  if (!licenca?.expiraEmISO) return null;
  const ms = new Date(licenca.expiraEmISO).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}
