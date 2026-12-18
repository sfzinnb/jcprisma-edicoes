/* JCPrisma Edições - interações (cópia independente) */
(function () {
  "use strict";

  var WHATSAPP = "552131916268";
  var WA_BASE = "https://wa.me/" + WHATSAPP;
  var DEFAULT_WA = "Olá! Vim pelo site da JCPrisma Edições e gostaria de falar com a equipe.";

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function qs(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function qsa(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function byId(id) { return doc.getElementById(id); }

  /* WhatsApp links */
  qsa("[data-wa]").forEach(function (el) {
    var msg = el.getAttribute("data-wa") || DEFAULT_WA;
    el.setAttribute("href", WA_BASE + "?text=" + encodeURIComponent(msg));
    if (el.tagName === "A") {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    }
  });

  /* Header scroll */
  var header = qs(".site-header");
  function onScroll() {
    if (!header) return;
    if (window.scrollY > 10) header.classList.add("is-scrolled");
    else header.classList.remove("is-scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = qs(".nav-toggle");
  var nav = byId("nav");
  function setMenu(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
    qsa("a", nav).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 980) setMenu(false); });
  }

  /* Smooth anchor scroll (respect reduced motion) */
  function getHeaderH() { return header ? header.offsetHeight : 0; }
  function scrollToEl(target, focusEl) {
    var top = target.getBoundingClientRect().top + window.scrollY - getHeaderH() - 16;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    if (focusEl) {
      window.setTimeout(function () { try { focusEl.focus({ preventScroll: true }); } catch (e) {} }, reduceMotion ? 0 : 350);
    }
  }
  qsa('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (!id || id === "#") return;
      var target = qs(id);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, "", id);
      scrollToEl(target);
    });
  });

  /* Reveal on scroll */
  var reveals = qsa(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* =========================
     Autorização (envio por e-mail)
     - Envia para o endpoint configurado (data-email-endpoint) que encaminha ao e-mail da empresa.
     - Sem credenciais no front-end (apenas URL pública do endpoint / destinatário).
     - Sem endpoint configurado: não envia automaticamente; oferece resumo + mailto manual.
     ========================= */
  var form = byId("auth-form");
  var feedback = byId("auth-feedback");
  var feedbackTitle = byId("auth-feedback-title");
  var feedbackText = byId("auth-feedback-text");
  var feedbackSummary = byId("auth-summary");
  var feedbackNote = byId("auth-feedback-note");
  var feedbackKicker = byId("auth-feedback-kicker");
  var resetBtn = byId("auth-reset") || byId("auth-clear");
  var copyBtn = byId("auth-copy");
  var mailBtn = byId("auth-mailto");
  var editBtn = byId("auth-edit");
  var retryBtn = byId("auth-retry");
  var submitBtn = byId("auth-submit");

  function val(id) {
    var el = byId(id);
    return el ? String(el.value || "").trim() : "";
  }
  function setErr(id, msg) {
    var err = byId("err-" + id);
    if (err) err.textContent = msg || "";
    var field = byId(id);
    var wrap = field ? field.closest(".field, .auth-consent") : null;
    if (wrap) wrap.classList.toggle("has-error", !!msg);
    if (field && field.type !== "checkbox") {
      if (msg) field.setAttribute("aria-invalid", "true");
      else field.removeAttribute("aria-invalid");
    }
  }
  function clearErrs() {
    qsa(".field-error", form).forEach(function (el) { el.textContent = ""; });
    qsa(".has-error", form).forEach(function (el) { el.classList.remove("has-error"); });
    qsa("[aria-invalid]", form).forEach(function (el) { el.removeAttribute("aria-invalid"); });
  }
  function isEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }

  function validate() {
    if (!form) return false;
    clearErrs();
    var ok = true;
    var nome = val("a-nome");
    var email = val("a-email");
    var perfil = val("a-perfil");
    var musica = val("a-musica");
    var uso = val("a-uso");
    var finalidade = val("a-finalidade");
    var aceite = byId("a-aceite");

    if (!nome) { setErr("a-nome", "Informe seu nome completo."); ok = false; }
    if (!email) { setErr("a-email", "Informe um e-mail para retorno."); ok = false; }
    else if (!isEmail(email)) { setErr("a-email", "Digite um e-mail válido (ex.: nome@exemplo.com)."); ok = false; }
    if (!perfil) { setErr("a-perfil", "Selecione como você se identifica."); ok = false; }
    if (!musica) { setErr("a-musica", "Informe o nome da música/obra."); ok = false; }
    if (!uso) { setErr("a-uso", "Selecione o tipo de uso."); ok = false; }
    if (!finalidade) { setErr("a-finalidade", "Descreva brevemente o uso pretendido."); ok = false; }
    else if (finalidade.length < 15) { setErr("a-finalidade", "Inclua um pouco mais de contexto (mínimo de 15 caracteres)."); ok = false; }
    if (aceite && !aceite.checked) { setErr("a-aceite", "É necessário confirmar esta declaração para continuar."); ok = false; }

    if (!ok) {
      var first = qs(".has-error input, .has-error select, .has-error textarea, [aria-invalid='true']", form);
      if (first) { try { first.focus({ preventScroll: false }); } catch (e) { first.focus(); } }
    }
    return ok;
  }

  function summaryRows() {
    return [
      ["Solicitante", val("a-nome")],
      ["E-mail para retorno", val("a-email")],
      ["Telefone/WhatsApp", val("a-telefone") || "Não informado"],
      ["Perfil", val("a-perfil")],
      ["Obra / música", val("a-musica")],
      ["Compositor(es)", val("a-autores") || val("a-autor") || "Não informado"],
      ["Repertório", val("a-repertorio") || "Não informado"],
      ["Tipo de uso", val("a-uso")],
      ["Previsão / data", val("a-prazo") || "Não informado"],
      ["Link de referência", val("a-link") || "Não informado"],
      ["Descrição do uso", val("a-finalidade")],
      ["Mensagem adicional", val("a-mensagem") || "Não informado"]
    ];
  }

  function renderSummary() {
    if (!feedbackSummary) return;
    feedbackSummary.innerHTML = "";
    summaryRows().forEach(function (row) {
      var div = doc.createElement("div");
      div.className = "auth-summary-row";
      var dt = doc.createElement("dt");
      dt.textContent = row[0];
      var dd = doc.createElement("dd");
      dd.textContent = row[1];
      div.appendChild(dt);
      div.appendChild(dd);
      feedbackSummary.appendChild(div);
    });
  }

  function buildMailto() {
    var to = (form && form.getAttribute("data-email-to")) || "sfzinnn@gmail.com";
    var subject = "Solicitação de autorização de uso - " + (val("a-musica") || "Obra");
    var lines = [
      "Solicitação de autorização de uso (site JCPrisma Edições)",
      "",
      "DADOS DO SOLICITANTE",
      "Nome: " + val("a-nome"),
      "E-mail: " + val("a-email"),
      "Telefone/WhatsApp: " + (val("a-telefone") || "Não informado"),
      "Perfil: " + val("a-perfil"),
      "",
      "DADOS DA OBRA",
      "Música/obra: " + val("a-musica"),
      "Compositor(es): " + (val("a-autores") || val("a-autor") || "Não informado"),
      "Repertório: " + (val("a-repertorio") || "Não informado"),
      "",
      "USO PRETENDIDO",
      "Tipo de uso: " + val("a-uso"),
      "Previsão/data: " + (val("a-prazo") || "Não informado"),
      "Link de referência: " + (val("a-link") || "Não informado"),
      "Descrição: " + val("a-finalidade"),
      "Mensagem adicional: " + (val("a-mensagem") || "Não informado"),
      "",
      "Enviado pelo site: " + window.location.href
    ];
    return "mailto:" + encodeURIComponent(to) + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n"));
  }

  function setSending(isSending) {
    if (submitBtn) {
      submitBtn.disabled = !!isSending;
      submitBtn.setAttribute('aria-busy', isSending ? 'true' : 'false');
      var label = submitBtn.querySelector('.btn-label');
      if (label) label.textContent = isSending ? 'Enviando...' : 'Enviar solicitação';
      else submitBtn.textContent = isSending ? 'Enviando...' : 'Enviar solicitação';
    }
    if (form) {
      form.classList.toggle('is-sending', !!isSending);
      var controls = form.querySelectorAll('input, select, textarea, button');
      for (var i = 0; i < controls.length; i++) {
        if (controls[i] === submitBtn) continue;
        if (controls[i].id === 'auth-reset') { controls[i].disabled = !!isSending; continue; }
        // keep fields enabled so FormData/native fallback can read them; disable only buttons
        if (controls[i].tagName === 'BUTTON') controls[i].disabled = !!isSending;
      }
    }
  }

  function setFeedback(mode) {
    if (!feedback) return;
    feedback.hidden = false;
    feedback.classList.add("is-visible");
    feedback.dataset.mode = mode;
    if (mailBtn) { mailBtn.setAttribute("href", buildMailto()); mailBtn.hidden = false; }
    if (retryBtn) retryBtn.hidden = mode !== "error";
    renderSummary();
    if (mode === "sending") {
      if (feedbackKicker) feedbackKicker.textContent = "Enviando";
      if (feedbackTitle) feedbackTitle.textContent = "Enviando sua solicitação...";
      if (feedbackText) feedbackText.textContent = "Aguarde um instante enquanto encaminhamos seu pedido para a JCPrisma Edições.";
      if (feedbackNote) feedbackNote.textContent = "Não feche esta página até a confirmação do envio.";
    } else if (mode === "sent") {
      if (feedbackKicker) feedbackKicker.textContent = "Solicitação recebida";
      if (feedbackTitle) feedbackTitle.textContent = "Solicitação enviada com sucesso";
      if (feedbackText) feedbackText.textContent = "Recebemos seu pedido de autorização. A equipe da JCPrisma Edições vai analisar as informações e responder pelo e-mail informado.";
      if (feedbackNote) feedbackNote.textContent = "Guarde este resumo para referência. Se precisar complementar algo, responda ao retorno da equipe ou envie uma nova solicitação.";
    } else if (mode === "error") {
      if (feedbackKicker) feedbackKicker.textContent = "Envio não confirmado";
      if (feedbackTitle) feedbackTitle.textContent = "Não foi possível enviar agora";
      if (feedbackText) feedbackText.textContent = "Houve um problema ao encaminhar sua solicitação. Seus dados permanecem no formulário — tente novamente em instantes ou use o rascunho de e-mail/cópia do resumo para envio manual.";
      if (feedbackNote) feedbackNote.textContent = "Nenhuma solicitação foi confirmada como entregue. Verifique sua conexão e tente novamente.";
    } else {
      if (feedbackKicker) feedbackKicker.textContent = "Envio manual necessário";
      if (feedbackTitle) feedbackTitle.textContent = "Solicitação preparada (envio manual)";
      if (feedbackText) feedbackText.textContent = "O envio automático não está configurado neste momento. Copie o resumo ou abra um rascunho no seu e-mail para concluir o pedido.";
      if (feedbackNote) feedbackNote.textContent = "Para ativar o envio automático, configure o atributo data-email-endpoint do formulário com o endpoint do serviço de e-mail.";
    }
    var top = feedback.getBoundingClientRect().top + window.scrollY - getHeaderH() - 24;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    window.setTimeout(function () { try { feedback.focus({ preventScroll: true }); } catch (e) {} }, reduceMotion ? 0 : 60);
  }

  function resetForm() {
    if (!form) return;
    form.reset();
    clearErrs();
    form.hidden = false;
    form.removeAttribute("aria-hidden");
    if (feedback) { feedback.hidden = true; feedback.classList.remove("is-visible"); feedback.dataset.mode = ""; }
    if (copyBtn) copyBtn.textContent = "Copiar resumo";
    if (editBtn) editBtn.textContent = "Editar dados";
    if (retryBtn) retryBtn.hidden = true;
    if (mailBtn) mailBtn.hidden = false;
  }

  function showFormForEdit() {
    if (!form || !feedback) return;
    feedback.hidden = true;
    feedback.classList.remove("is-visible");
    form.hidden = false;
    form.removeAttribute("aria-hidden");
    var top = form.getBoundingClientRect().top + window.scrollY - getHeaderH() - 24;
    window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? "auto" : "smooth" });
    var first = byId("a-nome");
    if (first) window.setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, reduceMotion ? 0 : 60);
  }

    function buildPayload() {
    var key = (form.getAttribute("data-web3forms-key") || "").trim();
    var payload = {
      nome: val("a-nome"),
      email: val("a-email"),
      telefone: val("a-telefone"),
      perfil: val("a-perfil"),
      musica: val("a-musica"),
      compositores: val("a-compositores"),
      repertorio: val("a-repertorio"),
      uso: val("a-uso"),
      prazo: val("a-prazo"),
      link: val("a-link"),
      finalidade: val("a-finalidade"),
      mensagem: val("a-mensagem"),
      origem: window.location.href,
      enviadoEm: new Date().toISOString(),
      _subject: "Solicitação de autorização de uso - " + (val("a-musica") || "Obra") + " | JCPrisma Edições",
      _template: "table",
      _captcha: "false",
      _replyto: val("a-email"),
      subject: "Solicitação de autorização de uso - " + (val("a-musica") || "Obra") + " | JCPrisma Edições",
      from_name: "Site JCPrisma Edições"
    };
    if (key) payload.access_key = key;
    return payload;
  }
function payloadToFormData(payload) {
    var fd = new FormData();
    Object.keys(payload).forEach(function (k) {
      var v = payload[k];
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    return fd;
  }

  function sendViaIframe(postEndpoint, payload) {
    return new Promise(function (resolve, reject) {
      var name = "auth-send-" + Date.now();
      var iframe = doc.createElement("iframe");
      iframe.name = name;
      iframe.style.display = "none";
      iframe.setAttribute("aria-hidden", "true");
      var formEl = doc.createElement("form");
      formEl.method = "POST";
      formEl.action = postEndpoint;
      formEl.target = name;
      formEl.style.display = "none";
      formEl.acceptCharset = "UTF-8";
      var fd = payloadToFormData(payload);
      if (!fd.get("_next")) fd.append("_next", window.location.href.split("#")[0] + "#autorizacao?enviado=1");
      var entries = [];
      fd.forEach(function (v, k) { entries.push([k, v]); });
      entries.forEach(function (pair) {
        var inp = doc.createElement("input");
        inp.type = "hidden"; inp.name = pair[0]; inp.value = pair[1];
        formEl.appendChild(inp);
      });
      var done = false;
      var timer = window.setTimeout(function () {
        if (done) return; done = true;
        try { iframe.remove(); formEl.remove(); } catch (e) {}
        reject(new Error("timeout"));
      }, 15000);
      iframe.addEventListener("load", function () {
        if (done) return; done = true;
        window.clearTimeout(timer);
        try { iframe.remove(); formEl.remove(); } catch (e) {}
        resolve({ success: true, transport: "iframe" });
      });
      doc.body.appendChild(iframe);
      doc.body.appendChild(formEl);
      try { formEl.submit(); } catch (e) { if (!done) { done = true; window.clearTimeout(timer); try { iframe.remove(); formEl.remove(); } catch (x) {} reject(e); } }
    });
  }

  async function sendViaEndpoint(endpoint, payload) {
    var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = controller ? window.setTimeout(function () { try { controller.abort(); } catch (e) {} }, 15000) : null;
    try {
      // FormData evita preflight CORS de application/json (causa comum de falha/atraso)
      var res = await fetch(endpoint, {
        method: "POST",
        headers: { "Accept": "application/json" },
        body: payloadToFormData(payload),
        keepalive: true,
        signal: controller ? controller.signal : undefined
      });
      var data = null;
      var ct = (res.headers && res.headers.get("content-type")) || "";
      if (ct.indexOf("application/json") !== -1) {
        try { data = await res.json(); } catch (err) { data = null; }
      } else {
        try { data = JSON.parse(await res.text()); } catch (err) { data = null; }
      }
      if (!res.ok) {
        var msg = (data && (data.message || data.error)) || ("http_" + res.status);
        throw new Error(msg);
      }
      if (data && data.success === false) throw new Error(data.message || "send_failed");
      return data || { success: true };
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  function submitViaNative(endpoint, payload) {
    // Fallback robusto: POST HTML nativo (sem CORS). Navega para o endpoint,
    // que envia e redireciona de volta via redirect/_next.
    var action = (endpoint || "").trim();
    if (action.indexOf("/ajax/") !== -1) action = action.replace("/ajax/", "/");
    if (!action) action = "https://api.web3forms.com/submit";

    var nextBase = window.location.href.split("#")[0].split("?")[0];
    var nextUrl = nextBase + "?enviado=1#autorizacao";
    var accessKey = (form && form.getAttribute("data-web3forms-key")) || "";

    var nativeForm = doc.createElement("form");
    nativeForm.method = "POST";
    nativeForm.action = action;
    nativeForm.style.display = "none";
    nativeForm.acceptCharset = "UTF-8";

    var data = Object.assign({}, payload);
    if (accessKey && !data.access_key) data.access_key = accessKey;
    data.subject = data.subject || ("Solicitação de autorização de uso - " + (data.musica || "Obra") + " | JCPrisma Edições");
    data.from_name = "Site JCPrisma Edições";
    if (!data.redirect) data.redirect = nextUrl;
    data._next = nextUrl; // compat

    Object.keys(data).forEach(function (k) {
      var v = data[k];
      if (v === undefined || v === null || v === "") return;
      var input = doc.createElement("input");
      input.type = "hidden";
      input.name = k;
      input.value = String(v);
      nativeForm.appendChild(input);
    });

    doc.body.appendChild(nativeForm);
    nativeForm.submit();
  }
  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      if (!validate()) return;

      var endpoint = (form.getAttribute("data-email-endpoint") || "").trim();
      var payload = buildPayload();

      if (mailBtn) mailBtn.setAttribute("href", buildMailto());

      // Sem endpoint configurado: não envia automaticamente; oferece fallback manual.
      if (!endpoint) {
        renderSummary();
        setFeedback("prepared");
        return;
      }

      setSending(true);
      setFeedback("sending");
      try {
        await sendViaEndpoint(endpoint, payload);
        renderSummary();
        setFeedback("sent");
        form.reset();
        clearErrs();
      } catch (err) {
        // Fallback robusto: POST HTML nativo (sem CORS), navega para o FormSubmit
        try {
          submitViaNative(endpoint, payload);
          return; // a página vai navegar; não reseta estado
        } catch (err2) {
          renderSummary();
          setFeedback("error");
          if (mailBtn) { mailBtn.setAttribute("href", buildMailto()); mailBtn.hidden = false; }
        }
      } finally {
        setSending(false);
      }
    });

    // Limpa erro ao digitar/alterar
    qsa("input, select, textarea", form).forEach(function (field) {
      var handler = function () {
        if (!field.id) return;
        var wrap = field.closest(".field, .auth-consent");
        if (wrap && wrap.classList.contains("has-error")) setErr(field.id, "");
      };
      field.addEventListener("input", handler);
      field.addEventListener("change", handler);
    });
  }

  function showSentFromReturn() {
    try {
      var params = new URLSearchParams(window.location.search || "");
      var sent = params.get("enviado") === "1" || params.get("success") === "true" || params.get("success") === "1";
      if (!sent) return;
      // Confirmação de retorno (redirect do provedor)
      if (form) {
        form.hidden = true;
        form.setAttribute("aria-hidden", "true");
      }
      if (feedback) {
        feedback.hidden = false;
        feedback.classList.add("is-visible");
        var status = feedback.querySelector(".feedback-status");
        var note = feedback.querySelector(".feedback-note");
        if (feedbackKicker) feedbackKicker.textContent = "Solicitação recebida";
        if (feedbackTitle) feedbackTitle.textContent = "Solicitação enviada com sucesso";
        if (feedbackText) feedbackText.textContent = "Recebemos seu pedido de autorização. A equipe da JCPrisma Edições vai analisar as informações e responder pelo e-mail informado.";
        if (note) note.textContent = "Se precisar complementar algo, responda ao retorno da equipe ou envie uma nova solicitação.";
        if (status) status.textContent = "Sucesso";
      }
      // limpa o parâmetro da URL mantendo a âncora
      var clean = window.location.origin + window.location.pathname + "#autorizacao";
      if (window.history && window.history.replaceState) window.history.replaceState({}, doc.title, clean);
      // rola até o feedback
      window.setTimeout(function () {
        var target = byId("autorizacao");
        if (target) scrollToEl(target, feedback);
      }, 50);
    } catch (e) { /* noop */ }
  }

  // Retorno do envio nativo (_next)
  showSentFromReturn();

  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      resetForm();
      var target = byId("autorizacao");
      var name = byId("a-nome");
      if (target) scrollToEl(target, name);
      else if (name) { try { name.focus(); } catch (e) {} }
    });
  }

  if (retryBtn) {
    retryBtn.addEventListener("click", function () {
      if (form && typeof form.requestSubmit === "function") form.requestSubmit(submitBtn);
      else if (submitBtn) submitBtn.click();
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async function () {
      var lines = summaryRows().map(function (r) { return r[0] + ": " + r[1]; });
      var text = "Solicitação de autorização - JCPrisma Edições\n\n" + lines.join("\n");
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Resumo copiado!";
        window.setTimeout(function () { copyBtn.textContent = "Copiar resumo"; }, 1800);
      } catch (err) {
        var ta = doc.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        doc.body.appendChild(ta);
        ta.select();
        try { doc.execCommand("copy"); copyBtn.textContent = "Resumo copiado!"; }
        catch (e2) { copyBtn.textContent = "Não foi possível copiar"; }
        doc.body.removeChild(ta);
        window.setTimeout(function () { copyBtn.textContent = "Copiar resumo"; }, 1800);
      }
    });
  }

  if (editBtn) {
    editBtn.addEventListener("click", showFormForEdit);
  }

  // Pré-seleciona o repertório quando vier de um CTA de playlist
  qsa("[data-prefill-repertorio]").forEach(function (el) {
    el.addEventListener("click", function () {
      var rep = el.getAttribute("data-prefill-repertorio");
      var select = byId("a-repertorio");
      if (select && rep) {
        select.value = rep;
        setErr("a-repertorio", "");
      }
    });
  });

})();


