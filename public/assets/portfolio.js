'use strict';
const toggle = document.getElementById('layout-toggle');
toggle.addEventListener('click', () => {
  const fixed = toggle.getAttribute('aria-pressed') !== 'true';
  toggle.setAttribute('aria-pressed', String(fixed));
  document.getElementById('device-screen').classList.toggle('fixed', fixed);
  toggle.firstChild.textContent = fixed ? 'Reset to broken layout ' : 'Apply responsive fix ';
  document.getElementById('layout-status').textContent = fixed ? 'After: the card fits the available viewport.' : 'Before: the card overflows its viewport.';
});
const form = document.getElementById('sample-form');
const nameField = document.getElementById('sample-name');
const emailField = document.getElementById('sample-email');
function fieldError(field, msg) {
  field.setAttribute('aria-invalid', String(Boolean(msg)));
  document.getElementById(field.getAttribute('aria-describedby')).textContent = msg;
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const nameError = nameField.value.trim().length < 2 ? 'Enter at least two characters.' : '';
  const emailError = (!emailField.value.trim() || !emailField.validity.valid) ? 'Enter a valid email address.' : '';
  fieldError(nameField, nameError); fieldError(emailField, emailError);
  document.getElementById('form-status').textContent = nameError || emailError ? 'Please correct the highlighted fields.' : '✓ Validation passed. Nothing was submitted.';
  if (nameError || emailError) (nameError ? nameField : emailField).focus();
});
const csvInput = document.getElementById('csv-input');
const clean = document.getElementById('clean-csv');
const download = document.getElementById('download-csv');
const csvStatus = document.getElementById('csv-status');
let cleanedCsv = '';
csvInput.addEventListener('input', () => { cleanedCsv = ''; download.disabled = true; csvStatus.textContent = 'Ready to clean locally.'; });
clean.addEventListener('click', () => {
  cleanedCsv = ''; download.disabled = true;
  const text = csvInput.value;
  if (text.length > 100000) { csvStatus.textContent = 'Sample limit: 100,000 characters.'; return; }
  if (/"/.test(text)) { csvStatus.textContent = 'This simple demo does not support quoted CSV fields.'; return; }
  const rows = text.split(/\r?\n/), seen = new Set(), kept = [];
  let duplicates = 0, blanks = 0;
  for (const row of rows) {
    if (!row.trim()) { blanks++; continue; }
    const cells = row.split(',').map(s => s.trim());
    const canonical = cells.join(',');
    if (seen.has(canonical)) { duplicates++; continue; }
    seen.add(canonical);
    // Prefix spreadsheet formulas to prevent formula execution in spreadsheet apps.
    const safe = cells.map(s => /^[=+\-@\t\r]/.test(s) ? "'" + s : s).join(',');
    kept.push(safe);
  }
  if (!kept.length) { csvStatus.textContent = 'No nonempty rows to export.'; return; }
  cleanedCsv = kept.join('\r\n');
  csvStatus.textContent = `✓ ${duplicates} duplicate and ${blanks} blank ${blanks === 1 ? 'row' : 'rows'} removed. ${kept.length} rows ready.`;
  download.disabled = false;
});
download.addEventListener('click', () => {
  if (!cleanedCsv) return;
  const url = URL.createObjectURL(new Blob([cleanedCsv], {type:'text/csv;charset=utf-8'}));
  const link = document.createElement('a'); link.href = url; link.download = 'cleaned-sample.csv'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
});
const brief = 'Project brief\n- What would you like built or fixed?\n- Link or screenshots (if available):\n- Expected result:\n- Deadline and budget:\n';
document.getElementById('copy-brief').addEventListener('click', async () => {
  const status = document.getElementById('copy-status');
  try {
    if (!navigator.clipboard) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(brief); status.textContent = '✓ Project brief copied. Paste it into your message.';
  } catch {
    status.textContent = 'Copy unavailable. Include: project goal, current issue, expected result, deadline and budget.';
  }
});

const motionToggle = document.getElementById('motion-toggle');
motionToggle.addEventListener('click', () => {
  const paused = motionToggle.getAttribute('aria-pressed') !== 'true';
  motionToggle.setAttribute('aria-pressed', String(paused));
  document.documentElement.classList.toggle('motion-paused', paused);
  motionToggle.textContent = paused ? 'Resume motion' : 'Pause motion';
});
