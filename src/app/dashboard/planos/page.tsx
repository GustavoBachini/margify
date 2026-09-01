import { redirect } from "next/navigation";

/** A rota antiga continua segura para favoritos e links salvos. */
export default function PlanosPage() {
  redirect("/dashboard");
}
