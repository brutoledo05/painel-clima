const CHAVE = "painel-clima:unidade";

export function unidadeAtual() {
  try {
    return localStorage.getItem(CHAVE) === "F" ? "F" : "C";
  } catch {
    return "C";
  }
}

export function alternarUnidade() {
  const nova = unidadeAtual() === "C" ? "F" : "C";
  try {
    localStorage.setItem(CHAVE, nova);
  } catch {
    // sem localStorage, só não persiste
  }
  return nova;
}

// A API sempre devolve °C; convertemos só na hora de exibir
export function converter(celsius) {
  return unidadeAtual() === "F" ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatarTemp(celsius) {
  return `${Math.round(converter(celsius))}°${unidadeAtual()}`;
}
