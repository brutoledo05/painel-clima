import { buscarHistorico } from "./api.js";
import { converter, unidadeAtual } from "./unidade.js";

const modal = document.getElementById("modal-grafico");
const titulo = document.getElementById("grafico-titulo");
const status = document.getElementById("grafico-status");
const area = modal.querySelector(".grafico-area");
const canvas = document.getElementById("grafico-canvas");

let grafico = null; // guarda o gráfico atual para destruir antes de criar outro

// "2026-12-04" -> "04/12"
function formatarData(iso) {
  const [, mes, dia] = iso.split("-");
  return `${dia}/${mes}`;
}

function desenhar(dados) {
  if (grafico) grafico.destroy();

  grafico = new Chart(canvas, {
    type: "line",
    data: {
      labels: dados.time.map(formatarData),
      datasets: [
        {
          label: `Máxima (°${unidadeAtual()})`,
          data: dados.temperature_2m_max.map(converter),
          borderColor: "#f5848f",
          backgroundColor: "#f5848f",
          tension: 0.3,
        },
        {
          label: `Mínima (°${unidadeAtual()})`,
          data: dados.temperature_2m_min.map(converter),
          borderColor: "#4f9cf9",
          backgroundColor: "#4f9cf9",
          tension: 0.3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: "#f1f1f1" } } },
      scales: {
        x: { ticks: { color: "#aab" }, grid: { color: "#3a3f45" } },
        y: { ticks: { color: "#aab" }, grid: { color: "#3a3f45" } },
      },
    },
  });
}

export async function abrirGrafico(cidade) {
  titulo.textContent = `Histórico recente: ${cidade.name}`;
  status.textContent = "⏳ Carregando histórico...";
  status.hidden = false;
  area.hidden = true;
  modal.showModal();

  try {
    const dados = await buscarHistorico(cidade.latitude, cidade.longitude, 14);
    status.hidden = true;
    area.hidden = false; // precisa estar visível antes de desenhar
    desenhar(dados);
  } catch (erro) {
    console.error(erro);
    status.textContent = "Não foi possível carregar o histórico. Tente novamente.";
    status.className = "mensagem erro";
    return;
  }
  status.className = "mensagem info";
}

// Fechar: botão ✕ ou clique fora da janela
document.getElementById("grafico-fechar").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => {
  if (e.target === modal) modal.close();
});
