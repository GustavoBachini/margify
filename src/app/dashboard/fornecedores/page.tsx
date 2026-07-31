import { ContactsPage } from "@/components/contacts-page";

export default function FornecedoresPage() {
  return (
    <ContactsPage
      tipo="Fornecedor"
      noun="fornecedor"
      addLabel="+ Novo fornecedor"
      searchPlaceholder="Buscar fornecedor..."
      emptyLabel="Nenhum fornecedor cadastrado ainda."
    />
  );
}
