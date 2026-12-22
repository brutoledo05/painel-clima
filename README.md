# 🌦️ Painel de Clima

Painel de clima que consome a API pública [Open-Meteo](https://open-meteo.com/): busca por qualquer cidade do mundo, cidades famosas, favoritos e histórico dos últimos 14 dias.

🔗 **[Ver projeto no ar](https://brutoledo05.github.io/painel-clima/)**

![Prévia do painel](img/preview.png)

## Funcionalidades

- Busca de cidades com a Geocoding API
- Lista de opções quando o nome é ambíguo (ex.: Itapeva-MG e Itapeva-SP)
- Clima atual: temperatura, condição, umidade e vento
- Cidades famosas carregadas em paralelo com `Promise.all`
- Favoritos salvos no `localStorage`
- Gráfico de máxima e mínima dos últimos 14 dias (Chart.js)
- Alternância entre °C e °F, com preferência salva
- Estados de carregando, erro de rede, cidade não encontrada e campo vazio
- Layout responsivo

## Tecnologias

HTML, CSS e JavaScript puro (módulos ES), Chart.js e Open-Meteo (Geocoding e Forecast APIs). Não usa chave de API nem backend.

## Decisões técnicas

- **Camada de API isolada** (`js/api.js`): as chamadas `fetch` ficam separadas da interface.
- **Tolerância a falhas**: cada requisição do `Promise.all` tem seu próprio `.catch`, então uma cidade com erro não derruba o painel inteiro.
- **Histórico sem segunda API**: uso do parâmetro `past_days` da Forecast API.
- **Segurança**: na lista de opções de cidades, os nomes vindos da API são inseridos com `textContent`, não como HTML.
- **Módulos pequenos**: `favoritos.js`, `unidade.js` e `grafico.js` concentram uma responsabilidade cada.

## Como rodar localmente

Módulos ES não funcionam com `file://`, então use um servidor local:

```bash
git clone https://github.com/brutoledo05/painel-clima
cd painel-clima
python3 -m http.server 8000
```

Acesse `http://localhost:8000`.

## Próximos passos

- Previsão dos próximos dias
- Tema claro/escuro
- Geolocalização do navegador
- Testes automatizados para os módulos de API e favoritos
- Usar `textContent` também nos cards e nas mensagens, hoje montados com `innerHTML`

## Créditos

Dados meteorológicos por [Open-Meteo.com](https://open-meteo.com/) (licença CC BY 4.0).
