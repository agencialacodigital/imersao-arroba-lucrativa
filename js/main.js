/* Imersão Arroba Lucrativa — NaFazenda */
(function () {
  "use strict";

  var C = window.LP_CONFIG || {};
  var doc = document;
  var $ = function (s, ctx) { return (ctx || doc).querySelector(s); };
  var $$ = function (s, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(s)); };

  /* ---------------------------------------------------------
     1. CONTADOR REGRESSIVO (horário absoluto de Brasília)
     --------------------------------------------------------- */
  (function countdown() {
    var target = Date.parse(C.EVENT_START || "2026-12-02T19:00:00-03:00");
    var wrap = $("#countdown"), live = $("#countdown-live");
    if (!wrap || isNaN(target)) return;
    var el = { d: $('[data-cd="d"]'), h: $('[data-cd="h"]'), m: $('[data-cd="m"]'), s: $('[data-cd="s"]') };
    var pad = function (n) { return n < 10 ? "0" + n : String(n); };
    var timer;
    function tick() {
      var diff = target - Date.now();
      if (diff <= 0) {
        wrap.hidden = true; live.hidden = false;
        clearInterval(timer); return;
      }
      var t = Math.floor(diff / 1000);
      el.d.textContent = pad(Math.floor(t / 86400));
      el.h.textContent = pad(Math.floor((t % 86400) / 3600));
      el.m.textContent = pad(Math.floor((t % 3600) / 60));
      el.s.textContent = pad(t % 60);
    }
    tick();
    timer = setInterval(tick, 1000);
  })();

  /* ---------------------------------------------------------
     2. UTMs / CLICK IDs — captura e preserva
     --------------------------------------------------------- */
  var ATTR_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"];
  var STORE_KEY = "lp_arroba_attr";
  var attribution = (function () {
    var stored = {};
    try { stored = JSON.parse(localStorage.getItem(STORE_KEY) || "{}") || {}; } catch (e) { stored = {}; }
    var params = new URLSearchParams(location.search);
    var fromUrl = {}, hasNew = false;
    ATTR_KEYS.forEach(function (k) {
      var v = params.get(k);
      if (v) { fromUrl[k] = v.slice(0, 300); hasNew = true; }
    });
    // Nova campanha na URL substitui a anterior inteira (last-touch)
    var data = hasNew ? fromUrl : stored;
    if (hasNew) {
      data._landing = location.href.split("#")[0];
      data._ts = Date.now();
      try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) {}
    }
    return data;
  })();

  function attrQuery() {
    var p = new URLSearchParams();
    ATTR_KEYS.forEach(function (k) { if (attribution[k]) p.set(k, attribution[k]); });
    return p.toString();
  }

  /* ---------------------------------------------------------
     3. RASTREAMENTO (carrega só com IDs reais configurados)
     --------------------------------------------------------- */
  window.dataLayer = window.dataLayer || [];
  function loadScript(src) { var s = doc.createElement("script"); s.async = true; s.src = src; doc.head.appendChild(s); }

  var idle = window.requestIdleCallback || function (fn) { return setTimeout(fn, 1200); };
  idle(function () {
    if (C.GTM_ID) {
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      loadScript("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(C.GTM_ID));
    }
    if (C.GA4_ID) {
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", C.GA4_ID);
      loadScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GA4_ID));
    }
    // Se o código base do Pixel já estiver no <head>, não inicializa de novo (evita PageView duplicado)
    if (C.META_PIXEL_ID && !window.fbq) {
      /* Meta Pixel base code */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, doc, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", C.META_PIXEL_ID);
      window.fbq("track", "PageView");
    }
  });

  function trackLead(eventId, location_) {
    try {
      if (C.META_PIXEL_ID && window.fbq) window.fbq("track", "Lead", { content_name: "Imersão Arroba Lucrativa" }, { eventID: eventId });
      if (C.GA4_ID && window.gtag) window.gtag("event", "generate_lead", { form_location: location_, event_id: eventId });
      window.dataLayer.push({ event: "lead_success", form_location: location_, event_id: eventId });
    } catch (e) {}
  }

  function getCookie(name) {
    var m = doc.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
    return m ? decodeURIComponent(m[1]) : "";
  }

  /* ---------------------------------------------------------
     4. FORMULÁRIOS — máscara, validação, envio
     --------------------------------------------------------- */
  function onlyDigits(v) { return (v || "").replace(/\D/g, ""); }

  function maskPhone(v) {
    var d = onlyDigits(v);
    if (d.length > 11 && d.indexOf("55") === 0) d = d.slice(2); // colou com +55
    d = d.slice(0, 11);
    if (d.length <= 2) return d.length ? "(" + d : "";
    if (d.length <= 6) return "(" + d.slice(0, 2) + ") " + d.slice(2);
    if (d.length <= 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
  }

  var VALID_DDD = /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])$/;
  var validators = {
    nome: function (v) {
      v = v.trim();
      if (!v) return "Informe seu nome.";
      if (v.length < 3 || !/[A-Za-zÀ-ÿ]{2,}/.test(v)) return "Informe seu nome completo.";
      return "";
    },
    email: function (v) {
      v = v.trim();
      if (!v) return "Informe seu e-mail.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return "Digite um e-mail válido.";
      return "";
    },
    whatsapp: function (v) {
      var d = onlyDigits(v);
      if (!d) return "Informe seu WhatsApp com DDD.";
      if (d.length < 10 || d.length > 11) return "Digite o número completo com DDD.";
      if (!VALID_DDD.test(d.slice(0, 2))) return "DDD inválido.";
      if (d.length === 11 && d.charAt(2) !== "9") return "Celular deve começar com 9 após o DDD.";
      if (/^(\d)\1+$/.test(d.slice(2))) return "Digite um número válido.";
      return "";
    }
  };

  function setFieldError(input, msg) {
    var field = input.closest(".field");
    var err = field && field.querySelector(".field__err");
    if (field) field.classList.toggle("is-invalid", !!msg);
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (err) err.textContent = msg;
  }

  function validateInput(input) {
    var fn = validators[input.name];
    if (!fn) return true;
    var msg = fn(input.value);
    setFieldError(input, msg);
    return !msg;
  }

  function setStatus(form, type, msg) {
    var s = form.querySelector(".form-status");
    s.className = "form-status" + (type ? " is-" + type : "");
    s.textContent = msg || "";
  }

  function showRedirect(form, url) {
    var isWa = /whatsapp\.com|wa\.me/.test(url);
    setStatus(form, "success", isWa ? "Inscrição confirmada! Abrindo o grupo do WhatsApp da imersão... " : "Inscrição confirmada! Redirecionando... ");
    var a = doc.createElement("a");
    a.href = url; a.rel = "noopener"; a.className = "form-status__link";
    a.textContent = isWa ? "Se não abrir, toque aqui para entrar no grupo." : "Se não abrir, clique aqui.";
    form.querySelector(".form-status").appendChild(a);
  }

  function uuid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "ev-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function buildThankYouUrl(lead) {
    var url = new URL(C.THANK_YOU_URL, location.href);
    // Convite de grupo do WhatsApp: abre o link limpo, sem UTMs
    if (/(^|\.)whatsapp\.com$/.test(url.hostname) || url.hostname === "wa.me") return url.toString();
    var q = new URLSearchParams(attrQuery());
    q.forEach(function (v, k) { url.searchParams.set(k, v); });
    // Primeiro nome pode ser usado para personalizar a página de obrigado
    url.searchParams.set("nome", lead.nome.split(" ")[0]);
    return url.toString();
  }

  $$(".lead-form").forEach(function (form) {
    var busy = false;
    var phone = form.querySelector('input[name="whatsapp"]');
    var btn = form.querySelector('button[type="submit"]');

    phone.addEventListener("input", function () {
      var pos = phone.selectionStart, before = phone.value.length;
      phone.value = maskPhone(phone.value);
      var after = phone.value.length;
      if (doc.activeElement === phone && pos !== null) {
        var np = Math.max(0, pos + (after - before));
        try { phone.setSelectionRange(np, np); } catch (e) {}
      }
    });

    $$("input[required]", form).forEach(function (input) {
      input.addEventListener("blur", function () { if (input.value) validateInput(input); });
      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") validateInput(input);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) { e.stopImmediatePropagation(); return; }
      setStatus(form, "", "");

      var inputs = $$("input[required]", form);
      var firstInvalid = null;
      inputs.forEach(function (i) { if (!validateInput(i) && !firstInvalid) firstInvalid = i; });
      // Envio inválido não chega a outros ouvintes (ex.: script externo de captura)
      if (firstInvalid) { e.stopImmediatePropagation(); firstInvalid.focus(); return; }

      // honeypot: bots preenchem; encerra silenciosamente
      if (form.querySelector('input[name="empresa_site"]').value) { e.stopImmediatePropagation(); return; }

      if (!C.ENDPOINT_URL && C.EXTERNAL_LEAD_SCRIPT) {
        // Captura feita pelo script externo, que lê os campos neste mesmo envio.
        var extLead = { nome: form.nome.value.trim() };
        var extId = uuid();
        busy = true;
        btn.classList.add("is-loading"); btn.setAttribute("aria-busy", "true"); btn.disabled = true;
        setTimeout(function () {
          trackLead(extId, form.getAttribute("data-form"));
          if (C.THANK_YOU_URL) {
            var dest = buildThankYouUrl(extLead);
            showRedirect(form, dest);
            setTimeout(function () { location.href = dest; }, 500);
          } else {
            setStatus(form, "success", "Inscrição confirmada! Em instantes você receberá as informações de acesso pelo WhatsApp e e-mail.");
            form.reset();
            busy = false; btn.disabled = false; btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy");
          }
        }, C.EXTERNAL_LEAD_DELAY || 1200);
        return;
      }

      if (!C.ENDPOINT_URL) {
        setStatus(form, "error", "Integração de inscrição ainda não configurada. Defina ENDPOINT_URL em js/config.js para ativar o formulário.");
        console.warn("[LP] ENDPOINT_URL vazio — nenhum dado foi enviado e nenhuma conversão foi disparada.");
        return;
      }

      var digits = onlyDigits(phone.value);
      var eventId = uuid();
      var lead = {
        nome: form.nome.value.trim(),
        email: form.email.value.trim().toLowerCase(),
        whatsapp: "55" + digits,
        whatsapp_formatado: phone.value,
        evento: "Imersão Arroba Lucrativa",
        form_location: form.getAttribute("data-form"),
        event_id: eventId,
        page_url: location.href.split("#")[0],
        landing_page: attribution._landing || location.href.split("#")[0],
        referrer: doc.referrer || "",
        user_agent: navigator.userAgent,
        fbp: getCookie("_fbp"),
        fbc: getCookie("_fbc") || (attribution.fbclid ? "fb.1." + (attribution._ts || Date.now()) + "." + attribution.fbclid : ""),
        submitted_at: new Date().toISOString()
      };
      ATTR_KEYS.forEach(function (k) { lead[k] = attribution[k] || ""; });

      busy = true;
      btn.classList.add("is-loading");
      btn.setAttribute("aria-busy", "true");
      btn.disabled = true;

      var ctrl = window.AbortController ? new AbortController() : null;
      var to = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
      var isJson = (C.ENDPOINT_FORMAT || "json") === "json";

      fetch(C.ENDPOINT_URL, {
        method: "POST",
        headers: { "Content-Type": isJson ? "application/json" : "application/x-www-form-urlencoded", "Accept": "application/json, text/plain, */*" },
        body: isJson ? JSON.stringify(lead) : new URLSearchParams(lead).toString(),
        signal: ctrl ? ctrl.signal : undefined
      })
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.text().then(function (t) {
            var body = null;
            try { body = t ? JSON.parse(t) : null; } catch (e) {}
            if (body && (body.success === false || body.ok === false)) throw new Error(body.message || "Recusado pelo servidor");
            return body;
          });
        })
        .then(function () {
          trackLead(eventId, lead.form_location);
          form.reset();
          if (C.THANK_YOU_URL) {
            var dest2 = buildThankYouUrl(lead);
            showRedirect(form, dest2);
            setTimeout(function () { location.href = dest2; }, 500);
          } else {
            setStatus(form, "success", "Inscrição confirmada! Em instantes você receberá as informações de acesso pelo WhatsApp e e-mail.");
            busy = false; btn.disabled = false; btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy");
          }
        })
        .catch(function (err) {
          console.error("[LP] Falha no envio:", err);
          setStatus(form, "error", "Não foi possível concluir sua inscrição agora. Verifique sua conexão e tente novamente.");
          busy = false; btn.disabled = false; btn.classList.remove("is-loading"); btn.removeAttribute("aria-busy");
        })
        .then(function () { clearTimeout(to); });
    });
  });

  /* ---------------------------------------------------------
     5. CTAs, POP-UP E ROLAGEM
     --------------------------------------------------------- */
  var modal = $("#lead-modal");
  var heroForm = $("#inscricao");
  var lastTrigger = null;
  var canModal = modal && typeof modal.showModal === "function";

  function openModal(trigger) {
    lastTrigger = trigger || null;
    modal.showModal();
    doc.body.classList.add("modal-open");
    setTimeout(function () { var f = $("#modal-nome"); if (f) f.focus(); }, 60);
    window.dataLayer.push({ event: "cta_click", cta_mode: "modal" });
  }
  function closeModal() { modal.close(); }

  if (modal) {
    modal.addEventListener("close", function () {
      doc.body.classList.remove("modal-open");
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus({ preventScroll: true });
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    $$("[data-close]", modal).forEach(function (b) { b.addEventListener("click", closeModal); });
  }

  function scrollToForm() {
    heroForm.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(function () { var f = $("#hero-nome"); if (f) f.focus({ preventScroll: true }); }, 650);
  }

  $$("[data-cta]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      if (C.CTA_MODE === "modal" && canModal) openModal(a);
      else scrollToForm();
    });
  });

  /* CTA fixo mobile: oculto quando o formulário está visível */
  var sticky = $("#sticky-cta");
  if (sticky && heroForm && "IntersectionObserver" in window) {
    var footer = $(".footer");
    var formVisible = false, footerVisible = false;
    var update = function () {
      var show = !formVisible && !footerVisible;
      sticky.classList.toggle("is-visible", show);
      sticky.setAttribute("aria-hidden", show ? "false" : "true");
      var link = sticky.querySelector("a");
      if (link) link.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (en) { formVisible = en[0].isIntersecting; update(); }, { threshold: 0.15 }).observe(heroForm);
    if (footer) new IntersectionObserver(function (en) { footerVisible = en[0].isIntersecting; update(); }).observe(footer);
  }

  /* ---------------------------------------------------------
     6. CONTEÚDO CONFIGURÁVEL
     --------------------------------------------------------- */
  $$("img[data-src]").forEach(function (img) {
    if (!C.CARD_IMAGES) { img.remove(); return; }
    img.addEventListener("error", function () { img.remove(); });
    img.src = img.getAttribute("data-src");
  });

  var stu = $("[data-students]");
  if (stu && C.STUDENTS_LABEL) stu.textContent = C.STUDENTS_LABEL;

  $$("[data-legal]").forEach(function (a) {
    var url = a.getAttribute("data-legal") === "privacy" ? C.PRIVACY_URL : C.TERMS_URL;
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
    else {
      a.addEventListener("click", function (e) { e.preventDefault(); });
      a.setAttribute("aria-disabled", "true");
      a.title = "Link pendente de configuração";
    }
  });
})();
