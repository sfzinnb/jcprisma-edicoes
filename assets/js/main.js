/* ============================================================
   JCPrisma Edições — interações do site
   ============================================================ */
(function () {
  "use strict";

  var WHATSAPP = "552131916268";
  var WA_BASE = "https://wa.me/" + WHATSAPP;
  var DEFAULT_MESSAGE =
    "Olá! Vim pelo site da JCPrisma Edições e gostaria de solicitar a autorização de uso de uma música.";

  var doc = document;
  var body = doc.body;

  /* ---------- Links de WhatsApp com mensagem pronta ---------- */
  doc.querySelectorAll("[data-wa]").forEach(function (el) {
    var message = el.getAttribute("data-wa") || DEFAULT_MESSAGE;
    el.setAttribute("href", WA_BASE + "?text=" + encodeURIComponent(message));
    if (el.tagName === "A" && !el.hasAttribute("target")) {
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    }
  });

  /* ---------- Header ao rolar ---------- */
  var header = doc.querySelector(".site-header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 20);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  var menuToggle = doc.querySelector(".menu-toggle");
  var nav = doc.getElementById("nav");

  function setMenu(open) {
    if (!menuToggle || !nav) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    nav.classList.toggle("is-open", open);
    body.classList.toggle("nav-open", open);
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 980) setMenu(false);
    });
  }

  /* ---------- Animações de entrada ---------- */
  var revealItems = doc.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  }

  /* ---------- Modal de solicitação ---------- */
  var modal = doc.getElementById("request-modal");
  var form = doc.getElementById("request-form");
  var repSelect = doc.getElementById("f-rep");
  var errorBox = doc.getElementById("form-error");
  var lastFocused = null;
  var closeTimer = null;

  function openModal(repertoire) {
    if (!modal) return;

    lastFocused = doc.activeElement;

    if (repertoire && repSelect) {
      var found = Array.prototype.some.call(repSelect.options, function (option) {
        return option.value === repertoire;
      });
      repSelect.value = found ? repertoire : "";
    }

    if (errorBox) errorBox.hidden = true;
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }

    modal.hidden = false;
    body.classList.add("modal-open");

    window.requestAnimationFrame(function () {
      modal.classList.add("is-open");
      var firstField = doc.getElementById("f-nome");
      if (firstField) {
        window.setTimeout(function () {
          firstField.focus();
        }, 120);
      }
    });
  }

  function closeModal() {
    if (!modal || modal.hidden) return;

    modal.classList.remove("is-open");
    body.classList.remove("modal-open");

    closeTimer = window.setTimeout(function () {
      modal.hidden = true;
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }, 300);
  }

  doc.querySelectorAll("[data-open-modal]").forEach(function (button) {
    button.addEventListener("click", function () {
      openModal(button.getAttribute("data-rep") || "");
    });
  });

  doc.querySelectorAll("[data-close-modal]").forEach(function (element) {
    element.addEventListener("click", closeModal);
  });

  doc.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal && !modal.hidden) {
      closeModal();
    }
  });

  if (modal) {
    modal.addEventListener("keydown", function (event) {
      if (event.key !== "Tab") return;

      var focusables = Array.prototype.slice
        .call(
          modal.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
        .filter(function (el) {
          return el.offsetParent !== null;
        });

      if (!focusables.length) return;

      var first = focusables[0];
      var last = focusables[focusables.length - 1];

      if (event.shiftKey && doc.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && doc.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------- Envio do formulário ---------- */
  if (form) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nome = form.nome.value.trim();
      var musica = form.musica.value.trim();

      if (!nome || !musica) {
        if (errorBox) errorBox.hidden = false;
        var target = !nome ? form.nome : form.musica;
        target.focus();
        return;
      }

      if (errorBox) errorBox.hidden = true;

      var lines = [
        "Olá, JCPrisma Edições! Gostaria de solicitar a autorização de uso.",
        "",
        "Música: " + musica
      ];

      var autor = form.autor.value.trim();
      if (autor) lines.push("Compositor(es): " + autor);

      var repertorio = form.repertorio.value;
      if (repertorio) lines.push("Repertório: " + repertorio);

      var uso = form.uso.value;
      if (uso) lines.push("Tipo de uso: " + uso);

      lines.push("Nome: " + nome);

      var observacoes = form.msg.value.trim();
      if (observacoes) lines.push("Observações: " + observacoes);

      var url = WA_BASE + "?text=" + encodeURIComponent(lines.join("\n"));

      var link = doc.createElement("a");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener";
      body.appendChild(link);
      link.click();
      body.removeChild(link);

      closeModal();
      form.reset();
    });

    form.querySelectorAll("input, select, textarea").forEach(function (field) {
      field.addEventListener("input", function () {
        if (errorBox) errorBox.hidden = true;
      });
    });
  }

  /* ---------- Ano do rodapé ---------- */
  var year = doc.getElementById("ano");
  if (year) year.textContent = String(new Date().getFullYear());
})();
