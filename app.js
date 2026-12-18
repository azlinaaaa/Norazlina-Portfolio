document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const navigation = document.querySelector('nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
navigation.addEventListener('click', () => setMenu(false));
const filters = document.querySelectorAll('[data-filter]');
const cards = document.querySelectorAll('[data-categories]');
for (const filter of filters) {
  filter.addEventListener('click', () => {
    for (const option of filters) option.setAttribute('aria-pressed', String(option === filter));
    for (const card of cards) {
      card.hidden = filter.dataset.filter !== 'All' && !card.dataset.categories.split('|').includes(filter.dataset.filter);
    }
  });
}

const sections = Array.from(navigation.querySelectorAll('a'), link => ({
  link, target: document.querySelector(link.hash)
}));
function highlightSection() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
  let active;
  for (const {link, target} of sections) {
    if (atEnd || target.getBoundingClientRect().top <= Math.max(100, innerHeight * .28)) active = link;
  }
  // Both final sections can fit in the same viewport on wide screens.
  if (atEnd) {
    const selected = sections.find(item => item.link.hash === location.hash);
    if (selected && selected.target.getBoundingClientRect().top >= 0) active = selected.link;
  }
  for (const {link} of sections) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
for (const event of ['scroll', 'resize', 'load', 'hashchange']) {
  window.addEventListener(event, highlightSection, {passive:true});
}
highlightSection();

const viewer = document.getElementById('viewer');
const canvas = viewer.querySelector('.canvas');
const preview = canvas.querySelector('img');
const zoom = viewer.querySelector('.zoom');
function setZoom(on) {
  if (on) {
    const width = Math.max(preview.naturalWidth, canvas.clientWidth * 1.75);
    canvas.style.setProperty('--zoom-width', width + 'px');
  }
  canvas.classList.toggle('zoomed', on);
  zoom.textContent = on ? 'Fit image' : 'Zoom in';
  canvas.scrollTop = canvas.scrollLeft = 0;
}
zoom.addEventListener('click', () => setZoom(!canvas.classList.contains('zoomed')));
function ordinaryClick(event) {
  return !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;
}
function show(dialog) {
  dialog.showModal();
  document.documentElement.classList.add('modal-open');
  dialog.scrollTop = 0;
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (!document.querySelector('dialog[open]')) document.documentElement.classList.remove('modal-open');
  });
}
for (const image of document.querySelectorAll('.card img, .dialog img, .credential img')) {
  const title = image.closest('article, dialog').querySelector('h2,h3').textContent;
  let link = image.closest('a');
  if (!link) {
    link = document.createElement('a');
    link.href = image.src;
    image.replaceWith(link);
    link.append(image);
  }
  link.classList.add('enlarge');
  link.setAttribute('aria-label', 'Enlarge ' + title + ' image');
  link.addEventListener('click', event => {
    if (!ordinaryClick(event) || !viewer.showModal) return;
    event.preventDefault();
    viewer.querySelector('h2').textContent = title;
    preview.src = image.src;
    preview.alt = image.alt;
    setZoom(false);
    show(viewer);
  });
}

// Follow the displayed project order, including the selected filter.
const projects = Array.from(cards, card => {
  const link = card.querySelector('[data-case]');
  const dialog = document.getElementById('case-' + link.dataset.case);
  const pager = document.createElement('div');
  pager.className = 'pager';
  pager.innerHTML = '<button type="button" class="btn">← Previous</button><small></small><button type="button" class="btn">Next →</button>';
  dialog.append(pager);
  const project = {card, link, dialog, pager};
  link.addEventListener('click', event => {
    if (!ordinaryClick(event) || !dialog.showModal) return;
    event.preventDefault();
    openProject(project);
  });
  for (const [index, button] of Array.from(pager.querySelectorAll('button')).entries()) {
    button.addEventListener('click', () => {
      const list = projects.filter(item => !item.card.hidden);
      const offset = index === 0 ? -1 : 1;
      const next = list[(list.indexOf(project) + offset + list.length) % list.length];
      dialog.close();
      openProject(next);
    });
  }
  return project;
});
function openProject(project) {
  const list = projects.filter(item => !item.card.hidden);
  project.pager.hidden = list.length < 2;
  project.pager.querySelector('small').textContent = (list.indexOf(project) + 1) + ' of ' + list.length;
  show(project.dialog);
}
