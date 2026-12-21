const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export async function buscarCidades(nome) {
  const url = `${GEO_URL}?name=${encodeURIComponent(nome)}&count=10&language=pt`;
  const resposta = await fetch(url);
  if (!resposta.ok) throw new Error("Falha ao buscar cidade");
  const dados = await resposta.json();
  return dados.results ?? []; // a API omite "results" quando não acha nada
}

export async function buscarClimaAtual(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    current: "temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code",
    timezone: "auto",
  });
  const resposta = await fetch(`${FORECAST_URL}?${params}`);
  if (!resposta.ok) throw new Error("Falha ao buscar clima");
  const dados = await resposta.json();
  return dados.current;
}

export async function buscarHistorico(latitude, longitude, dias = 14) {
  const params = new URLSearchParams({
    latitude,
    longitude,
    daily: "temperature_2m_max,temperature_2m_min",
    past_days: dias,
    forecast_days: 1, // só hoje, sem previsão futura
    timezone: "auto",
  });
  const resposta = await fetch(`${FORECAST_URL}?${params}`);
  if (!resposta.ok) throw new Error("Falha ao buscar histórico");
  const dados = await resposta.json();
  return dados.daily; // { time: [...], temperature_2m_max: [...], temperature_2m_min: [...] }
}
