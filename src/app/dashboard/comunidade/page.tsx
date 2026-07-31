import { MessagesSquare } from "lucide-react";
import { ComingSoon } from "@/components/coming-soon";

export default function ComunidadePage() {
  return (
    <ComingSoon
      icon={MessagesSquare}
      title="Comunidade Pro"
      description="Troque experiências, dicas de precificação e fornecedores com outros donos de negócio que usam o Margify."
    />
  );
}
