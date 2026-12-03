'use strict';
/* Minha Moto — controle de consumo e manutenção. Dados ficam no aparelho (localStorage). */

const KEY = 'minha-moto-v1';
// Fonte: guia "Intruder 125: Dicas para Economizar na Manutenção" (blog Vivendo Duas Rodas) — NÃO é o manual oficial.
const PRESETS = [
  { name: 'Troca de óleo do motor', intKm: 4000, intMonths: 6,
    note: 'Óleo 20W-50 API SF ou superior, JASO MA/MA2. 1,2 L com filtro, 0,95 L sem. Mineral: 2–3 mil km (3 meses); semissintético: 4–5 mil km (6 meses); sintético: 5–6 mil km. Ajuste conforme o óleo que você usa.' },
  { name: 'Filtro de óleo', intKm: 8000, intMonths: 0,
    note: 'Trocar a cada troca de óleo ou, no máximo, a cada duas trocas.' },
  { name: 'Corrente de transmissão (inspeção/ajuste)', intKm: 5000, intMonths: 0,
    note: 'Verificar folga e desgaste. Corrente 420.' },
  { name: 'Freios (inspeção)', intKm: 5000, intMonths: 0,
    note: 'Verificar pastilhas e funcionamento.' },
  { name: 'Calibrar pneus', intKm: 0, intMonths: 1,
    note: '30–32 PSI (confira no manual da sua moto). Dianteiro 2.75-18, traseiro 3.25-16.' },
  { name: 'Filtro de ar (inspeção)', intKm: 10000, intMonths: 0,
    note: 'Inspecionar; trocar se estiver entupido.' },
  { name: 'Velas de ignição', intKm: 10000, intMonths: 0,
    note: 'NGK CR8EIX. O guia cita verificar aos 10 mil km e trocar aos 15 mil km.' },
  { name: 'Fluido de freio', intKm: 15000, intMonths: 0, note: 'Troca prevista aos 15 mil km no guia.' },
  { name: 'Revisão ampla (transmissão, embreagem)', intKm: 20000, intMonths: 0, note: 'Transmissão, embreagem e corrente.' },
  { name: 'Cilindro, pistão e sincronização', intKm: 30000, intMonths: 0, note: 'Revisar internamente.' },
];

let state = load();
let tab = 'home';

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.fuel && s.maint && s.bike) return s;
  } catch (e) {}
  return { bike: { name: 'Intruder 125 (2014)', km: 0 }, fuel: [], maint: [] };
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Não foi possível salvar'); }
}

/* ---------- utilidades ---------- */
const $ = (s) => document.querySelector(s);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const today = () => new Date().toISOString().slice(0, 10);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (n, d = 0) => Number(n).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const money = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fdate = (d) => { const [y, m, dd] = d.split('-'); return `${dd}/${m}/${y}`; };
const addMonths = (d, m) => { const x = new Date(d + 'T12:00:00'); x.setMonth(x.getMonth() + m); return x; };
const daysUntil = (date) => Math.round((date - new Date()) / 864e5);
const num = (v) => parseFloat(String(v).replace(',', '.'));

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => (t.hidden = true), 2200);
}

/* ---------- cálculos ---------- */
function currentKm() {
  return Math.max(state.bike.km || 0, ...state.fuel.map((f) => f.km), ...state.maint.map((m) => m.lastKm || 0));
}

/** Consumo entre tanques cheios: km rodados / litros abastecidos desde o último tanque cheio. */
function fuelStats() {
  const list = [...state.fuel].sort((a, b) => a.km - b.km || a.date.localeCompare(b.date));
  const trips = [];
  let prevFull = null, litersAcc = 0, costAcc = 0;
  for (const f of list) {
    if (prevFull) { litersAcc += f.liters; costAcc += f.price; }
    if (f.full) {
      if (prevFull && litersAcc > 0 && f.km > prevFull.km) {
        const dist = f.km - prevFull.km;
        trips.push({ id: f.id, date: f.date, kmpl: dist / litersAcc, costKm: costAcc / dist, dist, liters: litersAcc, cost: costAcc });
      }
      prevFull = f; litersAcc = 0; costAcc = 0;
    }
  }
  const totalDist = trips.reduce((s, t) => s + t.dist, 0);
  const totalL = trips.reduce((s, t) => s + t.liters, 0);
  const totalC = trips.reduce((s, t) => s + t.cost, 0);
  return {
    trips,
    avg: totalL ? totalDist / totalL : null,
    last: trips.length ? trips[trips.length - 1].kmpl : null,
    costKm: totalDist ? totalC / totalDist : null,
    spentMonth: state.fuel.filter((f) => f.date.slice(0, 7) === today().slice(0, 7)).reduce((s, f) => s + f.price, 0),
    byId: Object.fromEntries(trips.map((t) => [t.id, t])),
  };
}

/** Situação de um item de manutenção: ok | soon | over, com restante em km e/ou dias. */
function maintStatus(m) {
  const km = currentKm();
  let remKm = null, remDays = null, ratio = 0;
  if (m.intKm) {
    remKm = (m.lastKm || 0) + m.intKm - km;
    ratio = Math.max(ratio, 1 - remKm / m.intKm);
  }
  if (m.intMonths && m.lastDate) {
    remDays = daysUntil(addMonths(m.lastDate, m.intMonths));
    ratio = Math.max(ratio, 1 - remDays / (m.intMonths * 30.4));
  }
  let level = 'ok';
  if ((remKm !== null && remKm < 0) || (remDays !== null && remDays < 0)) level = 'over';
  else if ((remKm !== null && remKm <= Math.max(300, m.intKm * 0.1)) || (remDays !== null && remDays <= 30)) level = 'soon';
  return { level, remKm, remDays, ratio: Math.min(Math.max(ratio, 0), 1) };
}
const LV = { ok: 'Em dia', soon: 'Em breve', over: 'Atrasada' };
function remText(s) {
  const p = [];
  if (s.remKm !== null) p.push(s.remKm >= 0 ? `faltam ${nf(s.remKm)} km` : `passou ${nf(-s.remKm)} km`);
  if (s.remDays !== null) p.push(s.remDays >= 0 ? `faltam ${nf(s.remDays)} dias` : `passou ${nf(-s.remDays)} dias`);
  return p.join(' · ') || 'sem intervalo definido';
}

/* ---------- telas ---------- */
function render() {
  $('#bikeName').textContent = state.bike.name;
  $('#bikeKm').textContent = `${nf(currentKm())} km`;
  document.querySelectorAll('.tabs button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('#view').innerHTML = { home: viewHome, fuel: viewFuel, maint: viewMaint }[tab]();
}

function viewHome() {
  const st = fuelStats();
  const items = state.maint.map((m) => ({ m, s: maintStatus(m) }));
  const alerts = items.filter((x) => x.s.level !== 'ok').sort((a, b) => (a.s.level === 'over' ? -1 : 1) - (b.s.level === 'over' ? -1 : 1));
  const recent = st.trips.slice(-8);
  const max = Math.max(...recent.map((t) => t.kmpl), 1);
  return `
  <section class="hero">
    <div class="card stat main"><div class="v">${st.avg ? nf(st.avg, 1) : '—'} <small>km/l médio</small></div>
      <div class="l">${st.last ? `Último tanque: ${nf(st.last, 1)} km/l` : 'Registre 2 tanques cheios para ver o consumo'}</div></div>
    <div class="card stat"><div class="v">${st.costKm ? money(st.costKm) : '—'}</div><div class="l">custo por km</div></div>
    <div class="card stat"><div class="v">${money(st.spentMonth)}</div><div class="l">combustível no mês</div></div>
  </section>
  ${recent.length > 1 ? `<section class="card"><div class="l" style="color:var(--muted);font-size:13px">Consumo nos últimos tanques (km/l)</div>
    <div class="chart">${recent.map((t) => `<div style="height:${(t.kmpl / max) * 100}%"><span>${nf(t.kmpl, 1)}</span></div>`).join('')}</div></section>` : ''}
  <h2>Atenção</h2>
  <section class="card">${alerts.length ? alerts.map(({ m, s }) => `
    <div class="item"><div class="row"><span class="t">${esc(m.name)}</span><span class="pill ${s.level}">${LV[s.level]}</span></div>
    <span class="s">${remText(s)}</span></div>`).join('')
    : `<div class="empty"><b>${state.maint.length ? 'Tudo em dia ✓' : 'Nenhuma manutenção cadastrada'}</b>${state.maint.length ? 'Nenhuma manutenção vencendo.' : 'Vá em Manutenção para começar.'}</div>`}</section>
  <button class="btn" data-act="addFuel">+ Registrar abastecimento</button>`;
}

function viewFuel() {
  const st = fuelStats();
  const list = [...state.fuel].sort((a, b) => b.km - a.km || b.date.localeCompare(a.date));
  return `
  <button class="btn" data-act="addFuel">+ Registrar abastecimento</button>
  <section class="card">${list.length ? list.map((f) => {
    const t = st.byId[f.id];
    return `<div class="item" data-act="editFuel" data-id="${f.id}" style="cursor:pointer">
      <div class="row"><span class="t">${fdate(f.date)} · ${nf(f.km)} km</span><span class="val">${money(f.price)}</span></div>
      <div class="row"><span class="s">${nf(f.liters, 2)} L · ${money(f.price / f.liters)}/L${f.full ? '' : ' · parcial'}</span>
      <span class="s">${t ? `<b style="color:var(--accent)">${nf(t.kmpl, 1)} km/l</b>` : ''}</span></div></div>`;
  }).join('') : `<div class="empty"><b>Sem abastecimentos</b>Encha o tanque e registre o primeiro.</div>`}</section>`;
}

function viewMaint() {
  const items = state.maint.map((m) => ({ m, s: maintStatus(m) }))
    .sort((a, b) => ({ over: 0, soon: 1, ok: 2 }[a.s.level] - { over: 0, soon: 1, ok: 2 }[b.s.level]) || b.s.ratio - a.s.ratio);
  return `
  <button class="btn" data-act="addMaint">+ Nova manutenção</button>
  ${state.maint.length === 0 ? `<button class="btn sec" data-act="presets">Usar lista da Intruder 125 (guia do blog)</button>` : ''}
  <section class="card">${items.length ? items.map(({ m, s }) => `
    <div class="item"><div class="row"><span class="t">${esc(m.name)}</span><span class="pill ${s.level}">${LV[s.level]}</span></div>
      <span class="s">${remText(s)}</span>
      <div class="bar ${s.level}"><i style="width:${s.ratio * 100}%"></i></div>
      <span class="s">Última: ${m.lastDate ? fdate(m.lastDate) : '—'}${m.lastKm ? ` · ${nf(m.lastKm)} km` : ''}${m.intKm ? ` · a cada ${nf(m.intKm)} km` : ''}${m.intMonths ? ` · ${m.intMonths} ${m.intMonths === 1 ? 'mês' : 'meses'}` : ''}</span>
      ${m.note ? `<span class="s" style="font-size:13px">ℹ ${esc(m.note)}</span>` : ''}
      <div class="row" style="margin-top:6px"><button class="btn sm" data-act="done" data-id="${m.id}">Feita agora</button>
      <button class="btn sm sec" data-act="editMaint" data-id="${m.id}">Editar</button></div></div>`).join('')
    : `<div class="empty"><b>Sem manutenções</b>Cadastre uma ou use a lista sugerida.</div>`}</section>`;
}

/* ---------- formulários ---------- */
const dlg = $('#dlg');
function openDlg(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); }
function closeDlg() { if (dlg.open) dlg.close(); }
dlg.addEventListener('click', (e) => { if (e.target === dlg) closeDlg(); });

function fuelForm(f) {
  const isNew = !f;
  f = f || { date: today(), km: currentKm() || '', liters: '', price: '', full: true };
  openDlg(`<form method="dialog" id="f"><h3>${isNew ? 'Novo abastecimento' : 'Editar abastecimento'}</h3>
    <label>Data<input type="date" name="date" value="${f.date}" required></label>
    <label>Km no hodômetro<input type="number" inputmode="numeric" name="km" value="${f.km}" min="0" required></label>
    <div class="two"><label>Litros<input type="number" inputmode="decimal" step="0.01" name="liters" value="${f.liters}" min="0.01" required></label>
    <label>Valor pago (R$)<input type="number" inputmode="decimal" step="0.01" name="price" value="${f.price}" min="0" required></label></div>
    <label class="chk"><input type="checkbox" name="full" ${f.full ? 'checked' : ''}> Encheu o tanque até o topo</label>
    <p class="hint">O consumo só é calculado entre tanques cheios.</p>
    <div class="actions"><button class="btn">Salvar</button><button type="button" class="btn sec" data-act="close">Cancelar</button>
    ${isNew ? '' : '<button type="button" class="btn danger" data-act="delFuel" data-id="' + f.id + '">Excluir</button>'}</div></form>`);
  $('#f').onsubmit = (e) => {
    const d = new FormData(e.target);
    const rec = { id: f.id || uid(), date: d.get('date'), km: Math.round(num(d.get('km'))), liters: num(d.get('liters')), price: num(d.get('price')), full: d.get('full') === 'on' };
    if (!(rec.km >= 0) || !(rec.liters > 0) || !(rec.price >= 0)) { e.preventDefault(); toast('Confira os valores'); return; }
    state.fuel = state.fuel.filter((x) => x.id !== rec.id).concat(rec);
    save(); render(); toast('Abastecimento salvo');
  };
}

function maintForm(m) {
  const isNew = !m;
  m = m || { name: '', intKm: '', intMonths: '', lastKm: currentKm() || '', lastDate: today() };
  openDlg(`<form method="dialog" id="f"><h3>${isNew ? 'Nova manutenção' : 'Editar manutenção'}</h3>
    <label>Nome<input type="text" name="name" value="${esc(m.name)}" placeholder="Ex.: Troca de óleo" required></label>
    <div class="two"><label>A cada (km)<input type="number" inputmode="numeric" name="intKm" value="${m.intKm || ''}" min="0" placeholder="3000"></label>
    <label>A cada (meses)<input type="number" inputmode="numeric" name="intMonths" value="${m.intMonths || ''}" min="0" placeholder="6"></label></div>
    <p class="hint">Preencha um dos dois ou ambos. O que vencer primeiro gera o alerta.</p>
    <div class="two"><label>Última vez (km)<input type="number" inputmode="numeric" name="lastKm" value="${m.lastKm || ''}" min="0"></label>
    <label>Última vez (data)<input type="date" name="lastDate" value="${m.lastDate || ''}"></label></div>
    <div class="actions"><button class="btn">Salvar</button><button type="button" class="btn sec" data-act="close">Cancelar</button>
    ${isNew ? '' : '<button type="button" class="btn danger" data-act="delMaint" data-id="' + m.id + '">Excluir</button>'}</div></form>`);
  $('#f').onsubmit = (e) => {
    const d = new FormData(e.target);
    const rec = { ...(m.id ? m : {}), id: m.id || uid(), name: d.get('name').trim(),
      intKm: Math.round(num(d.get('intKm')) || 0), intMonths: Math.round(num(d.get('intMonths')) || 0),
      lastKm: Math.round(num(d.get('lastKm')) || 0), lastDate: d.get('lastDate') || '' };
    if (!rec.name || (!rec.intKm && !rec.intMonths)) { e.preventDefault(); toast('Defina km ou meses'); return; }
    state.maint = state.maint.filter((x) => x.id !== rec.id).concat(rec);
    save(); render(); toast('Manutenção salva');
  };
}

function doneForm(m) {
  openDlg(`<form method="dialog" id="f"><h3>${esc(m.name)} — feita</h3>
    <label>Data<input type="date" name="date" value="${today()}" required></label>
    <label>Km atual<input type="number" inputmode="numeric" name="km" value="${currentKm() || ''}" min="0" required></label>
    <div class="actions"><button class="btn">Confirmar</button><button type="button" class="btn sec" data-act="close">Cancelar</button></div></form>`);
  $('#f').onsubmit = () => {
    const d = new FormData($('#f'));
    m.lastDate = d.get('date'); m.lastKm = Math.round(num(d.get('km')) || 0);
    save(); render(); toast('Registrado ✓');
  };
}

function bikeForm() {
  openDlg(`<form method="dialog" id="f"><h3>Minha moto</h3>
    <label>Nome / modelo<input type="text" name="name" value="${esc(state.bike.name)}" required></label>
    <label>Km atual<input type="number" inputmode="numeric" name="km" value="${currentKm() || ''}" min="0"></label>
    <div class="actions"><button class="btn">Salvar</button><button type="button" class="btn sec" data-act="close">Cancelar</button>
    <button type="button" class="btn sec" data-act="export">Exportar backup (JSON)</button>
    <button type="button" class="btn sec" data-act="import">Importar backup</button></div></form>`);
  $('#f').onsubmit = () => {
    const d = new FormData($('#f'));
    state.bike.name = d.get('name').trim() || 'Minha moto';
    state.bike.km = Math.round(num(d.get('km')) || 0);
    save(); render();
  };
}

/* ---------- eventos ---------- */
document.addEventListener('click', (e) => {
  const tb = e.target.closest('.tabs button');
  if (tb) { tab = tb.dataset.tab; render(); window.scrollTo(0, 0); return; }
  if (e.target.closest('#bikeBtn')) return bikeForm();
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const id = el.dataset.id;
  const act = el.dataset.act;
  if (act === 'close') closeDlg();
  else if (act === 'addFuel') fuelForm();
  else if (act === 'editFuel') fuelForm(state.fuel.find((x) => x.id === id));
  else if (act === 'delFuel') { if (confirm('Excluir este abastecimento?')) { state.fuel = state.fuel.filter((x) => x.id !== id); save(); closeDlg(); render(); } }
  else if (act === 'addMaint') maintForm();
  else if (act === 'editMaint') maintForm(state.maint.find((x) => x.id === id));
  else if (act === 'delMaint') { if (confirm('Excluir esta manutenção?')) { state.maint = state.maint.filter((x) => x.id !== id); save(); closeDlg(); render(); } }
  else if (act === 'done') doneForm(state.maint.find((x) => x.id === id));
  else if (act === 'presets') {
    state.maint = PRESETS.map((p) => ({ id: uid(), ...p, lastKm: currentKm(), lastDate: today() }));
    save(); render(); toast('Lista criada — ajuste a última vez de cada item');
  } else if (act === 'export') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    a.download = `minha-moto-${today()}.json`; a.click();
  } else if (act === 'import') {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'application/json';
    inp.onchange = async () => {
      try {
        const s = JSON.parse(await inp.files[0].text());
        if (!s.bike || !Array.isArray(s.fuel) || !Array.isArray(s.maint)) throw 0;
        state = s; save(); closeDlg(); render(); toast('Backup importado');
      } catch (_) { toast('Arquivo inválido'); }
    };
    inp.click();
  }
});

render();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
