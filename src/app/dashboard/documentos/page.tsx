import { FileText } from "lucide-react";
import { ComingSoon } from "@/components/coming-soon";

export default function DocumentosPage() {
  return (
    <ComingSoon
      icon={FileText}
      title="Documentos"
      description="Guarde notas fiscais, contratos e comprovantes junto dos seus produtos e vendas. Estamos preparando o upload e a organização por categoria."
    />
  );
}
