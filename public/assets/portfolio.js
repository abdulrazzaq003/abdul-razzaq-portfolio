'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
root.classList.add('js');
// Only reveal external links explicitly configured with verified HTTPS destinations.
const projectLinks = window.PROJECT_LINKS || {};
for (const element of document.querySelectorAll('[data-project]')) {
  const links = Object.hasOwn(projectLinks, element.dataset.project) ? projectLinks[element.dataset.project] : {};
  for (const anchor of element.querySelectorAll('[data-link]')) {
    try {
      const raw = links[anchor.dataset.link];
      if (!raw) continue;
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      anchor.href = url.href;
      anchor.hidden = false;
    } catch { /* Deliberately keep unconfigured or invalid links hidden. */ }
  }
}
const menu = document.querySelector('.menu-toggle'), nav = $('main-nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
  const icon = menu.querySelector('span'); if (icon) icon.textContent = open ? '−' : '+';
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
nav.addEventListener('keydown', e => { if (e.key === 'Escape') {setMenu(false); menu.focus();} });
// Scroll entrance effects are progressive enhancement and respect reduced motion.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible'); observer.unobserve(entry.target);
    }
  }), {rootMargin:'0px 0px -2% 0px', threshold:.04});
  for (const element of document.querySelectorAll('.reveal')) {element.classList.add('js-observed'); observer.observe(element);}
}
// Responsive layout demo.
const frame = $('device-frame'), content = $('device-content'), layoutFix = $('layout-fix');
let fixed = false;
function layoutStatus() {
  const status = $('layout-status');
  const narrow = frame.classList.contains('narrow');
  status.textContent = fixed ? 'After: flexible sizing adapts to the selected viewport.' : narrow ? 'Before: fixed-width content overflows this narrow viewport.' : 'Before: the fixed-width card may still overflow a small wide preview.';
  status.classList.toggle('success', fixed);
}
for (const button of document.querySelectorAll('.viewport-choice')) button.addEventListener('click', () => {
  const isNarrow = button.dataset.width === 'narrow';
  frame.classList.toggle('narrow', isNarrow);
  for (const control of document.querySelectorAll('.viewport-choice')) control.setAttribute('aria-pressed', String(control === button));
  $('device-mode').textContent = isNarrow ? 'NARROW' : 'WIDE';
  layoutStatus();
});
layoutFix.addEventListener('click', () => {
  fixed = !fixed; content.classList.toggle('fixed', fixed);
  layoutFix.setAttribute('aria-pressed', String(fixed));
  layoutFix.firstChild.textContent = fixed ? 'Reset layout fix ' : 'Apply layout fix ';
  layoutStatus();
});
// Form demo: use accessible, per-field feedback and never send personal data.
const validationForm = $('validation-form');
const name = $('demo-name'), email = $('demo-email'), message = $('demo-message');
function setError(field, text) {
  field.setAttribute('aria-invalid', String(Boolean(text)));
  $(field.getAttribute('aria-describedby')).textContent = text;
}
validationForm.addEventListener('submit', e => {
  e.preventDefault();
  const errors = [name.value.trim().length < 2 ? 'Enter a name with at least 2 characters.' : '', !email.value.trim() || !email.validity.valid ? 'Enter a valid email address.' : '', message.value.trim().length < 8 ? 'Enter at least 8 characters.' : ''];
  const fields = [name, email, message]; fields.forEach((field,i) => setError(field, errors[i]));
  const status = $('validation-status'), first = errors.findIndex(Boolean);
  status.classList.toggle('error', first !== -1); status.classList.toggle('success', first === -1);
  status.textContent = first === -1 ? '✓ Validation passed. Nothing was sent or stored.' : 'Please correct the highlighted fields.';
  if (first !== -1) fields[first].focus();
});
// CSV parser: comma delimited, double quotes, doubled quote escaping, CRLF and LF.
function parseCsv(input) {
  let rows = [], row = [], cell = '', quoted = false, closingQuote = false, hadCell = false;
  function pushCell(){row.push(cell);cell='';closingQuote=false;hadCell=false;}
  function pushRow(){pushCell();rows.push(row);row=[];}
  for (let i=0; i<input.length; i++) {
    const c=input[i];
    if(quoted){
      if(c==='"'){
        if(input[i+1]==='"'){cell+='"';i++;}
        else{quoted=false;closingQuote=true;}
      }else{cell+=c;}
      continue;
    }
    if(c===','){pushCell();continue;}
    if(c==='\n'||c==='\r'){
      if(c==='\r'&&input[i+1]==='\n')i++;
      pushRow();continue;
    }
    if(closingQuote){if(c===' '||c==='\t')continue;throw new Error('Unexpected character after a quoted field.');}
    if(c==='"'){
      if(hadCell && cell.trim()!=='')throw new Error('A quoted field must begin with a double quote.');
      cell='';quoted=true;hadCell=true;continue;
    }
    cell+=c;hadCell=true;
  }
  if(quoted)throw new Error('A quoted CSV field was not closed.');
  if(row.length||cell.length||closingQuote||hadCell)pushRow();
  return rows;
}
function quoteCsvCell(cell){
  // Keep the original deduplicated content canonical; escape spreadsheet formulas only on export.
  const safe = /^[=+\-@\t\r]/.test(cell) ? "'"+cell : cell;
  return /[",\r\n]/.test(safe) ? '"'+safe.replace(/"/g,'""')+'"' : safe;
}
let cleaned = '';
const csvInput = $('csv-input'), csvStatus = $('csv-status'), csvOutput = $('csv-output'), download = $('download-csv'), preview = $('csv-preview');
function resetCsv(){cleaned='';download.disabled=true;preview.hidden=true;csvStatus.classList.remove('success','error');}
csvInput.addEventListener('input', () => {resetCsv();csvStatus.textContent='Ready to clean locally.';});
$('clean-csv').addEventListener('click', () => {
  resetCsv();
  try {
    const raw = csvInput.value;
    if(raw.length>100000)throw new Error('Sample limit: 100,000 characters.');
    const seen = new Set(), output = [];let duplicates = 0, blanks = 0;
    for(const row of parseCsv(raw)){
      const cells=row.map(cell=>cell.trim());
      if(cells.every(cell=>!cell)){blanks++;continue;}
      const canonical=JSON.stringify(cells);
      if(seen.has(canonical)){duplicates++;continue;}
      seen.add(canonical);output.push(cells.map(quoteCsvCell).join(','));
    }
    if(!output.length)throw new Error('No nonempty rows to export.');
    cleaned=output.join('\r\n');
    csvStatus.textContent=`✓ Removed ${duplicates} duplicate and ${blanks} blank ${blanks===1?'row':'rows'}. ${output.length} rows ready.`;
    csvStatus.classList.add('success');csvOutput.textContent=output.slice(0,6).join('\n')+(output.length>6?'\n…':'');preview.hidden=false;download.disabled=false;
  }catch(error){csvStatus.textContent=error.message;csvStatus.classList.add('error');}
});
download.addEventListener('click', () => {
  if(!cleaned)return;
  const url=URL.createObjectURL(new Blob([cleaned],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='cleaned-sample.csv';document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
const brief='Project brief\n- Project goal:\n- Current website or screenshots (if applicable):\n- Expected result:\n- Deadline and budget:\n';
$('copy-brief').addEventListener('click', async () => {
  const status=$('copy-status');
  try{if(!navigator.clipboard)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(brief);status.textContent='✓ Brief copied. Paste it into your message.';}
  catch{status.textContent='Copy unavailable. Include your goal, current issue, expected result, deadline and budget.';}
});
