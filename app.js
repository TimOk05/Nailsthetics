const header = document.querySelector('.header');
const menuToggle = header.querySelector('.menu-toggle');
const navigation = header.querySelector('nav');
const mobile = matchMedia('(max-width: 720px)');

function setMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

header.classList.add('js-nav');
menuToggle.hidden = false;
menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', (event) => {
  if (!header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuToggle.focus();
  }
});
mobile.addEventListener('change', () => setMenu(false));

const gallery = document.querySelector('.gallery-dialog');
const galleryPhoto = gallery.querySelector('img');
const galleryCaption = gallery.querySelector('h2');
const galleryClose = gallery.querySelector('button');

for (const link of document.querySelectorAll('[data-gallery]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || !gallery.showModal) return;
    event.preventDefault();
    galleryPhoto.src = link.href;
    galleryPhoto.alt = link.querySelector('img').alt;
    galleryCaption.textContent = link.closest('figure').querySelector('figcaption').textContent;
    gallery.showModal();
  });
}
galleryClose.addEventListener('click', () => gallery.close());
gallery.addEventListener('click', (event) => {
  if (event.target === gallery) gallery.close();
});

const form = document.querySelector('#draft-form');
const draft = form.querySelector('.draft-result');
const preview = form.querySelector('textarea');
const status = form.querySelector('[role="status"]');
const copy = form.querySelector('#draft-copy');
form.hidden = false;

function clearPreview() {
  draft.hidden = true;
  preview.value = '';
  status.textContent = '';
}

for (const link of document.querySelectorAll('[data-service]')) {
  link.addEventListener('click', () => {
    form.elements.service.value = link.dataset.service;
    clearPreview();
  });
}

form.addEventListener('input', clearPreview);
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const details = new FormData(form);
  const reference = details.get('reference').trim();
  const lines = [
    'Hi Sarahjane! I’m looking to book an appointment.',
    `Treatment — ${details.get('service')}`,
    `What I have on now — ${details.get('product')}`,
    `Preferred length — ${details.get('length')}`,
  ];
  if (reference) lines.push(`Design idea — ${reference}`);
  preview.value = lines.join('\n');
  draft.hidden = false;
  preview.focus();
  status.textContent = 'Note ready to copy. Nothing has been sent.';
});

copy.addEventListener('click', async () => {
  const note = preview.value;
  try {
    await navigator.clipboard.writeText(note);
    if (preview.value === note) status.textContent = 'Note copied. Nothing has been sent.';
  } catch {
    if (preview.value !== note) return;
    preview.focus();
    preview.select();
    status.textContent = 'Select and copy the note from the text box. Nothing has been sent.';
  }
});
