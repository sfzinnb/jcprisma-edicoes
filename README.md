# JCPrisma Edições — site institucional

Site estático (HTML + CSS + JavaScript puro) da editora musical **JCPrisma Edições**, união da **JC Edições** com a **Prisma Music**. O objetivo é apresentar os quatro repertórios no Spotify e encaminhar autores e interessados ao WhatsApp para solicitar autorização de uso das músicas.

## Estrutura

```
index.html              página completa, SEO, JSON-LD, playlists e modal
assets/css/styles.css   identidade visual, layout responsivo e animações
assets/js/main.js       menu mobile, reveal on scroll, modal e formulário de autorização
assets/img/logo.svg     logotipo principal (emblema dourado em azul)
assets/img/logo-mark.svg logotipo compacto para cabeçalho/rodapé
assets/img/favicon.svg  favicon
```

## Como abrir

Não há etapa de build. Abra `index.html` no navegador ou sirva a pasta com qualquer servidor estático, por exemplo:

```bash
npx serve .
# ou
python -m http.server 8765
```

> Os embeds do Spotify exigem conexão com a internet.

## Funcionalidades

- **Quatro repertórios** com player do Spotify e link "Abrir no Spotify":
  - Gospel — Prisma Music
  - Gospel — JC Edições
  - Secular — Prisma + JC Edições
  - Pentecostal
- **Solicitar autorização (aba/formulário)**: o autor preenche e envia o formulário na página. O front-end valida os campos, envia por `fetch` (`POST` JSON) para o endpoint configurado em `data-email-endpoint` no `<form id="auth-form">` e mostra confirmação/erro. O endpoint encaminha os dados para o e-mail da empresa (destino configurado no serviço; referência em `data-email-to`). Sem credenciais no front-end. Se o endpoint não estiver configurado, o site não envia automaticamente e oferece copiar/abrir rascunho por e-mail.
- Layout responsivo (desktop, tablet e celular), menu mobile, FAQ em accordion, botão flutuante do WhatsApp e animações de entrada.
- Metadados Open Graph/Twitter Card e dados estruturados `Organization`.

## Contato

WhatsApp: **+55 21 3191-6268** — `https://wa.me/552131916268`
