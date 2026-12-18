import { buscarCidades, buscarClimaAtual } from "./api.js";

const cidades = await buscarCidades("Tóquio");
const clima = await buscarClimaAtual(cidades[0].latitude, cidades[0].longitude);
console.log(cidades[0].name, clima);
