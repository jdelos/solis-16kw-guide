const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const menu = $('.menu');
menu.addEventListener('click', () => {
  const open = $('#nav').classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
});
$$('#nav a').forEach(link => link.addEventListener('click', () => {
  $('#nav').classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
}));

const diagram = $('#system-diagram');
const modeNote = $('#mode-note');
$$('.mode-switch button').forEach(button => button.addEventListener('click', () => {
  $$('.mode-switch button').forEach(item => item.classList.remove('active'));
  button.classList.add('active');
  const offGrid = button.dataset.mode === 'backup';
  diagram.classList.toggle('offgrid', offGrid);
  modeNote.textContent = offGrid
    ? 'Utility and grid-side EV charger are unavailable; BACKUP port supplies only isolated critical loads from PV and battery.'
    : 'Utility, PV, and battery can serve grid-side loads through the bidirectional GRID port.';
}));

const l1 = $('#l1');
const l2 = $('#l2');
const formatPower = watts => watts < 1000 ? `${watts} W` : `${(watts / 1000).toFixed(1)} kW`;
function updateSimulator() {
  const values = [Number(l1.value), Number(l2.value)];
  values.forEach((value, index) => {
    $(`#l${index + 1}-out`).textContent = formatPower(value);
    const bar = $(`#l${index + 1}-bar`);
    bar.style.width = `${value / 100}%`;
    bar.classList.toggle('over', value > 8000);
  });
  $('#total-out').textContent = formatPower(values[0] + values[1]);
  const overloaded = values.some(value => value > 8000);
  const status = $('#status-pill');
  status.textContent = overloaded ? 'Phase limit exceeded' : 'Within phase limits';
  status.className = overloaded ? 'status-bad' : 'status-ok';
}
[l1, l2].forEach(input => input.addEventListener('input', updateSimulator));
$$('.preset-grid button').forEach(button => button.addEventListener('click', () => {
  l1.value = button.dataset.l1;
  l2.value = button.dataset.l2;
  updateSimulator();
}));
updateSimulator();

const lightToggle = $('#light-toggle');
lightToggle.addEventListener('click', () => {
  const on = lightToggle.getAttribute('aria-pressed') !== 'true';
  lightToggle.setAttribute('aria-pressed', String(on));
  lightToggle.classList.toggle('on', on);
  $('b', lightToggle).textContent = on ? 'ON' : 'OFF';
  $('.tv-v').textContent = on ? 'CHANGES' : 'V?';
  $('#fault-caption').textContent = on
    ? 'Adding the light changes series impedance and therefore both load voltages. This behavior is dangerous evidence to investigate—not a valid operating method.'
    : 'With neutral reference lost, load impedances—not a stable neutral—can determine each device voltage. Switching another load changes divider ratio.';
});

const checks = $$('#check-items input');
function updateChecklist() {
  const done = checks.filter(check => check.checked).length;
  $('#progress-text').textContent = `${done} of ${checks.length} complete`;
  $('#progress-bar').style.width = `${done / checks.length * 100}%`;
  localStorage.setItem('solis-checklist', JSON.stringify(checks.map(check => check.checked)));
}
try {
  const saved = JSON.parse(localStorage.getItem('solis-checklist'));
  if (Array.isArray(saved)) checks.forEach((check, index) => { check.checked = Boolean(saved[index]); });
} catch { localStorage.removeItem('solis-checklist'); }
checks.forEach(check => check.addEventListener('change', updateChecklist));
updateChecklist();

$('#copy-checklist').addEventListener('click', async () => {
  const lines = checks.map((check, index) => {
    const label = $('b', check.closest('label')).textContent;
    return `${check.checked ? '☑' : '☐'} ${index + 1}. ${label}`;
  });
  const text = ['SOLIS S6-EH2P16K03-SV-YD-L — INSTALLER CHECKLIST', '', ...lines].join('\n');
  const status = $('#copy-status');
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = 'Copied to clipboard';
  } catch {
    status.textContent = 'Copy unavailable';
  }
  setTimeout(() => { status.textContent = ''; }, 2500);
});

$('#year').textContent = new Date().getFullYear();
