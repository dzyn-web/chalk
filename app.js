/* ===== Чёлка: калькулятор груминга, свободное время и заявка =====
   Цены салона меняются только в PRICES ниже. */

const PRICES = {
  // размеры собак: k — масштаб силуэта на кнопке
  sizes: [
    { id: 'mini',   name: 'Мини',          kg: 'до 5 кг',   ex: 'йорк, шпиц, чихуахуа',       k: .5 },
    { id: 'small',  name: 'Маленькая',     kg: '5–10 кг',   ex: 'ши-тцу, бишон, мальтипу',    k: .62 },
    { id: 'medium', name: 'Средняя',       kg: '10–25 кг',  ex: 'кокер, корги, пудель',       k: .76 },
    { id: 'large',  name: 'Крупная',       kg: '25–40 кг',  ex: 'хаски, лабрадор, ретривер',  k: .88 },
    { id: 'giant',  name: 'Очень крупная', kg: 'от 40 кг',  ex: 'самоед, маламут, ньюф',      k: 1 },
  ],
  // услуги: цена [мини, маленькая, средняя, крупная, очень крупная, кошка] и минуты так же
  services: [
    { id: 'complex', name: 'Комплекс',        desc: 'Мытьё, сушка, стрижка по породе или по фото, когти, уши, гигиена.',
      price: [2500, 3200, 4200, 5500, 7000, 3500], min: [90, 110, 130, 180, 240, 90] },
    { id: 'express', name: 'Экспресс-линька', desc: 'Мытьё, сушка и вычёс подшёрстка без стрижки. Шерсти дома в разы меньше.',
      price: [1900, 2400, 3200, 4300, 5600, 2900], min: [60, 80, 100, 130, 170, 70] },
    { id: 'wash',    name: 'Мытьё и сушка',   desc: 'Косметика под тип шерсти, сушка компрессором, расчёсывание.',
      price: [1300, 1700, 2300, 3000, 3800, 2400], min: [45, 60, 80, 110, 140, 60] },
    { id: 'hygiene', name: 'Гигиена',         desc: 'Когти, уши, глаза, лапы и зона под хвостом. Без мытья.',
      price: [900, 1100, 1300, 1600, 1900, 1200], min: [30, 30, 40, 45, 60, 30] },
  ],
  // шерсть: множитель цены (k) и времени (t)
  coats: [
    { id: 'short',  txt: 'короткая шерсть', name: 'Короткая',          ex: 'мопс, джек-рассел',  k: .85, t: .8,  cat: true },
    { id: 'long',   txt: 'длинная шерсть', name: 'Длинная',           ex: 'йорк, ши-тцу, мейн-кун', k: 1, t: 1, cat: true },
    { id: 'double', txt: 'шерсть с подшёрстком', name: 'С подшёрстком',     ex: 'шпиц, хаски, корги', k: 1.2, t: 1.2 },
    { id: 'wire',   txt: 'жёсткая шерсть, тримминг', name: 'Жёсткая, тримминг', ex: 'шнауцер, терьеры',   k: 1.35, t: 1.4 },
  ],
  // доплаты: [от, до] и минуты
  extras: [
    { id: 'mats',    name: 'Колтуны',                   note: 'зависит от того, сколько их', price: [500, 1500], min: 30 },
    { id: 'anxious', name: 'Боится или кусается',       note: 'работаем вдвоём, без спешки', price: [500, 500], min: 20 },
    { id: 'spa',     name: 'СПА: маска и масло',        note: 'для сухой шерсти и кожи',     price: [600, 600], min: 15 },
    { id: 'teeth',   name: 'Чистка зубов',              note: 'щётка и гель, без наркоза',   price: [400, 400], min: 10 },
    { id: 'wax',     name: 'Воск для лап',              note: 'от реагентов зимой',          price: [300, 300], min: 5 },
    { id: 'bow',     name: 'Бант или стразы',           note: 'на память',                   price: [200, 200], min: 5 },
  ],
  spread: 1.15,   // верх вилки: мастер называет точную цену после осмотра
  open: 10, close: 20, // часы работы
};

// Что входит: в каких услугах пункт есть
const INCLUDED = {
  'Мытьё': [
    [['complex', 'express', 'wash'], 'Мытьё профессиональной косметикой под тип шерсти'],
    [['complex', 'express', 'wash'], 'Сушка компрессором и расчёсывание'],
    [['complex', 'express', 'wash', 'hygiene'], 'Чистим уши'],
  ],
  'Шерсть': [
    [['complex', 'express'], 'Вычёс подшёрстка и мёртвой шерсти'],
    [['complex'], 'Стрижка по стандарту породы или по вашему фото'],
    [['complex', 'hygiene'], 'Аккуратные лапы и мордочка'],
  ],
  'Гигиена': [
    [['complex', 'express', 'hygiene'], 'Когти: стрижём и опиливаем'],
    [['complex', 'express', 'hygiene'], 'Шерсть между подушечками лап'],
    [['complex', 'hygiene'], 'Гигиеническая зона под хвостом'],
    [['complex', 'hygiene'], 'Глаза: убираем дорожки'],
  ],
};

const state = { pet: 'dog', size: 'small', coat: 'long', service: 'complex', extras: { mats: true }, day: null, start: null };

/* ---------- помощники ---------- */
const $ = (s, el = document) => el.querySelector(s);
const rub = n => Math.round(n).toLocaleString('ru-RU') + ' ₽';
const r100 = n => Math.round(n / 100) * 100;
const byId = (list, id) => list.find(x => x.id === id);
const hm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
const dur = m => { const h = Math.floor(m / 60), r = m % 60; return (h ? `${h} ч` : '') + (h && r ? ' ' : '') + (r ? `${r} мин` : ''); };

// силуэт собаки (смотрит вправо): один и тот же, меняется только масштаб
const DOG = '<path d="M6 21c3 1 5 3 7 4 2-4 7-6 14-6h15c2-5 4-8 8-9l2-4 2 4c4 1 6 4 6 7l-5 2c-2 2-3 4-4 5v13h-4l-1-8H29l-2 8h-4l-1-8c-4 0-7-2-9-4-3 0-6-3-7-8z"/>';
const sil = (shape, k) => `<svg viewBox="0 0 64 48" aria-hidden="true" style="--k:${k}">${shape}</svg>`;

/* ---------- отрисовка выбора ---------- */
const pick = (name, id, checked, inner, cls = 'cc-type') =>
  `<label class="${cls}"><input type="radio" name="${name}" value="${id}"${checked ? ' checked' : ''}><span>${inner}</span></label>`;

function renderSizes() {
  $('#sizes').innerHTML = PRICES.sizes.map(s =>
    pick('size', s.id, s.id === state.size, `${sil(DOG, s.k)}<b>${s.name}</b><em>${s.kg}</em><small>${s.ex}</small>`, 'gr-size')).join('');
}
function renderCoats() {
  const list = PRICES.coats.filter(c => state.pet === 'dog' || c.cat);
  if (!list.some(c => c.id === state.coat)) state.coat = 'long';
  $('#coats').innerHTML = list.map(c => pick('coat', c.id, c.id === state.coat, `<b>${c.name}</b><small>${c.ex}</small>`, 'gr-chip')).join('');
}
function renderServices() {
  const i = sizeIndex();
  $('#services').innerHTML = PRICES.services.map(s =>
    pick('service', s.id, s.id === state.service, `<b>${s.name}</b><em>от ${rub(r100(s.price[i] * coat().k))}</em><small>${s.desc}</small>`)).join('');
}
$('#extras').innerHTML = PRICES.extras.map(x => `
  <label class="gr-extra"><input type="checkbox" value="${x.id}">
    <span class="cc-extra-name">${x.name}<small>${x.price[0] === x.price[1] ? '+' + rub(x.price[0]) : `+${x.price[0]}–${rub(x.price[1])}`}, ${x.note}</small></span></label>`).join('');

$('#pets').addEventListener('change', e => { state.pet = e.target.value; update(true); });
$('#sizes').addEventListener('change', e => { state.size = e.target.value; update(); });
$('#coats').addEventListener('change', e => { state.coat = e.target.value; update(); });
$('#services').addEventListener('change', e => { state.service = e.target.value; update(); });
$('#extras').addEventListener('change', e => { state.extras[e.target.value] = e.target.checked; update(); });

/* ---------- расчёт ---------- */
const sizeIndex = () => state.pet === 'cat' ? 5 : PRICES.sizes.findIndex(s => s.id === state.size);
const coat = () => byId(PRICES.coats, state.coat);

function totals() {
  const i = sizeIndex(), sv = byId(PRICES.services, state.service), c = coat();
  const who = state.pet === 'cat' ? 'Кошка' : `Собака, ${byId(PRICES.sizes, state.size).name.toLowerCase()}`;
  const base = r100(sv.price[i] * c.k);
  const lines = [[`${sv.name}: ${who.toLowerCase()}, ${c.txt}`, base]];
  let lo = base, hi = base, min = sv.min[i] * c.t;
  PRICES.extras.forEach(x => {
    if (!state.extras[x.id]) return;
    lines.push([x.name, x.price[0] === x.price[1] ? x.price[0] : `${x.price[0]}–${x.price[1].toLocaleString('ru-RU')}`]);
    lo += x.price[0]; hi += x.price[1]; min += x.min;
  });
  hi = Math.max(hi, r100(lo * PRICES.spread));
  min = Math.ceil(min / 30) * 30; // записываем слотами по полчаса
  return { lines, lo, hi, min, who };
}

function summary() {
  const t = totals(), sv = byId(PRICES.services, state.service);
  const parts = [t.who, coat().txt, sv.name.toLowerCase()];
  PRICES.extras.forEach(x => { if (state.extras[x.id]) parts.push(/^[А-ЯЁ][а-яё]/.test(x.name) ? x.name[0].toLowerCase() + x.name.slice(1) : x.name); });
  return { text: parts.join(', '), price: `${rub(t.lo).replace(' ₽', '')} – ${rub(t.hi)}`, time: dur(t.min) };
}

function renderChecklist() {
  const sv = byId(PRICES.services, state.service);
  $('#incTitle').textContent = `Что входит: ${sv.name.toLowerCase()}`;
  $('#incCols').innerHTML = Object.entries(INCLUDED).map(([zone, items]) => `
    <div class="inc-col"><h4>${zone}</h4><ul>${items.map(([ids, txt]) => {
      const on = ids.includes(state.service);
      const where = on ? '' : `<em>есть в ${ids.includes('complex') ? 'комплексе' : 'другой услуге'}</em>`;
      return `<li class="${on ? 'on' : 'off'}">${txt}${where}</li>`;
    }).join('')}</ul></div>`).join('');
  $('#incHint').textContent = state.service === 'complex'
    ? (state.coat === 'wire' ? 'Для жёсткой шерсти вместо стрижки делаем тримминг: выщипываем отмершую шерсть, так она остаётся жёсткой и не линяет.' : 'Комплекс — самый полный уход. Если нужна только часть, выберите услугу проще.')
    : 'Серым отмечено то, что есть в комплексе.';
}

/* ---------- свободное время ----------
   В демо занятость выдуманная, но всегда одинаковая для одной даты.
   Когда подключим запись: брать занятые интервалы с сервера или из DIKIDI/YCLIENTS. */
const DAYS = 7;
const days = [...Array(DAYS)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i + 1); return d; });
const dayKey = d => d.toISOString().slice(0, 10);
function busy(d) {
  let s = d.getDate() * 31 + d.getMonth() * 7; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const out = [], n = d.getDay() === 6 || d.getDay() === 0 ? 3 : 2; // в выходные занято больше
  for (let i = 0; i < n; i++) {
    const from = PRICES.open * 60 + Math.floor(rnd() * 16) * 30, len = (3 + Math.floor(rnd() * 4)) * 30;
    out.push([from, Math.min(from + len, PRICES.close * 60)]);
  }
  return out;
}
const fits = (d, start, len) => start + len <= PRICES.close * 60 && !busy(d).some(([a, b]) => start < b && start + len > a);

function renderDays() {
  if (!state.day) state.day = dayKey(days[0]);
  $('#days').innerHTML = days.map(d => {
    const k = dayKey(d), wd = d.toLocaleDateString('ru-RU', { weekday: 'short' }), num = d.getDate();
    return `<button type="button" data-day="${k}" class="${k === state.day ? 'on' : ''}"><small>${wd}</small><b>${num}</b></button>`;
  }).join('');
}
function renderSlots() {
  const d = days.find(x => dayKey(x) === state.day), len = totals().min;
  const out = [];
  for (let m = PRICES.open * 60; m < PRICES.close * 60; m += 30) {
    const ok = fits(d, m, len);
    out.push(`<button type="button" data-start="${m}"${ok ? '' : ' disabled'} class="${state.start === m ? 'on' : ''}">${hm(m)}</button>`);
  }
  $('#slots').innerHTML = out.join('');
  const free = $('#slots').querySelectorAll('button:not(:disabled)').length;
  $('#slotsNote').textContent = free
    ? `Показано, когда можно начать, чтобы мастер успел за ${dur(len)}.`
    : 'В этот день на такую услугу времени не осталось, выберите другой.';
}
$('#days').addEventListener('click', e => {
  const b = e.target.closest('[data-day]'); if (!b) return;
  state.day = b.dataset.day; state.start = null; update();
});
$('#slots').addEventListener('click', e => {
  const b = e.target.closest('[data-start]'); if (!b || b.disabled) return;
  state.start = +b.dataset.start; update();
});
function slotText() {
  if (state.start == null) return '';
  const d = days.find(x => dayKey(x) === state.day);
  const date = d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  return `${date}, ${hm(state.start)}–${hm(state.start + totals().min)}`;
}

/* ---------- обновление экрана ---------- */
function update(petChanged) {
  if (petChanged) { renderCoats(); }
  $('#sizeBlock').hidden = state.pet === 'cat';
  document.querySelectorAll('#extras input').forEach(i => i.checked = !!state.extras[i.value]);
  document.querySelectorAll('#extras .gr-extra').forEach(l => l.classList.toggle('on', l.querySelector('input').checked));
  renderServices();
  const t = totals();
  // если выбранное время больше не помещается — сбрасываем
  if (state.start != null && !fits(days.find(x => dayKey(x) === state.day), state.start, t.min)) state.start = null;
  renderDays(); renderSlots();
  $('#totalLines').innerHTML = t.lines.map(([n, p]) => `<li><span>${n}</span><b>${typeof p === 'number' ? rub(p) : p + ' ₽'}</b></li>`).join('');
  $('#totalSum').innerHTML = `${rub(t.lo).replace(' ₽', '')}<i> – </i>${rub(t.hi)}`;
  $('#crew').textContent = `Займёт около ${dur(t.min)}`;
  const st = slotText();
  $('#slotPicked').innerHTML = st ? `Время: <b>${st}</b>` : 'Время не выбрано — выберите ниже или договоримся по телефону.';
  $('#sendCalc').textContent = st ? `Записаться на ${hm(state.start)}` : 'Записаться';
  renderChecklist();
}

// нижняя панель на телефоне появляется, когда первый экран пролистан
const bar = $('.mobile-bar');
new IntersectionObserver(([e]) => bar.classList.toggle('show', !e.isIntersecting), { threshold: .25 }).observe($('.hero'));
renderSizes(); renderCoats(); update();

/* ---------- заявка ---------- */
const form = $('#leadForm'), card = $('#calcCard');
let attachCalc = false;

$('#sendCalc').addEventListener('click', () => {
  const s = summary();
  attachCalc = true;
  $('#calcCardText').textContent = `${s.text}, ${s.price}`;
  if (slotText()) form.date.value = slotText();
  card.hidden = false;
});
$('#calcCardRemove').addEventListener('click', () => { attachCalc = false; card.hidden = true; });

const phone = form.phone;
function formatPhone(v) {
  let d = v.replace(/\D/g, '');
  if (!d) return '';
  if (d[0] === '8') d = '7' + d.slice(1);
  if (d[0] !== '7') d = '7' + d;
  d = d.slice(0, 11);
  let out = '+7';
  if (d.length > 1) out += ' ' + d.slice(1, 4);
  if (d.length > 4) out += ' ' + d.slice(4, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  if (d.length > 9) out += '-' + d.slice(9, 11);
  return out;
}
phone.addEventListener('input', () => {
  phone.value = formatPhone(phone.value);
  if (phone.getAttribute('aria-invalid')) { phone.removeAttribute('aria-invalid'); $('#phoneErr').textContent = ''; }
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (phone.value.replace(/\D/g, '').length !== 11) {
    phone.setAttribute('aria-invalid', 'true');
    $('#phoneErr').textContent = 'Введите номер полностью: +7 и ещё 10 цифр.';
    phone.focus();
    return;
  }
  const lead = {
    name: form.name.value.trim(),
    phone: phone.value,
    pet: form.pet.value.trim(),
    date: form.date.value.trim(),
    calc: attachCalc ? summary() : null,
  };
  // Когда подключим бота: задать window.LEAD_URL — заявка уйдёт на сервер и в Telegram.
  if (window.LEAD_URL) {
    try { await fetch(window.LEAD_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(lead) }); }
    catch { /* окно показываем в любом случае */ }
  }
  showDone(lead);
});

const done = $('#done');
let lastFocus = null;
function showDone(lead) {
  let msg = 'Новая запись на груминг\n';
  if (lead.name) msg += `Имя: ${lead.name}\n`;
  msg += `Телефон: ${lead.phone}\n`;
  if (lead.pet) msg += `Питомец: ${lead.pet}\n`;
  if (lead.date) msg += `Время: ${lead.date}\n`;
  if (lead.calc) msg += `\nРасчёт с сайта:\n${lead.calc.text}\nЦена: ${lead.calc.price}\nЗаймёт: около ${lead.calc.time}`;
  $('#tgMsg').textContent = msg.trim();
  lastFocus = document.activeElement;
  done.hidden = false;
  $('#doneClose').focus();
}
function closeDone() {
  done.hidden = true;
  form.reset(); attachCalc = false; card.hidden = true;
  if (lastFocus) lastFocus.focus();
}
$('#doneClose').addEventListener('click', closeDone);
done.addEventListener('click', e => { if (e.target === done) closeDone(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !done.hidden) closeDone(); });
