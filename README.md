This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Backup no Supabase

O app funciona localmente por padrão. Para manter uma cópia na nuvem:

1. Crie um projeto no [Supabase](https://supabase.com/dashboard).
2. Execute [supabase/schema.sql](supabase/schema.sql) no **SQL Editor** do projeto.
3. Crie um usuário em **Authentication > Users**, com e-mail e senha.
4. Copie `.env.example` para `.env.local` e preencha a URL e a chave pública do projeto.
5. Reinicie `npm run dev` e entre com o usuário criado.

Com o Supabase configurado, produtos, vendas, clientes, despesas e anúncios são restaurados no início e sincronizados após cada alteração. Nunca use uma chave secret ou `service_role` no arquivo `.env.local`.

Quando uma atualização alterar o arquivo `supabase/schema.sql`, execute-o novamente no SQL Editor. Ele atualiza a estrutura sem apagar suas coleções existentes.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
