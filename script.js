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
import {LeafletMap, TileLayer, Marker} from 'leaflet'; 
const map = new LeafletMap('mapa').setView([38.76110841634406, -9.160902620702382], 15); 
new TileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
       attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
      }).addTo(map);