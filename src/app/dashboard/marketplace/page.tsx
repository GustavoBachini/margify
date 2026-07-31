import { Store } from "lucide-react";
import { ComingSoon } from "@/components/coming-soon";

export default function MarketplacePage() {
  return (
    <ComingSoon
      icon={Store}
      title="Marketplace"
      description="Divulgue os produtos do seu estoque para outros lojistas da comunidade Margify e encontre fornecedores próximos de você."
    />
  );
}
