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
for (const link of document.querySelectorAll('[data-case]')) {
  link.addEventListener('click', event => {
    const dialog = document.getElementById('case-' + link.dataset.case);
    if (!dialog.showModal || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
}
