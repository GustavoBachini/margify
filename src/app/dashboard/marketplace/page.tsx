import { redirect } from "next/navigation";

/** Recurso desativado enquanto o Margify é usado de forma pessoal. */
export default function MarketplacePage() {
  redirect("/dashboard");
}
