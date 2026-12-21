import { formatarTemp, alternarUnidade, unidadeAtual } from "./unidade.js";
import { abrirGrafico } from "./grafico.js";
import { buscarCidades, buscarClimaAtual } from "./api.js";
import { CIDADES_FAMOSAS } from "./cidades.js";
import { listarFavoritos, ehFavorita, alternarFavorito, idCidade } from "./favoritos.js";

const form = document.getElementById("form-busca");
const campo = document.getElementById("campo-cidade");
const botao = document.getElementById("botao-buscar");
const resultado = document.getElementById("resultado");
const secaoFavoritos = document.getElementById("favoritos");
const secaoFamosas = document.getElementById("famosas");

// Tradução do weather_code (padrão WMO) para texto e emoji
const CODIGOS_CLIMA = {
  0: ["Céu limpo", "☀️"],
  1: ["Predominantemente limpo", "🌤️"],
  2: ["Parcialmente nublado", "⛅"],
  3: ["Nublado", "☁️"],
  45: ["Neblina", "🌫️"],
  48: ["Neblina com geada", "🌫️"],
  51: ["Garoa fraca", "🌦️"],
  53: ["Garoa moderada", "🌦️"],
  55: ["Garoa forte", "🌦️"],
  61: ["Chuva fraca", "🌧️"],
  63: ["Chuva moderada", "🌧️"],
  65: ["Chuva forte", "🌧️"],
  71: ["Neve fraca", "🌨️"],
  73: ["Neve moderada", "🌨️"],
  75: ["Neve forte", "❄️"],
  80: ["Pancadas de chuva", "🌦️"],
  81: ["Pancadas moderadas", "🌧️"],
  82: ["Pancadas fortes", "⛈️"],
  95: ["Tempestade", "⛈️"],
  96: ["Tempestade com granizo", "⛈️"],
  99: ["Tempestade com granizo forte", "⛈️"],
};

function descreverClima(codigo) {
  return CODIGOS_CLIMA[codigo] ?? ["Condição desconhecida", "❓"];
}

function mostrarMensagem(texto, tipo = "info") {
  resultado.innerHTML = `<p class="mensagem ${tipo}">${texto}</p>`;
}

// Monta o HTML de um card. "clima" pode ser null se a busca daquela cidade falhou.
function criarCard(cidade, clima) {
  const local = [cidade.name, cidade.admin1, cidade.country].filter(Boolean).join(", ");
  const favorita = ehFavorita(cidade);

  const card = document.createElement("article");
  card.className = "card";

  let corpo;
  if (clima) {
    const [descricao, emoji] = descreverClima(clima.weather_code);
    corpo = `
      <div class="card-emoji">${emoji}</div>
      <p class="card-temp">${formatarTemp(clima.temperature_2m)}</p>
      <p class="card-desc">${descricao}</p>
      <ul class="card-detalhes">
        <li>💧 ${clima.relative_humidity_2m}%</li>
        <li>💨 ${clima.wind_speed_10m} km/h</li>
      </ul>`;
  } else {
    corpo = `<p class="card-desc">Dados indisponíveis</p>`;
  }

  card.innerHTML = `
    <button class="btn-favorito" title="${favorita ? "Remover dos favoritos" : "Adicionar aos favoritos"}">
      ${favorita ? "⭐" : "☆"}
    </button>
    <h3>${local}</h3>
    ${corpo}
  `;

  card.querySelector(".btn-favorito").addEventListener("click", () => {
    alternarFavorito(cidade);
    renderizarFavoritos();
    // atualiza também as outras seções para a estrela ficar coerente
    renderizarFamosas();
    if (resultado.dataset.cidade) atualizarEstrelaDoResultado();
  });

  card.addEventListener("click", (e) => {
    if (e.target.closest(".btn-favorito")) return; // a estrela não abre o gráfico
    abrirGrafico(cidade);
  });

  return card;
}

// Busca o clima de várias cidades ao mesmo tempo
async function carregarVarias(cidades, container) {
  container.innerHTML = `<p class="mensagem info">⏳ Carregando...</p>`;

  const climas = await Promise.all(
    cidades.map((c) =>
      buscarClimaAtual(c.latitude, c.longitude).catch((erro) => {
        console.error(`Falha em ${c.name}:`, erro);
        return null; // uma cidade com erro não derruba as outras
      })
    )
  );

  container.innerHTML = "";
  cidades.forEach((cidade, i) => container.appendChild(criarCard(cidade, climas[i])));
}

async function renderizarFavoritos() {
  const favoritos = listarFavoritos();
  if (favoritos.length === 0) {
    secaoFavoritos.innerHTML = `<p class="mensagem info">Nenhum favorito ainda. Clique na ☆ de uma cidade.</p>`;
    return;
  }
  await carregarVarias(favoritos, secaoFavoritos);
}

async function renderizarFamosas() {
  await carregarVarias(CIDADES_FAMOSAS, secaoFamosas);
}

// Guarda a última cidade buscada para poder redesenhar o card dela
let ultimaBusca = null;

function mostrarResultadoBusca(cidade, clima) {
  ultimaBusca = { cidade, clima };
  resultado.dataset.cidade = idCidade(cidade);
  resultado.innerHTML = "";
  resultado.appendChild(criarCard(cidade, clima));
}

function atualizarEstrelaDoResultado() {
  if (ultimaBusca) mostrarResultadoBusca(ultimaBusca.cidade, ultimaBusca.clima);
}

// Carrega o clima de uma cidade já escolhida e mostra o card
async function exibirCidade(cidade) {
  mostrarMensagem("⏳ Buscando...", "info");
  try {
    const clima = await buscarClimaAtual(cidade.latitude, cidade.longitude);
    mostrarResultadoBusca(cidade, clima);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível carregar os dados. Verifique sua conexão e tente novamente.", "erro");
  }
}

// Lista de opções quando o nome é ambíguo
function mostrarOpcoes(nome, cidades) {
  ultimaBusca = null;
  resultado.dataset.cidade = "";
  resultado.innerHTML = "";

  const titulo = document.createElement("p");
  titulo.className = "opcoes-titulo";
  titulo.textContent = `Encontramos ${cidades.length} lugares para "${nome}". Qual deles?`;

  const lista = document.createElement("ul");
  lista.className = "opcoes";

  cidades.forEach((cidade) => {
    // admin2 costuma ser o município/condado; só mostra se for diferente do nome
    const detalhe = [
      cidade.admin2 && cidade.admin2 !== cidade.name ? cidade.admin2 : null,
      cidade.admin1,
      cidade.country,
    ].filter(Boolean).join(", ");

    const item = document.createElement("li");
    const botaoOpcao = document.createElement("button");
    botaoOpcao.type = "button";
    botaoOpcao.innerHTML = `<strong></strong> <span></span>`;
    botaoOpcao.querySelector("strong").textContent = cidade.name;
    botaoOpcao.querySelector("span").textContent = detalhe;
    botaoOpcao.addEventListener("click", () => exibirCidade(cidade));

    item.appendChild(botaoOpcao);
    lista.appendChild(item);
  });

  resultado.append(titulo, lista);
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nome = campo.value.trim();

  if (!nome) {
    mostrarMensagem("Digite o nome de uma cidade.", "aviso");
    return;
  }

  botao.disabled = true;
  botao.textContent = "Buscando...";
  mostrarMensagem("⏳ Buscando...", "info");

  try {
    const cidades = await buscarCidades(nome);

    if (cidades.length === 0) {
      mostrarMensagem(`Nenhuma cidade encontrada para "${nome}".`, "aviso");
    } else if (cidades.length === 1) {
      await exibirCidade(cidades[0]);
    } else {
      mostrarOpcoes(nome, cidades);
    }
  } catch (erro) {
    console.error(erro);
    mostrarMensagem("Não foi possível carregar os dados. Verifique sua conexão e tente novamente.", "erro");
  } finally {
    botao.disabled = false;
    botao.textContent = "Buscar";
  }
});

// Ao abrir a página
renderizarFavoritos();
renderizarFamosas();

// ---- Alternar °C / °F ----
const botaoUnidade = document.getElementById("botao-unidade");

function atualizarBotaoUnidade() {
  botaoUnidade.textContent = unidadeAtual() === "C" ? "Mostrar em °F" : "Mostrar em °C";
}

botaoUnidade.addEventListener("click", () => {
  alternarUnidade();
  atualizarBotaoUnidade();
  renderizarFavoritos();
  renderizarFamosas();
  atualizarEstrelaDoResultado();
});

atualizarBotaoUnidade();
