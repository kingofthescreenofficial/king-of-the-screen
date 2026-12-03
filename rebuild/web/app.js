import { prepareImage } from './image.js';
import { captureDemo, createDemoState } from './domain.js';

const $ = (selector) => document.querySelector(selector);
const format = (value) => new Intl.NumberFormat('en-US').format(value);
const dialog = $('#capture-dialog');
const form = $('#capture-form');
let state = createDemoState();
let opener;
let draftImage = null;
let imageVersion = 0;
let imagePending = false;

function showDraftImage(image) {
  draftImage = image;
  $('#image-preview-panel').hidden = !image;
  if (image) $('#image-preview').src = image;
  else $('#image-preview').removeAttribute('src');
}

$('#image').addEventListener('change', async (event) => {
  // Ignore a slow previous decode if the user picks a different file or removes it.
  const version = ++imageVersion;
  const file = event.target.files[0];
  showDraftImage(null);
  $('#image-error').textContent = '';
  imagePending = Boolean(file);
  form.querySelector('[type="submit"]').disabled = imagePending;
  if (!file) return;
  try {
    const image = await prepareImage(file);
    if (version === imageVersion) showDraftImage(image);
  } catch (error) {
    if (version === imageVersion) {
      $('#image-error').textContent = error.message;
      $('#image').value = '';
    }
  } finally {
    if (version === imageVersion) {
      imagePending = false;
      form.querySelector('[type="submit"]').disabled = false;
    }
  }
});

$('#remove-image').addEventListener('click', () => {
  imageVersion++;
  imagePending = false;
  $('#image').value = '';
  $('#image-error').textContent = '';
  form.querySelector('[type="submit"]').disabled = false;
  showDraftImage(null);
});

function closeForm() {
  dialog.close();
  opener?.focus();
}

for (const button of document.querySelectorAll('[data-open]')) {
  button.addEventListener('click', () => {
    opener = button;
    $('#form-price').textContent = `${format(state.price)} USDC`;
    $('#form-error').textContent = '';
    dialog.showModal();
    $('#nickname').focus();
  });
}
$('.close').addEventListener('click', closeForm);
dialog.addEventListener('cancel', (event) => { event.preventDefault(); closeForm(); });

// User content is always inserted as text, never interpreted as HTML.
function renderHistory() {
  const list = $('#history-list');
  list.replaceChildren();
  for (const capture of [...state.captures].reverse()) {
    const row = document.createElement('article');
    row.className = 'history-row';
    const number = document.createElement('span');
    number.className = 'record-number';
    number.textContent = String(capture.number).padStart(2, '0');
    const content = document.createElement('div');
    const name = document.createElement('h3');
    name.textContent = capture.nickname;
    const message = document.createElement('p');
    message.textContent = capture.message;
    content.append(name, message);
    if (capture.image) {
      const thumbnail = document.createElement('img');
      thumbnail.src = capture.image;
      thumbnail.alt = `Image from ${capture.nickname}'s capture`;
      thumbnail.className = 'history-image';
      thumbnail.loading = 'lazy';
      content.append(thumbnail);
    }
    const amount = document.createElement('strong');
    amount.textContent = `${format(capture.amount)} USDC`;
    const status = document.createElement('span');
    status.className = 'record-status';
    status.textContent = capture.number === state.captures.length ? 'ON SCREEN' : 'PREVIOUS';
    row.append(number, content, amount, status);
    list.append(row);
  }
}

function render() {
  const king = state.captures.at(-1);
  $('#king-image').hidden = !king.image;
  $('#screen').classList.toggle('has-image', Boolean(king.image));
  if (king.image) {
    $('#king-image').src = king.image;
    $('#king-image').alt = `Screen image chosen by ${king.nickname}`;
  } else $('#king-image').removeAttribute('src');
  $('#king-name').textContent = king.nickname;
  $('#king-message').textContent = king.message;
  $('#king-link').hidden = !king.link;
  if (king.link) {
    $('#king-link').href = king.link;
    $('#king-link').textContent = new URL(king.link).hostname;
  } else $('#king-link').removeAttribute('href');
  $('#screen-label').textContent = state.closed ? 'FINAL KING · DEMO' : 'CURRENT KING · DEMO';
  $('.screen-number').textContent = String(king.number).padStart(2, '0');
  $('#reign-label').textContent = `Capture ${String(king.number).padStart(2, '0')} · ${format(king.amount)} USDC`;
  $('#price').textContent = state.closed ? '—' : format(state.price);
  $('#treasury').textContent = format(state.treasury);
  $('#progress').value = state.treasury;
  $('#capture-count').textContent = `${String(state.captures.length).padStart(2, '0')} CAPTURES`;
  for (const button of document.querySelectorAll('[data-open]')) button.disabled = state.closed;
  if (state.closed) $('#capture-action').textContent = 'Succession complete';
  renderHistory();
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    if (imagePending) return;
    const next = captureDemo(state, Object.fromEntries(new FormData(form)));
    // Attach the decoded local image to this record; later edits cannot change history.
    next.captures.at(-1).image = draftImage;
    state = next;
    render();
    closeForm();
    $('#announcement').textContent = `${state.captures.at(-1).nickname} is now on screen. Demo capture complete.`;
  } catch (error) {
    $('#form-error').textContent = error.message;
  }
});
