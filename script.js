// BURAKA – página inicial estática (sem servidor).
// Os dados abaixo são de exemplo; mais tarde virão da base de dados.

const buracosExemplo = [
  { titulo: 'Rua do Século, junto ao nº 42', zona: 'Lisboa', data: '28/11/2026', estado: 'Reportado' },
  { titulo: 'Av. da Liberdade, faixa da direita', zona: 'Lisboa', data: '25/11/2026', estado: 'Confirmado' },
  { titulo: 'Rotunda da Portela', zona: 'Loures', data: '20/11/2026', estado: 'Reparado' },
  { titulo: 'Estrada de Benfica, cruzamento', zona: 'Lisboa', data: '12/11/2026', estado: 'Fechado' },
  { titulo: 'Rua Direita, Sintra', zona: 'Sintra', data: '09/11/2026', estado: 'Reaberto' },
  { titulo: 'Calçada de Carriche', zona: 'Lisboa', data: '03/11/2026', estado: 'Confirmado' },
];

// ---------- Lista de buracos ----------
/*const lista = document.getElementById('lista');
lista.innerHTML = buracosExemplo.map(b => `
  <article class="cartao">
    <div class="foto" aria-hidden="true"><i></i></div>
    <div class="info">
      <h3>${b.titulo}</h3>
      <p>${b.zona} · ${b.data}</p>
      <span class="estado ${b.estado.toLowerCase()}">${b.estado}</span>
    </div>
  </article>`).join('');
*/
// ---------- Contadores ----------
const reportados = buracosExemplo.length;
const reparados = buracosExemplo.filter(b => b.estado === 'Fechado').length;
const abertos = reportados - reparados;

function contar(id, alvo) {
  const el = document.getElementById(id);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = alvo; return; }
  let n = 0;
  const passo = setInterval(() => {
    n++;
    el.textContent = n;
    if (n >= alvo) clearInterval(passo);
  }, 120);
}
contar('n-reportados', 0);
contar('n-reparados', 0);
contar('n-abertos', 0);

// ---------- Janela login / registo ----------
const fundo = document.getElementById('fundo');
const aviso = document.getElementById('aviso');
const forms = {
  login: document.getElementById('form-login'),
  registo: document.getElementById('form-registo'),
};
const tabs = {
  login: document.getElementById('tab-login'),
  registo: document.getElementById('tab-registo'),
};
let ultimoFoco = null;

function mostrar(qual) {
  for (const k in forms) {
    forms[k].hidden = k !== qual;
    tabs[k].setAttribute('aria-selected', k === qual);
  }
  aviso.hidden = true;
}

function abrir(qual) {
  ultimoFoco = document.activeElement;
  mostrar(qual);
  fundo.hidden = false;
  document.body.style.overflow = 'hidden';
  forms[qual].querySelector('input').focus();
}

function fechar() {
  fundo.hidden = true;
  document.body.style.overflow = '';
  if (ultimoFoco) ultimoFoco.focus();
}

document.querySelectorAll('[data-abrir]').forEach(el =>
  el.addEventListener('click', () => abrir(el.dataset.abrir)));
tabs.login.addEventListener('click', () => mostrar('login'));
tabs.registo.addEventListener('click', () => mostrar('registo'));
document.getElementById('fechar').addEventListener('click', fechar);
fundo.addEventListener('click', e => { if (e.target === fundo) fechar(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !fundo.hidden) fechar(); });

// ---------- Validação ----------
function erro(input, msg) {
  input.classList.toggle('invalido', !!msg);
  input.parentElement.querySelector('.erro').textContent = msg || '';
  return !msg;
}

const emailValido = v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

function validarLogin(f) {
  const email = f.elements.email, pass = f.elements.password;
  let ok = true;
  ok = erro(email, emailValido(email.value) ? '' : 'Escreve um email válido.') && ok;
  ok = erro(pass, pass.value ? '' : 'Escreve a palavra-passe.') && ok;
  return ok;
}

function validarRegisto(f) {
  const { username, email, password, password2 } = f.elements;
  let ok = true;
  ok = erro(username, username.value.trim().length >= 3 ? '' : 'Usa pelo menos 3 caracteres.') && ok;
  ok = erro(email, emailValido(email.value) ? '' : 'Escreve um email válido.') && ok;
  ok = erro(password, password.value.length >= 8 ? '' : 'Usa pelo menos 8 caracteres.') && ok;
  ok = erro(password2, password2.value === password.value ? '' : 'As palavras-passe não coincidem.') && ok;
  return ok;
}

function mensagem(texto) {
  aviso.textContent = texto;
  aviso.hidden = false;
}

forms.login.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validarLogin(e.target)) return;

  try {
    const resp = await fetch('login.php', {
      method: 'POST',
      body: new FormData(e.target)
    });
    const texto = await resp.text();
    console.log('Resposta do servidor:', texto);

    const dados = JSON.parse(texto);

    if (dados.ok) {
      window.location.href = dados.redirect;
    } else {
      mensagem(dados.mensagem);
    }
  } catch (err) {
    console.error(err);
    mensagem('Erro de ligação ao servidor.');
  }
});


forms.registo.addEventListener('submit', async e => {
  e.preventDefault();
  if (!validarRegisto(e.target)) return;

  try {
    const resp = await fetch('registo.php', {
      method: 'POST',
      body: new FormData(e.target)
    });
    const dados = await resp.json();

    if (dados.ok) {
      mostrarSucesso(dados.mensagem, dados.redirect);
    } else {
      mensagem(dados.mensagem);
    }
  } catch {
    mensagem('Erro de ligação ao servidor.');
  }
});
function mostrarSucesso(texto, destino) {
  const janela = document.querySelector('.janela');
  janela.innerHTML = `
    <div class="sucesso">
      <h2>${texto}</h2>
      <p>A conta foi criada e já tens sessão iniciada. A redirecionar…</p>
    </div>`;
  setTimeout(() => { window.location.href = destino; }, 2000);
}
//coordenadas mapa: 38.76110841634406, -9.160902620702382], 15

import { LeafletMap, TileLayer, GeoJSON, Marker, Popup } from 'leaflet';

const map = new LeafletMap('mapa').setView([38.76110841634406, -9.160902620702382], 15);
map.setMinZoom(11);

// 1. painel das estradas ABAIXO dos tiles
map.createPane('estradas');
map.getPane('estradas').style.zIndex = 250;
map.getPane('tilePane').style.zIndex = 300;   // por defeito é 200

// 2. mapa base do OSM (opacidade total, o CSS faz a fusão)
new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
}).addTo(map);

// ---------- estradas públicas ----------
const segmentos = [];
const R = 6378137;
const proj = (lat, lng) => {
  const k = Math.cos(38.75 * Math.PI / 180);
  return [lng * Math.PI / 180 * R * k, lat * Math.PI / 180 * R];
};

let camada;

fetch('/buraka/estradas.geojson')
  .then(r => r.json())
  .then(data => {
    camada = new GeoJSON(data, {
      pane: 'estradas',
      style: { color: '#f5c518', weight: 5, opacity: 1 },
      onEachFeature: (f, layer) => {
        if (f.properties?.name) layer.bindTooltip(f.properties.name, { sticky: true });
      }
    }).addTo(map);
    const limites = camada.getBounds();
    map.setMaxBounds(limites.pad(0.05));           
    map.setMinZoom(map.getBoundsZoom(limites));     

    data.features.forEach(f => {
      if (f.geometry.type !== 'LineString') return;
      const c = f.geometry.coordinates;
      for (let i = 0; i < c.length - 1; i++) {
        segmentos.push({
          a: proj(c[i][1], c[i][0]),
          b: proj(c[i + 1][1], c[i + 1][0]),
          la: c[i], lb: c[i + 1],
          nome: f.properties?.name || 'Via sem nome'
        });
      }
    });
  });

// espessura conforme o zoom
map.on('zoomend', () => {
  if (!camada) return;
  const z = map.getZoom();
  camada.setStyle({ weight: z >= 17 ? 12 : z >= 15 ? 7 : 3 });
});

// maisProximo(...) e map.on('click', ...) ficam exatamente como já tens

// ponto mais próximo num segmento
function maisProximo(lat, lng) {
  const p = proj(lat, lng);
  let melhor = { dist: Infinity };
  for (const s of segmentos) {
    const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1];
    const len2 = dx * dx + dy * dy;
    let t = len2 ? ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / len2 : 0;
    t = Math.max(0, Math.min(1, t));
    const d = Math.hypot(p[0] - (s.a[0] + t * dx), p[1] - (s.a[1] + t * dy));
    if (d < melhor.dist) {
      melhor = {
        dist: d,
        lat: s.la[1] + t * (s.lb[1] - s.la[1]),
        lng: s.la[0] + t * (s.lb[0] - s.la[0]),
        nome: s.nome
      };
    }
  }
  return melhor;
}

// ---------- selecionar no mapa ----------
const MAX_METROS = 20;
let marcador = null;

map.on('click', e => {
  const r = maisProximo(e.latlng.lat, e.latlng.lng);
  if (r.dist > MAX_METROS) {
    new Popup().setLatLng(e.latlng)
      .setContent('Seleciona um ponto numa estrada pública.')
      .openOn(map);
    return;
  }

  if (marcador) map.removeLayer(marcador);
  marcador = new Marker([r.lat, r.lng]).addTo(map)
    .bindPopup(r.nome).openPopup();

  document.getElementById('lat').value = r.lat.toFixed(6);
  document.getElementById('lng').value = r.lng.toFixed(6);
});