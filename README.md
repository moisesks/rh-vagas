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

## Assistente IA (NVIDIA)

A aba **Assistente IA** usa a API gratuita da NVIDIA ([build.nvidia.com](https://build.nvidia.com)), compatível com a da OpenAI.

1. Gere uma chave em build.nvidia.com (começa com `nvapi-`).
2. Na Vercel, em **Settings → Environment Variables**, crie `NVIDIA_API_KEY` com a chave e faça um novo deploy.
3. Opcional: `NVIDIA_MODELO` troca o modelo (padrão `nvidia/nemotron-3.5-lightning-30b-a3b`).

A chave fica só no servidor (`app/api/assistente/route.ts`). Sem ela, a aba responde com uma triagem simulada.

## Login

O login é simulado: a tela `/login` só pede para escolher o perfil e clicar em **Continuar**. Nada é verificado.
