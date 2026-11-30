# Buscar longe, lugares perto — Agência Encruza

Site mobile-first do projeto transmídia **Buscar longe, lugares perto** (Agência Encruza · UC Duale Band 2026/2), pensado para abertura via QR Code no celular, com envio de histórias de família, mural ao vivo, painel de moderação, contador de visitas por origem e modo telão para a apresentação de 02/12.

---

## Rotas do projeto

- `/` — Página única para visitantes (aceita `?origem=outdoor`, `?origem=metro`, `?origem=onibus`, `?origem=apresentacao`)
- `/r/[origem]` — Endereço curto e estável para os QR Codes (redireciona para `/?origem=<origem>`; se `REDIRECT_TARGET_URL` estiver configurada na Vercel, redireciona para o novo domínio sem precisar reimprimir)
- `/admin` — Painel de moderação (ocultar, reexibir, segurar para apagar), visitas por origem e download de QR Codes em SVG e PNG (1200×1200 px)
- `/telao` — Modo telão para projeção ao vivo durante a apresentação

---

## 1. Como configurar o Supabase (grátis)

1. Crie um projeto gratuito no [Supabase](https://supabase.com/).
2. No menu lateral, abra **SQL Editor** → **New query**.
3. Copie e execute o conteúdo completo de `supabase/schema.sql`.
4. Em **Project Settings → API** (ou **API Keys**), copie:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `service_role` ou `Secret key` (`sb_secret_...`) → `SUPABASE_SERVICE_ROLE_KEY` (ou `SUPABASE_SECRET_KEY`)
   - *(Opcional, para WebSocket Realtime direto no navegador)* `anon public` ou `Publishable key` (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ou `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). Sem ela, o mural sincroniza automaticamente a cada 4 segundos via `/api/stories`.

---

## 2. Como subir no GitHub e publicar na Vercel

1. Crie um repositório no GitHub e faça push do commit inicial deste diretório:
   ```bash
   git remote add origin https://github.com/SEU-USUARIO/buscar-longe-lugares-perto.git
   git push -u origin main
   ```
2. Acesse a [Vercel](https://vercel.com/), clique em **Add New → Project** e importe o repositório do GitHub.
3. Em **Environment Variables**, cadastre:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (ou `SUPABASE_SECRET_KEY`)
   - *(Opcional)* `NEXT_PUBLIC_SUPABASE_ANON_KEY` (ou `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`)
   - `ADMIN_PASSWORD` (defina uma senha forte para o painel `/admin`)
   - *(Opcional)* `REDIRECT_TARGET_URL` (só preencha se no futuro quiser redirecionar os QR Codes impressos para outro domínio)
4. Clique em **Deploy**.

> **Rodando localmente sem Supabase:** se `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estiverem vazias em desenvolvimento, o site grava automaticamente em `.data/store.json` para você testar tudo na hora.

---

## 3. Como atualizar textos, fotos, Mesacast e Documentário

- **Textos, YouTube do Mesacast e link do Documentário**: edite `src/config/site-content.ts`:
  - `SITE_CONTENT.mesacast.youtubeUrl` → cole o link do vídeo no YouTube
  - `SITE_CONTENT.documentary.url` → cole o link final do documentário
  - `SITE_CONTENT.aboutParagraphs` → ajuste os parágrafos se necessário
- **Fotos do editorial**: substitua os arquivos em `public/editorial/` (ou ajuste a lista `EDITORIAL_PHOTOS` em `src/config/site-content.ts`).

---

## 4. QR Codes em SVG e PNG (alta resolução)

Depois que o site estiver no ar na Vercel com seu endereço definitivo:

- **Opção A (pelo navegador):** acesse `https://SEU-DOMINIO.vercel.app/admin`, vá na aba **QR Codes (SVG/PNG)** e baixe cada arquivo com 1 clique (`SVG` vetorial e `PNG 1200×1200 px` com margem branca).
- **Opção B (pelo terminal):**
  ```bash
  BASE_URL=https://SEU-DOMINIO.vercel.app npm run generate:qr
  ```
  Os arquivos são salvos em `public/qrcodes/` (`geral`, `outdoor`, `metro`, `onibus`, `apresentacao`).
