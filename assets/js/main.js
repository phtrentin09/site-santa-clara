/* Casa de Repouso Santa Clara — comportamento do site (sem dependências) */
(function () {
  "use strict";

  var WHATS = "5541991267206";
  var CHAVE = "santaclara-cookies"; // "todos" | "essenciais"

  /* ---------- Menu no celular ---------- */
  var botao = document.querySelector(".menu-botao");
  var menu = document.getElementById("menu");
  if (botao && menu) {
    botao.addEventListener("click", function () {
      var aberto = botao.getAttribute("aria-expanded") === "true";
      botao.setAttribute("aria-expanded", String(!aberto));
      menu.classList.toggle("aberto", !aberto);
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        botao.setAttribute("aria-expanded", "false");
        menu.classList.remove("aberto");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("aberto")) {
        botao.setAttribute("aria-expanded", "false");
        menu.classList.remove("aberto");
        botao.focus();
      }
    });
  }

  /* ---------- Galeria com ampliação ---------- */
  var modal = document.querySelector(".foto-modal");
  if (modal && typeof modal.showModal === "function") {
    var mImg = modal.querySelector("img");
    var mTxt = modal.querySelector("p");
    document.querySelectorAll("[data-ampliar]").forEach(function (b) {
      b.addEventListener("click", function () {
        var img = b.querySelector("img");
        mImg.src = b.getAttribute("data-ampliar");
        mImg.alt = img ? img.alt : "";
        if (mTxt) mTxt.textContent = "";
        modal.showModal();
      });
    });
    modal.querySelector(".fechar").addEventListener("click", function () { modal.close(); });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.close(); });
  }

  /* ---------- Formulário que abre o WhatsApp ---------- */
  var form = document.getElementById("form-whats");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = form.nome.value.trim();
      var assunto = form.assunto.value;
      var msg = form.mensagem.value.trim();
      var texto = "Olá! Meu nome é " + (nome || "(sem nome)") + ". " +
        "Gostaria de " + assunto + "." + (msg ? "\n\n" + msg : "");
      window.open("https://wa.me/" + WHATS + "?text=" + encodeURIComponent(texto), "_blank", "noopener");
    });
  }

  /* ---------- Filtro do blog ---------- */
  var filtros = document.querySelectorAll(".filtros button");
  if (filtros.length) {
    filtros.forEach(function (f) {
      f.addEventListener("click", function () {
        var cat = f.getAttribute("data-cat");
        filtros.forEach(function (o) { o.setAttribute("aria-pressed", String(o === f)); });
        document.querySelectorAll("[data-categoria]").forEach(function (card) {
          card.hidden = cat !== "todos" && card.getAttribute("data-categoria") !== cat;
        });
      });
    });
  }

  /* ---------- Consentimento de cookies (LGPD) ---------- */
  var banner = document.getElementById("cookies");
  function lerEscolha() {
    try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
  }
  function salvar(valor) {
    try { localStorage.setItem(CHAVE, valor); } catch (e) { /* navegação privada */ }
    aplicar(valor);
    if (banner) banner.hidden = true;
  }
  function carregarMapa() {
    var mapa = document.querySelector(".mapa[data-src]");
    if (!mapa || mapa.querySelector("iframe")) return;
    var f = document.createElement("iframe");
    f.src = mapa.getAttribute("data-src");
    f.title = "Mapa com a localização da Casa de Repouso Santa Clara";
    f.loading = "lazy";
    f.referrerPolicy = "no-referrer-when-downgrade";
    mapa.appendChild(f);
  }
  function aplicar(valor) {
    if (valor === "todos") carregarMapa();
  }

  if (banner) {
    var escolha = lerEscolha();
    if (escolha) aplicar(escolha); else banner.hidden = false;
    banner.querySelector("[data-cookies='todos']").addEventListener("click", function () { salvar("todos"); });
    banner.querySelector("[data-cookies='essenciais']").addEventListener("click", function () { salvar("essenciais"); });
  }
  document.querySelectorAll("[data-abrir-cookies]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (banner) { banner.hidden = false; banner.querySelector("button").focus(); }
    });
  });
  document.querySelectorAll("[data-carregar-mapa]").forEach(function (b) {
    b.addEventListener("click", function () { salvar("todos"); });
  });
})();

/* ---------- Carrossel do topo ---------- */
(function () {
  "use strict";
  var raiz = document.querySelector(".slider");
  if (!raiz) return;
  var slides = raiz.querySelectorAll(".slide");
  var pontos = raiz.querySelectorAll("[data-slide]");
  var pausa = raiz.querySelector(".slider-pausa");
  var atual = 0, timer = null;
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var pausadoPeloUsuario = reduzido;

  function mostrar(i) {
    slides[atual].classList.remove("ativo");
    pontos[atual].removeAttribute("aria-current");
    atual = (i + slides.length) % slides.length;
    var img = slides[atual];
    if (img.loading === "lazy") img.loading = "eager";
    img.classList.add("ativo");
    pontos[atual].setAttribute("aria-current", "true");
  }
  function iniciar() { parar(); if (!pausadoPeloUsuario) timer = setInterval(function () { mostrar(atual + 1); }, 6000); }
  function parar() { if (timer) { clearInterval(timer); timer = null; } }
  function rotuloPausa() {
    pausa.setAttribute("aria-pressed", String(pausadoPeloUsuario));
    pausa.querySelector("span").textContent = pausadoPeloUsuario ? "Continuar" : "Pausar";
  }

  // pré-carrega as próximas fotos depois que a página termina de abrir
  window.addEventListener("load", function () {
    slides.forEach(function (s) { s.loading = "eager"; });
  });

  pontos.forEach(function (p) {
    p.addEventListener("click", function () { mostrar(Number(p.getAttribute("data-slide"))); iniciar(); });
  });
  pausa.addEventListener("click", function () { pausadoPeloUsuario = !pausadoPeloUsuario; rotuloPausa(); iniciar(); });
  raiz.addEventListener("focusin", parar);
  raiz.addEventListener("focusout", iniciar);
  document.addEventListener("visibilitychange", function () { document.hidden ? parar() : iniciar(); });

  rotuloPausa();
  iniciar();
})();
