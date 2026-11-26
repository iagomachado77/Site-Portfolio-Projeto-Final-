// Navegação e easter egg — JavaScript puro, sem dependências.
function rolarParaSecao(evento) {
  const link = evento.currentTarget;
  const destino = document.querySelector(link.getAttribute("href"));
  if (!destino) return;
  evento.preventDefault();
  const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  destino.scrollIntoView({ behavior: reduzirMovimento ? "instant" : "smooth", block: "start" });
  window.history.replaceState(null, "", link.getAttribute("href"));
}

function soltarAranha(evento) {
  const aranha = document.createElement("span");
  aranha.className = "aranha";
  aranha.textContent = "🕷️";
  aranha.setAttribute("aria-hidden", "true");
  aranha.style.setProperty("--aranha-x", `${evento.clientX}px`);
  aranha.style.setProperty("--aranha-y", `${evento.clientY}px`);
  document.body.appendChild(aranha);
  aranha.addEventListener("animationend", function () { aranha.remove(); }, { once: true });
  window.setTimeout(function () { aranha.remove(); }, 2200);
}

function iniciarPlayerBeats() {
  const entrada = document.getElementById("arquivos-beats");
  const lista = document.getElementById("lista-beats");
  const status = document.getElementById("status-beats");
  if (!lista || !status) return;
  const urls = [];
  function configurarAudio(audio, botao, nome) {
    function atualizarBotao() {
      const tocando = !audio.paused && !audio.ended;
      botao.textContent = tocando ? "Ⅱ" : "▶";
      botao.setAttribute("aria-pressed", String(tocando));
      botao.setAttribute("aria-label", `${tocando ? "Pausar" : "Reproduzir"} ${nome}`);
      botao.title = tocando ? "Pause" : "Play";
    }
    botao.addEventListener("click", function () {
      if (!audio.paused) { audio.pause(); return; }
      audio.play().catch(function () { status.textContent = "Não foi possível tocar este áudio. Tente novamente."; });
    });
    audio.addEventListener("play", function () {
      lista.querySelectorAll("audio").forEach(function (outro) { if (outro !== audio) outro.pause(); });
      atualizarBotao();
    });
    audio.addEventListener("pause", atualizarBotao);
    audio.addEventListener("ended", atualizarBotao);
    audio.addEventListener("error", function () { status.textContent = "Não foi possível carregar o áudio. Verifique sua conexão ou selecione outro arquivo."; });
    atualizarBotao();
  }
  lista.querySelectorAll(".beat-linha").forEach(function (linha) {
    const audio = linha.querySelector("audio");
    const botao = linha.querySelector("button");
    const nome = linha.querySelector(".beat-nome");
    if (audio && botao && nome) configurarAudio(audio, botao, nome.textContent);
  });
  if (!entrada) return;
  entrada.addEventListener("change", function () {
    lista.querySelectorAll("audio").forEach(function (audio) { audio.pause(); });
    urls.forEach(function (url) { URL.revokeObjectURL(url); });
    urls.length = 0;
    lista.replaceChildren();
    const arquivos = Array.from(entrada.files || []).filter(function (arquivo) {
      return arquivo.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|flac)$/i.test(arquivo.name);
    });
    status.textContent = arquivos.length ? "Áudios locais — disponíveis nesta sessão." : "Nenhum áudio válido selecionado.";
    arquivos.forEach(function (arquivo) {
      const linha = document.createElement("div");
      linha.className = "beat-linha";
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "beat-play";
      const detalhes = document.createElement("div");
      const nome = document.createElement("p");
      nome.className = "beat-nome";
      nome.textContent = arquivo.name;
      const audio = document.createElement("audio");
      audio.className = "beat-audio";
      audio.controls = true;
      audio.preload = "metadata";
      audio.setAttribute("aria-label", `Áudio: ${arquivo.name}`);
      const url = URL.createObjectURL(arquivo);
      urls.push(url);
      audio.src = url;
      configurarAudio(audio, botao, arquivo.name);
      detalhes.append(nome, audio);
      linha.append(botao, detalhes);
      lista.appendChild(linha);
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  iniciarPlayerBeats();
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener("click", rolarParaSecao);
  });
  // A aranha cai toda vez que clicar em qualquer lugar da tela.
  document.addEventListener("click", soltarAranha);

  const links = document.querySelectorAll("nav a");
  if ("IntersectionObserver" in window) {
    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        if (!entrada.isIntersecting) return;
        links.forEach(function (link) {
          if (link.getAttribute("href") === `#${entrada.target.id}`) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-20% 0px -65% 0px", threshold: 0 });
    document.querySelectorAll("main > section").forEach(function (secao) { observador.observe(secao); });
  }
});
