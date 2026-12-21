const CHAVE = "painel-clima:favoritos";

// Identificador único de uma cidade (as coordenadas bastam)
export function idCidade(cidade) {
  return `${cidade.latitude.toFixed(2)},${cidade.longitude.toFixed(2)}`;
}

export function listarFavoritos() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE)) ?? [];
  } catch {
    return [];
  }
}

function salvar(lista) {
  localStorage.setItem(CHAVE, JSON.stringify(lista));
}

export function ehFavorita(cidade) {
  return listarFavoritos().some((f) => idCidade(f) === idCidade(cidade));
}

// Adiciona se não existe, remove se já existe
export function alternarFavorito(cidade) {
  const lista = listarFavoritos();
  const id = idCidade(cidade);
  const existe = lista.some((f) => idCidade(f) === id);

  const novaLista = existe
    ? lista.filter((f) => idCidade(f) !== id)
    : [...lista, {
        name: cidade.name,
        admin1: cidade.admin1,
        country: cidade.country,
        latitude: cidade.latitude,
        longitude: cidade.longitude,
      }];

  salvar(novaLista);
}
