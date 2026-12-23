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
  /* =========================
     Catálogo / busca de repertório
     - Filtra por nome da música ou autor
     - Preenche o formulário de autorização com obra/compositor/repertório
     ========================= */
  function clearError(id){
    var err = byId("err-" + id);
    if (err) err.textContent = "";
    var field = byId(id);
    if (field){
      field.removeAttribute("aria-invalid");
      var wrap = field.closest ? field.closest(".field") : null;
      if (wrap) wrap.classList.remove("has-error");
    }
  }

  (function initRepFinder(){
    var input = byId("rep-search");
    var clearBtn = byId("rep-clear");
    var chips = Array.prototype.slice.call(document.querySelectorAll(".rep-chip[data-rep-filter], .rep-filter[data-rep-filter]"));
    var listEl = byId("rep-results");
    var countEl = byId("rep-count");
    var emptyEl = byId("rep-empty");
    var statusEl = byId("rep-status");
    var bodyEl = byId("rep-results-body");
    if (!input || !listEl) return;

    var activeFilter = "all";
    var RENDER_DELAY = 120;
    var PAGE_SIZE = 25;
    var currentPage = 1;
    var dataNorm = [];

    function norm(s){
      return String(s || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    }
    function mapRepertorio(playlist){
      var p = String(playlist || "");
      var n = norm(p);
      if (n.indexOf("outras obras") >= 0 || n.indexOf("outras") >= 0 && n.indexOf("obra") >= 0) return "Outras Obras";
      if (n.indexOf("pentecostal") >= 0) return "Pentecostal";
      if (n.indexOf("secular") >= 0) return "Secular - Prisma + JC Edições";
      if (n.indexOf("jc edic") >= 0 && n.indexOf("gospel") >= 0) return "Gospel - JC Edições";
      if (n.indexOf("prisma music") >= 0 && n.indexOf("gospel") >= 0) return "Gospel - Prisma Music";
      if (n.indexOf("gospel") >= 0) return "Gospel - Prisma Music";
      return "Não sei / outro";
    }
    function playlistClass(playlist){
      var n = norm(String(playlist || ""));
      if (n.indexOf("outras obras") >= 0 || (n.indexOf("outras") >= 0 && n.indexOf("obra") >= 0)) return "outras";
      if (n.indexOf("pentecostal") >= 0) return "pentecostal";
      if (n.indexOf("secular") >= 0) return "secular";
      if (n.indexOf("jc edic") >= 0 && n.indexOf("gospel") >= 0) return "gospel-jc";
      if (n.indexOf("prisma") >= 0 && n.indexOf("gospel") >= 0) return "gospel-prisma";
      if (n.indexOf("gospel") >= 0) return "gospel-prisma";
      return "";
    }
    function esc(s){
      return String(s || "").replace(/[&<>"']/g, function(c){
        return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
      });
    }

    function normalizeItems(items){
      return (items || []).map(function(it){
        var title = String(it.title || it.t || "");
        var author = String(it.author || it.artist || it.a || "");
        var playlist = String(it.playlist || it.c || it.p || "");
        return {
          title: title,
          author: author,
          playlist: playlist,
          album: String(it.album || it.al || ""),
          repValue: mapRepertorio(playlist),
          pClass: playlistClass(playlist),
          _hay: norm(title + " " + author)
        };
      }).filter(function(it){ return it.title; });
    }

    function setData(items){
      dataNorm = normalizeItems(items);
      render();
    }

    function getFiltered(){
      var q = norm(input.value);
      var tokens = q ? q.split(" ").filter(Boolean) : [];
      var out = [];
      for (var i = 0; i < dataNorm.length; i++){
        var it = dataNorm[i];
        if (activeFilter !== "all" && it.repValue !== activeFilter) continue;
        if (tokens.length){
          var ok = true;
          for (var t = 0; t < tokens.length; t++){
            if (it._hay.indexOf(tokens[t]) === -1){ ok = false; break; }
          }
          if (!ok) continue;
        }
        out.push(it);
      }
      return out;
    }

    function render(){
      var items = getFiltered();
      var total = items.length;
      var q = norm(input.value);
      var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
      if (currentPage > totalPages) currentPage = totalPages;
      if (currentPage < 1) currentPage = 1;
      var start = (currentPage - 1) * PAGE_SIZE;
      var end = Math.min(start + PAGE_SIZE, total);
      var showing = items.slice(start, end);

      if (countEl) {
        countEl.textContent = String(total);
        var countWrap = countEl.parentElement;
        if (countWrap) {
          var label = countWrap.querySelector('.rep-finder-count-label');
          if (label) label.textContent = (total === 1 ? 'música' : 'músicas') + (q ? ' encontrada' + (total === 1 ? '' : 's') : ' no catálogo');
        }
      }

      var target = bodyEl || listEl;
      if (!total){
        target.innerHTML = '';
        if (emptyEl) emptyEl.hidden = false;
        if (statusEl) statusEl.textContent = q ? 'Nenhuma música encontrada para a busca.' : '';
        renderPagination(0, 0, 0);
        return;
      }
      if (emptyEl) emptyEl.hidden = true;

      var html = '';
      for (var i = 0; i < showing.length; i++){
        var it = showing[i];
        var author = it.author || 'Autor não informado';
        html += '<div class="rep-row" data-title="' + esc(it.title) + '" data-author="' + esc(it.author) + '" data-rep="' + esc(it.repValue) + '">'
          + '<div class="rep-song" title="' + esc(it.title) + '">' + esc(it.title) + '</div>'
          + '<div class="rep-author" title="' + esc(author) + '">' + esc(author) + '</div>'
          + '<span class="rep-cat" data-cat="' + esc(it.repValue) + '">' + esc(it.repValue) + '</span>'
          + '<div class="rep-action">'
          +   '<button type="button" class="rep-pick" data-rep-action="request" aria-label="Pedir autorização de ' + esc(it.title) + '">'
          +     '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8"/></svg>'
          +     'Pedir autorização'
          +   '</button>'
          + '</div>'
          + '</div>';
      }
      target.innerHTML = html;
      renderPagination(total, currentPage, totalPages);
      if (statusEl) statusEl.textContent = total + ' ' + (total === 1 ? 'música encontrada.' : 'músicas encontradas.') + (totalPages > 1 ? ' Página ' + currentPage + ' de ' + totalPages + '.' : '');
    }

    function renderPagination(total, page, totalPages){
      var pager = byId("rep-pagination");
      if (!pager) return;
      if (!total || totalPages <= 1){
        pager.innerHTML = '';
        pager.hidden = true;
        return;
      }
      pager.hidden = false;
      var start = (page - 1) * PAGE_SIZE + 1;
      var end = Math.min(page * PAGE_SIZE, total);
      var html = '<div class="rep-page-info">Mostrando ' + start + '–' + end + ' de ' + total + '</div>';
      html += '<div class="rep-page-controls">';
      html += '<button type="button" class="rep-page-btn" data-page="prev"' + (page <= 1 ? ' disabled' : '') + ' aria-label="Página anterior">Anterior</button>';
      var windowSize = 5;
      var startP = Math.max(1, page - Math.floor(windowSize/2));
      var endP = Math.min(totalPages, startP + windowSize - 1);
      if (endP - startP < windowSize - 1) startP = Math.max(1, endP - windowSize + 1);
      if (startP > 1){
        html += pageBtn(1, page);
        if (startP > 2) html += '<span class="rep-page-ellipsis">…</span>';
      }
      for (var p = startP; p <= endP; p++) html += pageBtn(p, page);
      if (endP < totalPages){
        if (endP < totalPages - 1) html += '<span class="rep-page-ellipsis">…</span>';
        html += pageBtn(totalPages, page);
      }
      html += '<button type="button" class="rep-page-btn" data-page="next"' + (page >= totalPages ? ' disabled' : '') + ' aria-label="Próxima página">Próxima</button>';
      html += '</div>';
      pager.innerHTML = html;
    }
    function pageBtn(n, current){
      var active = n === current;
      return '<button type="button" class="rep-page-num' + (active ? ' is-active' : '') + '" data-page="' + n + '" aria-label="Página ' + n + '"' + (active ? ' aria-current="page"' : '') + '>' + n + '</button>';
    }

    var timer = null;
    function scheduleRender(){
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(function(){ currentPage = 1; render(); }, RENDER_DELAY);
    }

    input.addEventListener("input", scheduleRender);
    input.addEventListener("keydown", function(e){
      if (e.key === "Escape"){ input.value = ""; currentPage = 1; render(); }
    });

    if (clearBtn){
      clearBtn.addEventListener("click", function(){
        input.value = "";
        currentPage = 1;
        input.focus();
        render();
      });
    }

    chips.forEach(function(chip){
      chip.addEventListener("click", function(){
        var f = chip.getAttribute("data-rep-filter") || "all";
        activeFilter = f;
        currentPage = 1;
        chips.forEach(function(c){
          var on = (c.getAttribute("data-rep-filter") || "all") === activeFilter;
          c.classList.toggle("is-active", on);
          c.setAttribute("aria-pressed", on ? "true" : "false");
        });
        render();
      });
    });

    var pagerEl = byId("rep-pagination");
    if (pagerEl){
      pagerEl.addEventListener("click", function(e){
        var btn = e.target && e.target.closest ? e.target.closest("[data-page]") : null;
        if (!btn || btn.disabled) return;
        var val = btn.getAttribute("data-page");
        var total = getFiltered().length;
        var totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
        if (val === "prev") currentPage = Math.max(1, currentPage - 1);
        else if (val === "next") currentPage = Math.min(totalPages, currentPage + 1);
        else currentPage = parseInt(val, 10) || 1;
        render();
        var box = byId("rep-results");
        if (box && box.scrollIntoView) box.scrollIntoView({block:"start", behavior:"smooth"});
      });
    }

    function flashField(el){
      if (!el) return;
      el.classList.add("field-prefilled");
      window.setTimeout(function(){ el.classList.remove("field-prefilled"); }, 1400);
    }

    function prefillAndGo(title, author, repValue){
      var musica = byId("a-musica");
      var autores = byId("a-autores");
      var rep = byId("a-repertorio");
      if (musica){ musica.value = title || ""; clearError("a-musica"); flashField(musica); }
      if (autores){ autores.value = author || ""; clearError("a-autores"); flashField(autores); }
      if (rep && repValue){
        var found = false;
        for (var i = 0; i < rep.options.length; i++){
          if (rep.options[i].value === repValue){ rep.value = repValue; found = true; break; }
        }
        if (!found){
          // tenta casar por inclusão
          for (var j = 0; j < rep.options.length; j++){
            var v = rep.options[j].value;
            if (v && repValue && (v.indexOf(repValue) >= 0 || repValue.indexOf(v) >= 0)){ rep.value = v; found = true; break; }
          }
        }
        if (found) { clearError("a-repertorio"); flashField(rep); }
      }

      // feedback contextual no form
      var ff = byId("auth-feedback");
      var ft = byId("auth-feedback-title");
      var fx = byId("auth-feedback-text");
      var fk = byId("auth-feedback-kicker");
      if (ff && ft && fx){
        if (fk) fk.textContent = "Música selecionada";
        ft.textContent = "Obra pré-preenchida";
        fx.textContent = 'A música "' + (title || '') + '" foi selecionada. Confira os dados, complete o restante e envie a solicitação.';
        ff.className = "auth-feedback is-info";
        ff.hidden = false;
      }

      var target = byId("autorizacao") || byId("auth-form");
      if (target && typeof target.scrollIntoView === "function"){
        var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      }
      window.setTimeout(function(){
        var focusEl = byId("a-nome") || musica;
        if (focusEl && typeof focusEl.focus === "function") {
          try { focusEl.focus({ preventScroll: true }); } catch(_) { focusEl.focus(); }
        }
      }, 350);
    }

    listEl.addEventListener("click", function(e){
      var btn = e.target && e.target.closest ? e.target.closest('[data-rep-action="request"]') : null;
      if (!btn) return;
      var row = btn.closest(".rep-row") || btn.closest(".rep-item");
      if (!row) return;
      var title = row.getAttribute("data-title") || "";
      var author = row.getAttribute("data-author") || "";
      var repValue = row.getAttribute("data-rep") || "";
      prefillAndGo(title, author, repValue);
    });

    // expõe para eventual uso (debug/links)
    window.prefillAutorizacao = prefillAndGo;

    // Fonte principal: JSON gerado; fallback: window.REPERTORIO (legado/offline)
    fetch("assets/data/repertorio-flat.json", { cache: "no-store" })
      .then(function(r){ if (!r.ok) throw new Error("http_" + r.status); return r.json(); })
      .then(function(payload){
        var items = Array.isArray(payload) ? payload : (payload && Array.isArray(payload.tracks) ? payload.tracks : []);
        if (!items.length) throw new Error("empty");
        setData(items);
      })
      .catch(function(){
        var legacy = Array.isArray(window.REPERTORIO) ? window.REPERTORIO : [];
        setData(legacy);
      });
  })();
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
    var medley = val("a-medley");
    var finalidade = val("a-finalidade");
    var aceite = byId("a-aceite");

    if (!nome) { setErr("a-nome", "Informe seu nome completo."); ok = false; }
    if (!email) { setErr("a-email", "Informe um e-mail para retorno."); ok = false; }
    else if (!isEmail(email)) { setErr("a-email", "Digite um e-mail válido (ex.: nome@exemplo.com)."); ok = false; }
    if (!perfil) { setErr("a-perfil", "Selecione como você se identifica."); ok = false; }
    if (!musica) { setErr("a-musica", "Informe o nome da música/obra."); ok = false; }
    if (!uso) { setErr("a-uso", "Selecione o tipo de uso."); ok = false; }
    if (!medley) { setErr("a-medley", "Informe se a música será usada em medley."); ok = false; }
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
      ["Vai usar em medley?", val("a-medley") || "Não informado"],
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
    var to = (form && form.getAttribute("data-email-to")) || "luciana@jcedicoes.com.br";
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
      "Vai usar em medley?: " + (val("a-medley") || "Não informado"),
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
      compositores: val("a-autores") || val("a-compositor") || val("a-compositores"),
      repertorio: val("a-repertorio"),
      uso: val("a-uso"),
      medley: val("a-medley"),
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


