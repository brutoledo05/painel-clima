import { buscarCidades, buscarClimaAtual } from "./api.js";

const form = document.getElementById("form-busca");
const campo = document.getElementById("campo-cidade");
const resultado = document.getElementById("resultado");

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

function mostrarCard(cidade, clima) {
  const [descricao, emoji] = descreverClima(clima.weather_code);
  const local = [cidade.name, cidade.admin1, cidade.country].filter(Boolean).join(", ");

  resultado.innerHTML = `
    <article class="card">
      <h2>${local}</h2>
      <div class="card-emoji">${emoji}</div>
      <p class="card-temp">${Math.round(clima.temperature_2m)}°C</p>
      <p class="card-desc">${descricao}</p>
      <ul class="card-detalhes">
        <li>💧 Umidade: ${clima.relative_humidity_2m}%</li>
        <li>💨 Vento: ${clima.wind_speed_10m} km/h</li>
      </ul>
    </article>
  `;
}

const botao = document.getElementById("botao-buscar");

function mostrarMensagem(texto, tipo = "info") {
  resultado.innerHTML = `<p class="mensagem ${tipo}">${texto}</p>`;
}

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const nome = campo.value.trim();

  // 1. Campo vazio
  if (!nome) {
    mostrarMensagem("Digite o nome de uma cidade.", "aviso");
    return;
  }

  // 2. Carregando
  botao.disabled = true;
  botao.textContent = "Buscando...";
  mostrarMensagem("⏳ Buscando...", "info");

  try {
    const cidades = await buscarCidades(nome);

    // 3. Cidade não encontrada
    if (cidades.length === 0) {
      mostrarMensagem(`Nenhuma cidade encontrada para "${nome}".`, "aviso");
      return;
    }

    const cidade = cidades[0];
    const clima = await buscarClimaAtual(cidade.latitude, cidade.longitude);
    mostrarCard(cidade, clima);
  } catch (erro) {
    // 4. Erro de rede ou da API
    console.error(erro);
    mostrarMensagem("Não foi possível carregar os dados. Verifique sua conexão e tente novamente.", "erro");
  } finally {
    // roda sempre, com sucesso ou erro
    botao.disabled = false;
    botao.textContent = "Buscar";
  }
});
