'use strict';
const data = {
  courtyard: {title:'The Courtyard House',location:'LAHORE · DESIGN STUDY',price:'PKR 12 crore',photo:'courtyard.svg',alt:'Glass pavilion and reflecting pool',desc:'A transparent living pavilion framed by quiet landscaping. A broad courtyard and sheltered outdoor rooms invite natural light throughout the day.',facts:['Villa','4 bedrooms','5 bathrooms','5,200 sq ft']},
  terrace: {title:'The Terraced Residence',location:'ISLAMABAD · DESIGN STUDY',price:'PKR 7.8 crore',photo:'terrace.svg',alt:'Stacked residence with stone and glazing',desc:'A layered residence with sheltered terraces, generous windows and tactile stone surfaces, conceived for views across the landscape.',facts:['Townhouse','3 bedrooms','4 bathrooms','3,400 sq ft']},
  atrium: {title:'Atrium House',location:'KARACHI · DESIGN STUDY',price:'PKR 4.5 crore',photo:'atrium.svg',alt:'Glazed atrium residence',desc:'A light-filled residence with double-height proportions and views of planted spaces. An efficient plan keeps the focus on comfortable everyday living.',facts:['Apartment','2 bedrooms','2 bathrooms','1,950 sq ft']},
  dunes: {title:'The Dune Pavilion',location:'LAHORE · DESIGN STUDY',price:'PKR 9.2 crore',photo:'dunes.svg',alt:'Warm sculptural villa',desc:'An expressive concrete pavilion with shaded interiors, warm materials and a serene connection to the garden.',facts:['Villa','4 bedrooms','4 bathrooms','4,100 sq ft']}
};
const byId=id=>document.getElementById(id);
const type=byId('type'),price=byId('price'),cards=[...document.querySelectorAll('.card')];
function filter(){
  let count=0;
  for(const card of cards){
    const match=(type.value==='all'||card.dataset.type===type.value)&&(price.value==='all'||Number(card.dataset.price)<=Number(price.value));
    card.hidden=!match;if(match)count++;
  }
  byId('results').textContent=count+' concept residence'+(count===1?'':'s');
  byId('empty').hidden=count!==0;
}
type.addEventListener('change',filter);price.addEventListener('change',filter);
byId('filters').addEventListener('submit',e=>e.preventDefault());
byId('filters').addEventListener('reset',()=>requestAnimationFrame(filter));
const dialog=byId('property-dialog');
let selected='',trigger=null;
for(const button of document.querySelectorAll('[data-property]')){
  button.addEventListener('click',()=>{
    selected=button.dataset.property;
    if(!Object.hasOwn(data,selected))return;
    const details=data[selected];trigger=button;
    byId('dialog-title').textContent=details.title;
    byId('detail-location').textContent=details.location;
    byId('detail-price').textContent=details.price;
    byId('detail-image').src=details.photo;
    byId('detail-image').alt=details.alt;
    byId('detail-description').textContent=details.desc;
    byId('detail-facts').replaceChildren(...details.facts.map(f=>{const span=document.createElement('span');span.textContent=f;return span;}));
    dialog.showModal();byId('close-dialog').focus();
  });
}
byId('close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('close',()=>{if(trigger)trigger.focus();});
byId('view-request').addEventListener('click',()=>{
  byId('residence').value=selected;
  trigger=null;
  dialog.close();
  byId('inquire').scrollIntoView({block:'start'});
  byId('viewing').focus({preventScroll:true});
});
byId('inquiry').addEventListener('submit',e=>{
  e.preventDefault();
  const residence=byId('residence').value,viewing=byId('viewing').value;
  if(!Object.hasOwn(data,residence)||!['Morning','Afternoon','Evening'].includes(viewing))return;
  byId('feedback').textContent='Demo preview: '+viewing.toLowerCase()+' viewing at '+data[residence].title+'. Nothing was sent or booked.';
});
byId('inquiry').addEventListener('change',()=>{byId('feedback').textContent='';});
