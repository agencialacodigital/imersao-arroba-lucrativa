/* =========================================================
   CONFIGURAÇÕES DA PÁGINA — edite apenas este arquivo.
   Nunca coloque tokens/credenciais privadas aqui: este arquivo é público.
   ========================================================= */
window.LP_CONFIG = {
  // Data/hora de início (fuso de Brasília, -03:00). Usada pelo contador.
  EVENT_START: "2026-12-02T19:00:00-03:00",

  // URL que recebe a inscrição via POST (JSON). Ex.: webhook do seu CRM,
  // automação (Make, n8n, Zapier) ou endpoint próprio no servidor.
  // Enquanto estiver vazio, o formulário NÃO simula sucesso: mostra aviso de integração pendente.
  ENDPOINT_URL: "",

  // true = a captura é feita pelo script externo de leads (inserido no fim do index.html).
  // Com ENDPOINT_URL vazio, um envio válido aguarda o script registrar o lead e
  // segue para o fluxo de sucesso (evento Lead + página de obrigado).
  // Coloque false se remover o script externo.
  EXTERNAL_LEAD_SCRIPT: true,

  // Tempo (ms) dado ao script externo para enviar os dados antes do redirecionamento.
  EXTERNAL_LEAD_DELAY: 1200,

  // Formato do envio: "json" (application/json) ou "form" (application/x-www-form-urlencoded).
  ENDPOINT_FORMAT: "json",

  // Página de obrigado (redireciona após confirmação real da inscrição).
  // Os parâmetros UTM/fbclid/gclid são repassados na URL.
  // Hoje: grupo do WhatsApp da imersão (para links do WhatsApp os parâmetros não são adicionados).
  THANK_YOU_URL: "https://chat.whatsapp.com/CdELEHjKSsEHh3VXpVYg9b",

  // Comportamento dos botões fora do hero (dobras 2, 3 e CTA fixo mobile):
  // "modal"  -> abre o pop-up de inscrição
  // "scroll" -> rola suavemente até o formulário da primeira dobra
  CTA_MODE: "modal",

  // Rastreamento — deixe vazio para não carregar a ferramenta.
  META_PIXEL_ID: "974617600838066", // código base no <head> do index.html; aqui serve para o evento Lead
  GTM_ID: "",             // ex.: "GTM-XXXXXXX"
  GA4_ID: "",             // ex.: "G-XXXXXXXXXX" (se o GA4 já estiver no GTM, deixe vazio)

  // Links legais (endereços oficiais fornecidos pela NaFazenda).
  PRIVACY_URL: "",
  TERMS_URL: "",

  // Fotos dos 3 cards de estratégia. Mude para true depois de salvar
  // assets/images/suplementacao.webp, confinamento.webp e tip.webp
  CARD_IMAGES: false,

  // Número de alunos exibido na terceira dobra.
  STUDENTS_LABEL: "+5.000"
};
