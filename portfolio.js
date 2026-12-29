'use strict';

const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const menu = $('#toggle');
const nav = $('#menu');
function toggleMenu(open) {
  nav.classList.toggle('visible', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => {
  const opening = !nav.classList.contains('visible');
  toggleMenu(opening);
  if (opening) nav.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('visible')) {
    toggleMenu(false);
    menu.focus();
  }
});
window.matchMedia('(max-width:760px)').addEventListener('change', () => toggleMenu(false));

// El orden del índice define el carrusel. Los filtros solo afectan la navegación del índice.
const filters = all('.filters button');
const works = all('.work');
const modal = $('dialog');
const next = $('#next');
const titleOf = work => work.querySelector('.projectname').textContent;
const visible = () => works.filter(work => !work.hidden);
let group, selected;
filters.forEach(button => button.onclick = () => {
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  works.forEach(work => work.hidden = button !== filters[0] && work.dataset.cat !== button.textContent);
  const total = visible().length;
  $('#count').textContent = total === 1 ? '1 proyecto' : total + ' proyectos';
});
function openWork(work, selection) {
  selected = work;
  group = selection;
  $('#content .micro').textContent = work.querySelector('.kind').textContent;
  $('#detail').textContent = titleOf(work);
  $('#description').replaceChildren(work.nextElementSibling.content.cloneNode(true));
  next.hidden = group.length < 2;
  if (!modal.open) modal.showModal();
  $('#close').focus({preventScroll:true});
  modal.scrollTop = 0;
}
works.forEach(work => work.onclick = () => openWork(work, visible()));
next.onclick = () => openWork(group[(group.indexOf(selected) + 1) % group.length], group);
$('#close').onclick = () => modal.close();
modal.onclick = event => {
  if (event.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
};

const hero = $('.hero');
const frames = all('.frame');
const sequence = $('.sequence');
const num = value => String(value).padStart(2, '0');
const wrap = i => (i + works.length) % works.length;
let active = 0;
function slide(direction) {
  active = wrap(active + direction);
  frames.forEach(button => {
    const step = Number(button.dataset.k);
    const work = works[wrap(active + step)];
    const photo = work.querySelector('img').cloneNode();
    photo.loading = 'eager';
    if (!step) photo.fetchPriority = 'high';
    button.replaceChildren(photo);
    button.setAttribute('aria-label', (step ? 'Mostrar ' : 'Abrir ') + titleOf(work));
  });
  $('.caption-title span').textContent = titleOf(works[active]);
  $('.position').textContent = num(active + 1) + ' / ' + num(works.length);
}
function openCurrent() {
  openWork(works[active], works);
}
$('.caption-title').onclick = openCurrent;
frames.forEach(button => {
  const step = Number(button.dataset.k);
  button.onclick = step ? () => slide(step) : openCurrent;
});
all('[data-step]').forEach(button => button.onclick = () => slide(Number(button.dataset.step)));
document.addEventListener('keydown', event => {
  if (modal.open || event.altKey || event.metaKey || event.ctrlKey || nav.classList.contains('visible')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  if (event.target !== document.body && !hero.contains(event.target)) return;
  if (hero.getBoundingClientRect().bottom < 80) return;
  event.preventDefault();
  slide(event.key === 'ArrowLeft' ? -1 : 1);
});
let start;
sequence.addEventListener('touchstart', event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
sequence.addEventListener('touchcancel', () => start = null, {passive:true});
sequence.addEventListener('touchend', event => {
  if (!start) return;
  const dx = event.changedTouches[0].clientX - start.clientX;
  const dy = event.changedTouches[0].clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) slide(dx < 0 ? 1 : -1);
}, {passive:true});

const copy = document.querySelector('#copy');
let reset;
copy.onclick = async () => {
  const address = document.querySelector('.contact a').textContent.trim();
  try {
    await navigator.clipboard.writeText(address);
    copy.textContent = '¡Copiado!';
  } catch {
    window.prompt('Copiá mi correo', address);
  }
  clearTimeout(reset);
  reset = setTimeout(() => copy.textContent = 'Copiar correo', 2200);
};
const quote = document.querySelector('#quote');
const receipt = document.querySelector('.receipt');
const problem = document.querySelector('#ticket-error');
const submit = quote.querySelector('[type=submit]');
const label = submit.querySelector('span');
const fail = 'No pude confirmar el envío. Conservé tus datos en el formulario. Podés reintentar o escribirme por correo.';
quote.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  problem.hidden = true;
  const fields = Object.fromEntries(new FormData(quote));
  if (fields.nombre.trim().length < 2 || fields.proyecto.trim().length < 10) {
    problem.textContent = 'Revisá tu nombre y escribí al menos 10 caracteres sobre el proyecto.';
    problem.hidden = false;
    return;
  }
  submit.disabled = true;
  label.textContent = 'Enviando…';
  try {
    const response = await fetch(quote.action, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify(fields), signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) {
      problem.textContent = response.status === 429 ? 'Esperá un minuto antes de volver a enviar el ticket.' :
        response.status === 400 ? 'Revisá tu nombre, correo, servicio y descripción.' : fail;
      problem.hidden = false;
      return;
    }
    const result = await response.json();
    if (!/^CK-[A-F0-9]{10}$/.test(result.ticket)) throw new Error('Respuesta incompleta');
    document.querySelector('#ticket-id').textContent = result.ticket;
    quote.reset();
    quote.hidden = true;
    receipt.hidden = false;
    receipt.focus();
  } catch {
    problem.textContent = fail;
    problem.hidden = false;
  } finally {
    submit.disabled = false;
    label.textContent = 'Enviar ticket';
  }
});
receipt.querySelector('button').onclick = () => {
  receipt.hidden = true;
  quote.hidden = false;
  quote.elements.nombre.focus();
};
