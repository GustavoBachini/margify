import { ContactsPage } from "@/components/contacts-page";

export default function ClientesPage() {
  return (
    <ContactsPage
      tipo="Cliente"
      noun="cliente"
      addLabel="+ Novo cliente"
      searchPlaceholder="Buscar cliente..."
      emptyLabel="Nenhum cliente cadastrado ainda."
    />
  );
}
