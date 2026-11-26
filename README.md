# Landing page — Imersão Arroba Lucrativa (NaFazenda)

Página estática (HTML + CSS + JS puro, sem bibliotecas). Pode ser publicada em qualquer hospedagem estática: Vercel, Netlify, Cloudflare Pages, hospedagem compartilhada, S3 etc.

```
index.html
css/styles.css
js/config.js      ← TODAS as configurações ficam aqui
js/main.js
assets/images/    ← hero, foto do especialista, OG, fotos dos cards
assets/logos/     ← logo da imersão, logo NaFazenda, favicon
assets/fonts/     ← Barlow Condensed 800 e Montserrat (auto-hospedadas)
```

## 1. Configuração (js/config.js)

| Chave | O que é |
|---|---|
| `EVENT_START` | Início do evento (`2026-12-02T19:00:00-03:00`). O contador usa horário absoluto: funciona igual em qualquer fuso e não reinicia ao recarregar. |
| `ENDPOINT_URL` | URL que recebe a inscrição (webhook do CRM, Make, n8n, Zapier, endpoint próprio). **Enquanto estiver vazio, o formulário não envia nada e mostra o aviso "integração não configurada"** — nenhuma inscrição é simulada e nenhuma conversão é disparada. |
| `ENDPOINT_FORMAT` | `"json"` (padrão) ou `"form"` (x-www-form-urlencoded). |
| `THANK_YOU_URL` | Hoje aponta para o grupo do WhatsApp (`https://chat.whatsapp.com/CdELEHjKSsEHh3VXpVYg9b`), aberto sem parâmetros e com um link reserva caso o navegador não abra sozinho. Se trocar por uma página de obrigado: Após a confirmação real, o usuário é redirecionado com as UTMs e o primeiro nome (`?nome=`) na URL. |
| `CTA_MODE` | `"modal"` (botões das dobras 2 e 3 e o CTA fixo do mobile abrem o pop-up) ou `"scroll"` (rolam até o formulário do hero). |
| `META_PIXEL_ID`, `GTM_ID`, `GA4_ID` | IDs reais. O Pixel da Meta (974617600838066) já está com o código base no `<head>`; o ID em `config.js` serve para o evento Lead. Vazio = ferramenta não carrega. Se o GA4 já estiver dentro do GTM, deixe `GA4_ID` vazio. |
| `PRIVACY_URL`, `TERMS_URL` | Endereços oficiais da Política de Privacidade e dos Termos de Uso. |
| `CARD_IMAGES` | `true` depois de salvar as fotos dos cards (ver item 3). |
| `STUDENTS_LABEL` | Texto do indicador de alunos (`+5.000`). |

### Dados enviados ao endpoint (POST)

```json
{
  "nome": "Maria Souza",
  "email": "maria@fazenda.com",
  "whatsapp": "5562988776655",
  "whatsapp_formatado": "(62) 98877-6655",
  "evento": "Imersão Arroba Lucrativa",
  "form_location": "hero | modal",
  "event_id": "uuid (use o mesmo ID na API de Conversões da Meta para deduplicar)",
  "utm_source": "", "utm_medium": "", "utm_campaign": "", "utm_content": "", "utm_term": "",
  "fbclid": "", "gclid": "",
  "fbp": "", "fbc": "",
  "page_url": "", "landing_page": "", "referrer": "", "user_agent": "",
  "submitted_at": "ISO-8601"
}
```

O endpoint deve responder **HTTP 2xx**. Se responder JSON com `{"success": false}` ou `{"ok": false}`, a página mostra erro. Para endpoints em outro domínio, habilite CORS (`Access-Control-Allow-Origin` com o seu domínio e `Access-Control-Allow-Headers: Content-Type`).

**Credenciais:** nunca coloque tokens de CRM/API em `config.js` (o arquivo é público). Se a ferramenta exigir chave, crie uma função no servidor (ex.: Vercel/Netlify Function, Cloudflare Worker) que recebe o POST da página e repassa ao CRM com a chave guardada em variável de ambiente; use a URL dessa função em `ENDPOINT_URL`.

## 1.1 Script externo de captura (Supabase leadcapture)

O script fornecido está no fim do `index.html`, antes de `</body>`. Ele carrega o código de captura, que lê os campos nome, e-mail e WhatsApp dos dois formulários (hero e pop-up).

- `EXTERNAL_LEAD_SCRIPT: true` (padrão): com `ENDPOINT_URL` vazio, um envio válido espera `EXTERNAL_LEAD_DELAY` ms (1200) para o script registrar o lead e então mostra sucesso, dispara o evento Lead e redireciona para `THANK_YOU_URL`.
- Envios inválidos (campos vazios, e-mail ou telefone errados) e cliques repetidos são bloqueados antes de chegar ao script, então ele só recebe dados validados.
- Atenção: a página não recebe confirmação do script. O sucesso é mostrado depois do tempo de espera, não por uma resposta do servidor. Teste algumas inscrições e confira se chegaram no painel da ferramenta.
- Se preencher `ENDPOINT_URL` também, os dois funcionam juntos e o sucesso passa a depender da resposta do endpoint.
- A chave no script é a chave pública (`anon`) do Supabase, feita para ficar no navegador. Ela não é uma credencial privada.

## 2. Rastreamento e UTMs

- `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid` e `gclid` são lidos da URL e salvos no `localStorage`. Se o visitante recarregar ou voltar sem parâmetros, os valores continuam sendo enviados. Uma nova campanha na URL substitui a anterior (last-touch).
- Os parâmetros seguem para a página de obrigado.
- Eventos disparados **somente após resposta de sucesso do endpoint**:
  - Meta Pixel: `Lead` (com `eventID` = `event_id`)
  - GA4: `generate_lead`
  - dataLayer (GTM): `{ event: "lead_success", form_location, event_id }` — crie o gatilho "Evento personalizado = lead_success".
- Cliques em CTA geram `{ event: "cta_click" }` no dataLayer.
- Os scripts de rastreamento carregam após o carregamento inicial (preserva a performance).

## 3. Imagens

| Arquivo | Uso | Tamanho sugerido |
|---|---|---|
| `assets/images/hero-desktop.webp` / `hero-tablet.webp` | Fundo inteiro da 1ª dobra | 1672×941 / 1100×619 |
| `assets/images/hero-mobile.webp` | Recorte da 1ª dobra no celular | 640×660 |
| `assets/images/matheus-moretti.webp` | 3ª dobra (hoje é um recorte da arte do hero; ideal trocar por uma foto do Matheus na fazenda, mesmo nome) | ~850×920 |
| `assets/images/estrategia-01.webp` … `04.webp` | Fotos dos 4 cards (suplementação em cocho, confinamento, ingredientes/dieta, TIP) | 800×560 |
| `assets/images/og-image.jpg` | Compartilhamento (WhatsApp, Facebook) | 1200×630 |

Sem fotos, os cards exibem um visual gráfico com número e ícone. Depois de salvar as quatro fotos, mude `CARD_IMAGES: true`.

Para converter para WebP: `cwebp -q 80 foto.jpg -o estrategia-01.webp` ou squoosh.app.

**Logo NaFazenda:** `assets/logos/nafazenda.svg` é uma versão **provisória** redesenhada a partir do site. Substitua pelo arquivo oficial (mesmo nome, ou ajuste o `src` no rodapé do `index.html`).

## 4. Publicação

1. Preencha `js/config.js`.
2. Em `index.html`: descomente `<link rel="canonical">` e `og:url` com o domínio final; troque `og:image` por URL absoluta (`https://seu-dominio/assets/images/og-image.jpg`).
3. Suba a pasta inteira. Na hospedagem, ative compressão (gzip/brotli) e cache longo para `/assets/*`, `/css/*` e `/js/*`.
4. Teste uma inscrição real e confira o evento Lead no Gerenciador de Eventos da Meta / GA4 DebugView.

Para testar localmente: `python3 -m http.server 8080` na pasta e abra `http://localhost:8080/?utm_source=teste`.
