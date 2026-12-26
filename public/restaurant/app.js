'use strict';
const dishes=[
['starter','Smoked Aubergine Chaat','Charred aubergine, tamarind, crisp lentils, mint yoghurt.','V · SIGNATURE','890'],
['starter','Lahori Fish Bites','Crisp river fish, ajwain, lemon and green chutney.','HOUSE FAVOURITE','1,290'],
['starter','Beetroot & Chana','Roasted beetroot, spiced chickpeas and whipped labneh.','V','790'],
['main','Saffron Chicken Tikka','Open-fire chicken, saffron marinade, pomegranate and herb oil.','SIGNATURE','2,290'],
['main','Slow-Cooked Lamb Nihari','Braised lamb, ginger, fragrant spice and handmade naan.','HOUSE FAVOURITE','2,790'],
['main','Paneer Angithi','Charred paneer, roasted peppers, fresh herb chutney.','V','1,790'],
['main','Copper Pot Daal','Black lentils simmered slowly with butter and cumin.','V','1,390'],
['dessert','Rose & Cardamom Kulfi','House-style kulfi, rose petals and pistachio crumble.','V','690'],
['dessert','Jaggery Gulab Jamun','Warm milk dumplings, jaggery syrup, softly whipped cream.','V','740'],
['drink','Pomegranate Fizz','Pomegranate, lime, mint and sparkling water.','ALCOHOL-FREE','590'],
['drink','Kashmiri Pink Chai','Slow-brewed tea, cardamom and crushed nuts.','ALCOHOL-FREE','450'],
['drink','Citrus & Ginger Cooler','Fresh citrus, ginger, a touch of honey and soda.','ALCOHOL-FREE','520']
];
const list=document.querySelector('#menu-list'), status=document.querySelector('#menu-status'), filters=[...document.querySelectorAll('.filter')];let current='all';
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
function render(category){current=category;list.replaceChildren();const shown=dishes.filter(d=>category==='all'||d[0]===category);shown.forEach(d=>{const item=element('article','dish');item.append(element('div','dish-number',String(dishes.indexOf(d)+1).padStart(2,'0')));const content=element('div');content.append(element('h3','',d[1]),element('p','',d[2]),element('span','tag',d[3]));item.append(content,element('div','price','Rs. '+d[4]));list.append(item)});filters.forEach(button=>{const selected=button.dataset.filter===category;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected))});status.textContent=shown.length+' dishes shown.'}
filters.forEach(b=>b.addEventListener('click',()=>render(b.dataset.filter)));render('all');
const nav=document.querySelector('#nav'),toggle=document.querySelector('.nav-toggle');function closeNav(){nav.classList.remove('open');toggle.setAttribute('aria-expanded','false')}toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open)});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeNav();toggle.focus()}});
const date=document.querySelector('#date'),time=document.querySelector('#time'),guests=document.querySelector('#guests'),result=document.querySelector('#booking-result');function localDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}date.min=localDate(new Date());date.value=date.min;
document.querySelector('#booking').addEventListener('submit',e=>{e.preventDefault();if(!e.target.reportValidity())return;const shown=new Date(date.value+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});result.hidden=false;result.textContent='Demo preview: '+guests.value+' '+(guests.value==='1'?'guest':'guests')+' on '+shown+' at '+time.value+'. No reservation was made.'});[date,time,guests].forEach(control=>control.addEventListener('change',()=>{result.hidden=true;result.textContent=''}));
let previousFilter='all';document.querySelector('#print-menu').addEventListener('click',()=>{previousFilter=current;render('all');window.print()});window.addEventListener('afterprint',()=>render(previousFilter));
