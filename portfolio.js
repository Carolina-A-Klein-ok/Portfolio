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

// El expositor y el índice comparten las mismas fichas. Cada recorrido conserva su filtro.
const filters = all('.filters button');
const works = all('.work');
const panels = all('.panel');
const hero = $('.hero');
const studio = $('#studio');
const light = $('#light');
const conEfectos = () => document.documentElement.dataset.efectos === 'si';
const visible = () => works.filter(work => !work.hidden);
const titleOf = work => work.querySelector('.projectname').textContent;
const loop = (i, size) => (i % size + size) % size;
const num = n => String(n).padStart(2, '0');
let active = 0;
let group, selected, pictures, picture;

filters.forEach(button => button.onclick = () => {
  filters.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
  works.forEach(work => work.hidden = button !== filters[0] && work.dataset.cat !== button.textContent);
  const total = visible().length;
  $('#count').textContent = total === 1 ? '1 proyecto' : total + ' proyectos';
});

function selectPanel(index) {
  active = loop(index, panels.length);
  panels.forEach((button, i) => {
    button.setAttribute('aria-current', String(i === active));
    button.tabIndex = i === active ? 0 : -1;
  });
  $('.current span').textContent = titleOf(works[active]);
}
panels.forEach((button, i) => {
  button.onpointerenter = event => {
    if (event.pointerType === 'mouse') selectPanel(i);
  };
  button.onclick = event => {
    // En pantallas táctiles el primer toque muestra el nombre y el segundo abre la obra.
    if (i !== active && event.pointerType === 'touch') return selectPanel(i);
    selectPanel(i);
    openWork(works[i], works);
  };
});
$('.current').onclick = () => openWork(works[active], works);
works.forEach(work => work.onclick = () => openWork(work, visible()));

// El retrato se mueve apenas con el cursor. Sin movimiento en táctil o con movimiento reducido.
const cover = $('.cover');
cover.onpointermove = event => {
  if (event.pointerType !== 'mouse' || !conEfectos()) return;
  const rect = cover.getBoundingClientRect();
  cover.style.setProperty('--x', ((event.clientX - rect.left) / rect.width - .5).toFixed(3));
  cover.style.setProperty('--y', ((event.clientY - rect.top) / rect.height - .5).toFixed(3));
};
cover.onpointerleave = () => {
  cover.style.removeProperty('--x');
  cover.style.removeProperty('--y');
};

function reveal(element) {
  if (conEfectos()) element.animate(
    [{opacity:0, translate:'0 7px'}, {opacity:1, translate:'0 0'}],
    {duration:290, easing:'ease-out'}
  );
}

function setPicture(index) {
  picture = loop(index, pictures.length);
  const photo = pictures[picture];
  for (const img of [$('.artwork img'), $('.light-image img')]) {
    img.src = photo.getAttribute('src');
    img.alt = photo.alt;
  }
  $('.artwork').setAttribute('aria-label', 'Ampliar imagen, ' + photo.alt);
  all('.pictures button').forEach((b, i) => b.setAttribute('aria-pressed', String(i === picture)));
  $('.light-controls').hidden = pictures.length === 1;
  $('.light-controls span').textContent = num(picture + 1) + ' / ' + num(pictures.length);
  reveal(light.open ? $('.light-image img') : $('.artwork img'));
}
function openWork(work, selection) {
  selected = work;
  group = selection;
  const index = group.indexOf(work);
  const content = work.nextElementSibling.content.cloneNode(true);
  const title = titleOf(work);
  const firstWords = {0:2, 1:1, 3:2, 8:1}[work.dataset.id];
  const words = title.split(' ');
  const emphasis = document.createElement(firstWords ? 'i' : 'span');
  emphasis.textContent = firstWords ? words.slice(firstWords).join(' ') : '.';
  $('#detail').replaceChildren(firstWords ? words.slice(0, firstWords).join(' ') + ' ' : title, emphasis);
  $('#cat').textContent = work.querySelector('.kind').textContent;
  $('.description').replaceChildren(...content.querySelectorAll('p'));
  pictures = Array.from(content.querySelectorAll('img'));
  const choices = $('.pictures');
  choices.hidden = pictures.length < 2;
  choices.replaceChildren(...pictures.map((photo, i) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label', 'Ver imagen ' + (i + 1) + ', ' + photo.alt);
    const thumb = photo.cloneNode();
    thumb.alt = '';
    button.append(thumb);
    button.onclick = () => setPicture(i);
    return button;
  }));
  const coverFile = work.querySelector('img').getAttribute('src');
  setPicture(Math.max(0, pictures.findIndex(p => p.getAttribute('src') === coverFile)));
  $('#page').textContent = num(index + 1);
  $('#total').textContent = num(group.length);
  $('.meter').style.setProperty('--read', (index + 1) / group.length * 100 + '%');
  $('#prevWork').disabled = $('#nextWork').disabled = group.length < 2;
  if (!studio.open) studio.showModal();
  $('.spread').scrollTop = $('.story').scrollTop = 0;
  reveal($('.story'));
}
function changeProject(step) {
  if (group.length > 1) openWork(group[loop(group.indexOf(selected) + step, group.length)], group);
}
$('#prevWork').onclick = () => changeProject(-1);
$('#nextWork').onclick = () => changeProject(1);
$('#close').onclick = () => studio.close();
$('.artwork').onclick = () => {
  light.showModal();
  reveal($('.light-image img'));
};
$('#closeLight').onclick = $('.light-image').onclick = () => light.close();
all('.light-controls button').forEach((button, i) => button.onclick = () => setPicture(picture + (i ? 1 : -1)));
studio.onclick = event => {
  if (event.target !== studio) return;
  const r = studio.getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) studio.close();
};

function swipe(target, move) {
  let start;
  target.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  target.addEventListener('touchcancel', () => start = null, {passive:true});
  target.addEventListener('touchend', event => {
    if (!start || window.visualViewport?.scale > 1.05) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.35) move(dx < 0 ? 1 : -1);
  }, {passive:true});
}
swipe($('.author-foot'), step => selectPanel(active + step));
swipe($('.media'), step => pictures.length > 1 ? setPicture(picture + step) : changeProject(step));
swipe($('.light-image'), step => setPicture(picture + step));
document.addEventListener('keydown', event => {
  if (event.altKey || event.metaKey || event.ctrlKey || nav.classList.contains('visible')) return;
  if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
  const step = event.key === 'ArrowLeft' ? -1 : 1;
  const endKey = event.key === 'Home' || event.key === 'End';
  if (endKey && !event.target.closest('.items')) return;
  if (light.open || (studio.open && event.target.closest('.media') && pictures.length > 1)) {
    setPicture(picture + step);
    if (event.target.closest('.pictures')) all('.pictures button')[picture].focus({preventScroll:true});
  } else if (studio.open) {
    changeProject(step);
  } else if ((event.target === document.body || hero.contains(event.target)) && hero.getBoundingClientRect().bottom > 80) {
    const focused = panels.indexOf(event.target.closest('.panel'));
    const start = focused < 0 ? active : focused;
    selectPanel(endKey ? (event.key === 'Home' ? 0 : panels.length - 1) : start + step);
    if (focused >= 0) panels[active].focus({preventScroll:true});
  } else return;
  event.preventDefault();
});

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

// Sugerir el servicio de la obra sin pisar la elección ni el texto del visitante.
const service = quote.elements.servicio;
let chosenByVisitor = Boolean(service.value);
service.addEventListener('change', () => chosenByVisitor = Boolean(service.value));
quote.addEventListener('reset', () => chosenByVisitor = false);
$('.brief').onclick = () => {
  if (quote.hidden) {
    receipt.hidden = true;
    quote.hidden = false;
  }
  if (!chosenByVisitor && !submit.disabled) {
    const option = Array.from(service.options).find(o => o.dataset.servicio === selected.dataset.servicio);
    if (option) service.value = option.value;
  }
  studio.close();
};
