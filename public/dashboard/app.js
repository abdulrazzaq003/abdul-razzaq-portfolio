"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const SVG = "http://www.w3.org/2000/svg";
  const MS_DAY = 86400000;
  const END = Date.UTC(2026, 9, 24);
  const usd = n => new Intl.NumberFormat("en-US", {style:"currency", currency:"USD", maximumFractionDigits:0}).format(n);
  const usdExact = n => new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"}).format(n);
  const whole = n => new Intl.NumberFormat("en-US", {maximumFractionDigits:0}).format(n);
  const shortDate = n => new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",timeZone:"UTC"}).format(n);
  const longDate = n => new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric",timeZone:"UTC"}).format(n);
  const channels = [{name:"Online store",color:"#26734d"},{name:"Marketplace",color:"#9ad47c"},{name:"Retail",color:"#c6dcb3"},{name:"Direct",color:"#e5eada"}];
  const names = ["Avery Morgan","Noah Chen","Isla Bennett","Maya Patel","Leo Miller","Jordan Reed","Sophie Tran","Kai Brooks","Ellis Park","Riley Hayes","Mila Santos","Jamie Fox","Sam Rivera","Amari Jones","Casey Hill","Robin Bell"];
  let seed = 48219;
  const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const orders = [];
  let id = 7800;
  for(let daysAgo=179; daysAgo>=0; daysAgo--){
    const trend = (180-daysAgo)/180;
    const count = Math.max(2,Math.floor(3+trend*4+3*Math.sin((180-daysAgo)*0.32)+random()*4));
    for(let n=0;n<count;n++){
      const r = random(), c = random();
      const status = r < 0.86+trend*.06 ? "Completed" : r < .96 ? "Pending" : "Refunded";
      const channel = c < .49 ? channels[0].name : c < .74 ? channels[1].name : c < .90 ? channels[2].name : channels[3].name;
      const amount = Math.round((24+random()**1.5*385+trend*35)*100)/100;
      const customer = names[Math.floor(random()*names.length)];
      orders.push({id:"LD-"+(++id),date:END-daysAgo*MS_DAY,amount,customer,channel,status});
    }
  }
  const state = {days:30,mode:"revenue",search:"",status:"all",sort:"date",direction:-1,page:1};
  const pageSize = 6;
  const selectPeriod = (days,offset=0) => {
    const latest=END-offset*MS_DAY, earliest=latest-(days-1)*MS_DAY;
    return orders.filter(o=>o.date>=earliest && o.date<=latest);
  };
  function summary(list){
    const completed=list.filter(o=>o.status==="Completed");
    const revenue=completed.reduce((sum,o)=>sum+o.amount,0);
    return {revenue,orders:list.length,aov:completed.length?revenue/completed.length:0,completion:list.length?completed.length/list.length*100:0};
  }
  function svgElement(tag,attrs,text){
    const el=document.createElementNS(SVG,tag);
    for(const [key,val] of Object.entries(attrs))el.setAttribute(key,String(val));
    if(text!==undefined)el.textContent=String(text);
    return el;
  }
  function pctChange(a,b,key){
    if(key==="completion") return {value:a-b,text:(a>=b?"+":"−")+Math.abs(a-b).toFixed(1)+" pp"};
    const value=b ? (a-b)/b*100 : 0;
    return {value,text:(value>=0?"+":"−")+Math.abs(value).toFixed(1)+"%"};
  }
  function setDelta(el,value){
    el.textContent=(value.value<0?"↘ ":"↗ ")+value.text;
    el.classList.toggle("negative",value.value<0);
  }
  function valueFormat(value,key){
    if(key==="revenue")return usd(value);
    if(key==="orders")return whole(value);
    if(key==="aov")return usdExact(value);
    return value.toFixed(1)+"%";
  }
  function groups(days,offset=0,buckets=7){
    const start=END-(offset+days-1)*MS_DAY;
    const data=selectPeriod(days,offset);
    const result=[];
    const count=Math.min(buckets,days);
    for(let i=0;i<count;i++){
      const from=start+Math.floor(i*days/count)*MS_DAY;
      const to=start+(Math.floor((i+1)*days/count)-1)*MS_DAY;
      result.push({from,to,...summary(data.filter(o=>o.date>=from&&o.date<=to))});
    }
    return result;
  }
  function pathOf(points){return points.map(([x,y],i)=>(i?"L":"M")+x.toFixed(2)+","+y.toFixed(2)).join(" ");}
  function renderSpark(svg,key,values){
    svg.replaceChildren();
    const max=Math.max(...values),min=Math.min(...values),span=max-min||1;
    const points=values.map((value,i)=>[i/(values.length-1||1)*120,35-(value-min)/span*26]);
    const path=pathOf(points);
    svg.append(svgElement("path",{d:path+" L120,38 L0,38 Z",fill:"#e0efda",opacity:".9"}));
    svg.append(svgElement("path",{d:path,fill:"none",stroke:"#6b9b5b","stroke-width":1.4,"stroke-linejoin":"round"}));
  }
  function renderMetrics(){
    const current=summary(selectPeriod(state.days));
    const prior=summary(selectPeriod(state.days,state.days));
    const series=groups(state.days);
    for(const key of ["revenue","orders","aov","completion"]){
      $("metric-"+key).textContent=valueFormat(current[key],key);
      setDelta($("delta-"+key),pctChange(current[key],prior[key],key));
      renderSpark($("spark-"+key),key,series.map(g=>g[key]));
    }
    $("daterange").textContent=shortDate(END-(state.days-1)*MS_DAY)+" – "+longDate(END);
  }
  function niceMax(max){
    const power=10**Math.floor(Math.log10(max||1));
    const normalized=max/power;
    const lead=[1,1.25,1.5,2,2.5,4,5,7.5,10].find(v=>v>=normalized)||10;
    return lead*power;
  }
  function axisValue(v,key){
    if(key==="orders")return whole(v);
    return v>=1000?"$"+(v/1000).toFixed(v%1000?1:0)+"k":usd(v);
  }
  function renderChart(){
    const key=state.mode, chart=$("main-chart"),tooltip=$("chart-tooltip"),wrap=chart.parentElement;
    tooltip.hidden=true;
    $("chart-heading").textContent={revenue:"Revenue over time",orders:"Orders over time",aov:"Average order value over time"}[key];
    chart.replaceChildren();
    const a=groups(state.days),b=groups(state.days,state.days);
    const current=summary(selectPeriod(state.days)),prior=summary(selectPeriod(state.days,state.days));
    $("chart-total").textContent=valueFormat(current[key],key);
    setDelta($("chart-change"),pctChange(current[key],prior[key],key));
    const ceiling=niceMax(Math.max(...a.map(g=>g[key]),...b.map(g=>g[key]))*1.12);
    const left=51,right=606,top=14,bottom=220;
    const x=i=>left+(right-left)*i/(a.length-1||1);
    const y=value=>bottom-(bottom-top)*(value/ceiling);
    const defs=svgElement("defs",{});
    const gradient=svgElement("linearGradient",{id:"chart-shade",x1:"0",y1:"0",x2:"0",y2:"1"});
    gradient.append(svgElement("stop",{offset:"0%","stop-color":"#a9d990","stop-opacity":".43"}),svgElement("stop",{offset:"100%","stop-color":"#a9d990","stop-opacity":".025"}));
    defs.append(gradient);chart.append(defs);
    for(let i=0;i<=4;i++){
      const val=ceiling*(4-i)/4, yy=y(val);
      chart.append(svgElement("line",{x1:left,x2:right,y1:yy,y2:yy,class:"gridline"}));
      chart.append(svgElement("text",{x:left-9,y:yy+4,"text-anchor":"end",class:"axis-text"},axisValue(val,key)));
    }
    a.forEach((group,i)=>{
      chart.append(svgElement("text",{x:x(i),y:247,"text-anchor":i===0?"middle":i===a.length-1?"end":"middle",class:"axis-text"},shortDate(group.from)));
    });
    const points=a.map((g,i)=>[x(i),y(g[key])]);
    const previous=b.map((g,i)=>[x(i),y(g[key])]);
    const path=pathOf(points);
    chart.append(svgElement("path",{d:path+` L${right},${bottom} L${left},${bottom} Z`,fill:"url(#chart-shade)"}));
    chart.append(svgElement("path",{d:pathOf(previous),class:"chart-prev"}));
    chart.append(svgElement("path",{d:path,class:"chart-path"}));
    points.forEach(([cx,cy],i)=>{
      const period=a[i].from===a[i].to?shortDate(a[i].from):shortDate(a[i].from)+" – "+shortDate(a[i].to);
      const description=period+": "+valueFormat(a[i][key],key)+"; previous "+valueFormat(b[i][key],key);
      const point=svgElement("circle",{cx,cy,r:4.7,class:"chart-point",tabindex:0,role:"img","aria-label":description});
      function show(){
        tooltip.textContent=description;tooltip.hidden=false;
        const p=point.getBoundingClientRect(),w=wrap.getBoundingClientRect();
        const leftPos=Math.max(0,Math.min(w.width-tooltip.offsetWidth,p.left-w.left+p.width/2-tooltip.offsetWidth/2));
        const topPos=p.top-w.top-tooltip.offsetHeight-9;
        tooltip.style.left=leftPos+"px";
        tooltip.style.top=(topPos<0?p.bottom-w.top+9:topPos)+"px";
      }
      point.addEventListener("pointerenter",show);
      point.addEventListener("focus",show);
      point.addEventListener("pointerleave",()=>{if(document.activeElement!==point)tooltip.hidden=true;});
      point.addEventListener("blur",()=>tooltip.hidden=true);
      point.addEventListener("click",show);
      chart.append(point);
    });
  }
  function renderChannels(){
    const current=selectPeriod(state.days).filter(o=>o.status==="Completed");
    const total=current.reduce((sum,o)=>sum+o.amount,0);
    const donut=$("donut"),legend=$("channel-legend");
    donut.replaceChildren();legend.replaceChildren();
    const r=78,circ=2*Math.PI*r;
    donut.append(svgElement("circle",{cx:100,cy:100,r,fill:"none",stroke:"#edf1eb","stroke-width":27}));
    let offset=0;
    for(const channel of channels){
      const sum=current.filter(o=>o.channel===channel.name).reduce((t,o)=>t+o.amount,0);
      const share=total?sum/total:0;
      const seg=Math.max(0,share*circ-4);
      const ring=svgElement("circle",{cx:100,cy:100,r,fill:"none",stroke:channel.color,"stroke-width":27,"stroke-dasharray":seg+" "+(circ-seg),"stroke-dashoffset":-offset,"stroke-linecap":"butt"});
      donut.append(ring);offset+=share*circ;
      const row=document.createElement("div");row.className="channel-row";
      const name=document.createElement("span");name.className="name";
      const dot=document.createElement("i");dot.setAttribute("aria-hidden","true");dot.style.background=channel.color;
      const nameText=document.createElement("span");nameText.textContent=channel.name;name.append(dot,nameText);
      const sumEl=document.createElement("strong");sumEl.textContent=usd(sum);
      const percent=document.createElement("span");percent.className="percent";percent.textContent=Math.round(share*100)+"%";
      row.append(name,sumEl,percent);legend.append(row);
    }
    $("channel-total").textContent=usd(total);
    donut.setAttribute("aria-label","Completed revenue by channel. "+channels.map(c=>c.name+" "+usd(current.filter(o=>o.channel===c.name).reduce((t,o)=>t+o.amount,0))).join(", "));
  }
  function filtered(){
    const term=state.search.trim().toLowerCase();
    return selectPeriod(state.days).filter(o=>(state.status==="all"||o.status===state.status)&&(!term||[o.id,o.customer,o.channel,o.status,longDate(o.date),usdExact(o.amount)].some(v=>v.toLowerCase().includes(term))))
      .sort((a,b)=>{
        const va=a[state.sort],vb=b[state.sort];
        const by=typeof va==="number"?va-vb:String(va).localeCompare(String(vb));
        return state.direction*(by||a.id.localeCompare(b.id));
      });
  }
  function td(row,value,cls){
    const el=document.createElement("td");
    if(cls)el.className=cls;el.textContent=value;row.append(el);return el;
  }
  function renderOrders(){
    const list=filtered(),total=list.length,pageCount=Math.max(1,Math.ceil(total/pageSize));
    state.page=Math.max(1,Math.min(pageCount,state.page));
    const start=(state.page-1)*pageSize,end=Math.min(total,start+pageSize),rows=$("order-rows");rows.replaceChildren();
    if(!total){
      const row=document.createElement("tr"),empty=td(row,"No orders match your filters. Try a different search.","empty");
      empty.colSpan=6;rows.append(row);
    }
    for(const o of list.slice(start,end)){
      const row=document.createElement("tr");
      td(row,"#"+o.id,"order-id");td(row,longDate(o.date));
      const customer=td(row,"");const wrapper=document.createElement("div");wrapper.className="customer-cell";
      const initials=document.createElement("span");initials.className="initial";initials.setAttribute("aria-hidden","true");initials.textContent=o.customer.split(" ").map(s=>s[0]).join("");
      const name=document.createElement("span");name.textContent=o.customer;wrapper.append(initials,name);customer.append(wrapper);
      td(row,o.channel);
      const cell=td(row,""),badge=document.createElement("span");badge.className="status "+o.status.toLowerCase();badge.textContent=o.status;cell.append(badge);
      td(row,usdExact(o.amount),"right");rows.append(row);
    }
    $("table-count").textContent=total?`Showing ${start+1}–${end} of ${whole(total)} orders`:"Showing 0 orders";
    $("page-number").textContent=state.page+" / "+pageCount;
    $("prev").disabled=state.page<=1;
    $("next").disabled=state.page>=pageCount;
    for(const btn of document.querySelectorAll("[data-sort]")){
      const th=btn.closest("th"),sort=btn.dataset.sort;
      if(sort===state.sort){th.setAttribute("aria-sort",state.direction===1?"ascending":"descending");btn.lastElementChild.textContent=state.direction===1?"↑":"↓";}
      else{th.removeAttribute("aria-sort");btn.lastElementChild.textContent="↕";}
    }
  }
  function renderAll(){renderMetrics();renderChart();renderChannels();renderOrders();}
  function csvCell(value){
    let s=String(value);
    if(/^[=+@\-\t\r]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  }
  let toastTimeout;
  function toast(message){
    const el=$("toast");el.textContent=message;el.hidden=false;clearTimeout(toastTimeout);
    toastTimeout=setTimeout(()=>{el.hidden=true;},4500);
  }
  $("export").addEventListener("click",()=>{
    const list=filtered();
    if(!list.length){toast("No matching orders to export. Adjust your filters.");return;}
    const data=[["Order","Date","Customer","Channel","Status","Amount (USD)"],...list.map(o=>[o.id,new Date(o.date).toISOString().slice(0,10),o.customer,o.channel,o.status,o.amount.toFixed(2)])].map(row=>row.map(csvCell).join(",")).join("\r\n");
    const url=URL.createObjectURL(new Blob([data],{type:"text/csv;charset=utf-8"}));
    const a=document.createElement("a");a.href=url;a.download="ledger-demo-"+state.days+"-days.csv";document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    toast("Exported "+whole(list.length)+" sample orders as CSV.");
  });
  for(const btn of document.querySelectorAll("[data-days]"))btn.addEventListener("click",()=>{
    state.days=Number(btn.dataset.days);state.page=1;
    for(const b of document.querySelectorAll("[data-days]"))b.setAttribute("aria-pressed",String(b===btn));
    renderAll();
  });
  $("chart-mode").addEventListener("change",()=>{state.mode=$("chart-mode").value;renderChart();});
  $("search").addEventListener("input",()=>{state.search=$("search").value;state.page=1;renderOrders();});
  $("status-filter").addEventListener("change",()=>{state.status=$("status-filter").value;state.page=1;renderOrders();});
  for(const btn of document.querySelectorAll("[data-sort]"))btn.addEventListener("click",()=>{
    const sort=btn.dataset.sort;
    state.direction=state.sort===sort?-state.direction:1;state.sort=sort;state.page=1;renderOrders();
  });
  $("prev").addEventListener("click",()=>{state.page--;renderOrders();});
  $("next").addEventListener("click",()=>{state.page++;renderOrders();});
  for(const link of document.querySelectorAll(".navlink"))link.addEventListener("click",()=>{
    for(const l of document.querySelectorAll(".navlink")){l.classList.toggle("active",l===link);if(l===link)l.setAttribute("aria-current","location");else l.removeAttribute("aria-current");}
  });
  renderAll();
})();
