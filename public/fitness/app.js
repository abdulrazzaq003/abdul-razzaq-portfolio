'use strict';
const weekdays = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const classes = [
 [['06:30','Forge','All levels','Amna',5],['12:30','Align','All levels','Zain',8],['18:00','Ignite','Intermediate','Maya',2]],
 [['07:00','Ignite','All levels','Maya',6],['13:00','Forge','Intermediate','Amna',4],['19:00','Align','All levels','Zain',7]],
 [['06:30','Forge','All levels','Amna',8],['12:30','Align','All levels','Zain',4],['18:30','Ignite','Intermediate','Maya',0]],
 [['07:00','Ignite','All levels','Maya',2],['13:00','Forge','Intermediate','Amna',5],['19:00','Align','All levels','Zain',8]],
 [['06:30','Forge','All levels','Amna',5],['12:30','Align','All levels','Zain',6],['18:00','Ignite','All levels','Maya',3]],
 [['09:00','Forge','All levels','Amna',2],['10:30','Align','All levels','Zain',8]]
];
const days=document.querySelector('#days'),list=document.querySelector('#schedule-list'),filter=document.querySelector('#filter'),dayLabel=document.querySelector('#schedule-day'),dialog=document.querySelector('#booking'),form=document.querySelector('#booking-form'),success=document.querySelector('#booking-success'),summary=document.querySelector('#booking-summary'),alias=document.querySelector('#alias'),spots=document.querySelector('#spots');
let day=0,selected=null,lastTrigger=null;
function make(tag,text,className){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;}
for(let i=0;i<weekdays.length;i++){
 const b=make('button',weekdays[i].slice(0,3));b.type='button';b.setAttribute('aria-label',weekdays[i]);b.setAttribute('aria-pressed',String(i===day));b.addEventListener('click',()=>{day=i;render()});days.append(b);
}
function render(){
 [...days.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===day)));
 dayLabel.textContent=weekdays[day]+' / Schedule';
 list.replaceChildren();
 const found=classes[day].filter(c=>filter.value==='All'||c[1]===filter.value);
 if(!found.length){list.append(make('p','No '+filter.value+' sessions on '+weekdays[day]+'. Pick another day or training style.','empty'));return;}
 for(const c of found){
  const [time,name,level,coach,open]=c;
  const row=make('article',undefined,'session');
  const t=make('div'),ti=make('strong',time),dur=make('small','45 min');t.append(ti,dur);
  const title=make('div'),nam=make('strong',name),lvl=make('small',level);title.append(nam,lvl);
  const instructor=make('div',undefined,'session-coach');instructor.append(make('strong',coach),make('small','Coach'));
  const badge=make('span',open>0?open+' spots':'Full','badge'+(open===0?' full':open<=2?' few':''));
  const b=make('button',open?'Reserve ↗':'Booked','reserve');b.type='button';b.disabled=open===0;b.setAttribute('aria-label',open?'Reserve '+name+' at '+time:'Full: '+name+' at '+time);b.addEventListener('click',()=>openBooking(c,b));
  row.append(t,title,instructor,badge,b);list.append(row);
 }
}
filter.addEventListener('change',render);
document.querySelectorAll('[data-filter]').forEach(a=>a.addEventListener('click',()=>{filter.value=a.dataset.filter;render()}));
function openBooking(c,trigger){
 selected={entry:c,day};lastTrigger=trigger;form.hidden=false;success.hidden=true;form.reset();
 summary.textContent=c[1]+' • '+weekdays[day]+' at '+c[0]+' • 45 min • Coach '+c[3];
 spots.replaceChildren();
 for(let i=1;i<=Math.min(4,c[4]);i++){const option=make('option',String(i));option.value=String(i);spots.append(option);}
 alias.setCustomValidity('');dialog.showModal();alias.focus();
}
alias.addEventListener('input',()=>alias.setCustomValidity(''));
form.addEventListener('submit',event=>{
 event.preventDefault();
 if(!selected)return;
 if(!alias.value.trim()){alias.setCustomValidity('Enter a name or alias.');alias.reportValidity();return;}
 const count=Number(spots.value);
 if(!Number.isInteger(count)||count<1||count>Math.min(4,selected.entry[4]))return;
 document.querySelector('#success-message').textContent=alias.value.trim()+', your demo for '+count+' spot'+(count===1?'':'s')+' in '+selected.entry[1]+' on '+weekdays[selected.day]+' at '+selected.entry[0]+' is complete. No real reservation or data submission was made.';
 form.hidden=true;success.hidden=false;form.reset();document.querySelector('#done').focus();
});
function close(){dialog.close();}
document.querySelector('.close').addEventListener('click',close);
document.querySelector('#done').addEventListener('click',close);
dialog.addEventListener('close',()=>{form.reset();selected=null;alias.setCustomValidity('');document.querySelector('#success-message').textContent='';if(lastTrigger&&document.contains(lastTrigger))lastTrigger.focus();lastTrigger=null;});
const toggle=document.querySelector('.nav-toggle'),nav=document.querySelector('#navigation');
function closeNav(){toggle.setAttribute('aria-expanded','false');nav.classList.remove('open');}
toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')==='true';toggle.setAttribute('aria-expanded',String(!open));nav.classList.toggle('open',!open);});
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',closeNav));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&nav.classList.contains('open')){closeNav();toggle.focus();}});
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const observer=new IntersectionObserver((entries)=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}}),{threshold:.06});
 document.querySelectorAll('.class-card,.studio-art,.schedule-panel').forEach(e=>{e.classList.add('reveal','ready');observer.observe(e)});
}
render();
