(() => {
"use strict";
const $ = id => document.getElementById(id);
const fmt = (n,d=2) => Number(n).toLocaleString("id-ID",{minimumFractionDigits:d,maximumFractionDigits:d});
const page = document.body.dataset.page;

// Navigasi responsif
const menu = document.querySelector(".menu-toggle"), nav = document.querySelector(".main-nav");
if(menu && nav) menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});

// SIMULATOR
if(page==="simulator"){
 let component="res", records=[];
 const volt=$("volt"), resistance=$("res"), canvas=$("graph"), ctx=canvas.getContext("2d");
 const notes={res:"Resistor ideal bersifat ohmik: hambatan dianggap tetap pada suhu konstan.",lamp:"Model lampu pijar: filamen memanas ketika tegangan meningkat sehingga hambatannya ikut naik.",diode:"Model dioda silikon: arus mulai mengalir setelah tegangan maju melampaui sekitar 0,7 V."};
 const current=(v,r)=>component==="res"?v/r:component==="lamp"?v/(r*(1+.12*v)):Math.max(0,(v-.7)/r);
 const maxV=()=>component==="diode"?6:24;
 function draw(){
  const V=+volt.value,R=+resistance.value,I=current(V,R),P=V*I;
  $("voltOut").textContent=fmt(V,1)+" V";$("resOut").textContent=fmt(R,0)+" Ω";
  $("iOut").textContent=fmt(I,3)+" A";$("pOut").textContent=fmt(P,2)+" W";$("rOut").textContent=I>0?fmt(V/I,2)+" Ω":"—";
  $("svgV").textContent=fmt(V,1)+" V";$("svgR").textContent=fmt(R,0)+" Ω";$("svgI").textContent=fmt(I,3)+" A";
  $("compNote").textContent=notes[component];
  ["Res","Lamp","Diode"].forEach((s)=>{const el=$("symbol"+s);if(el)el.style.display=(s.toLowerCase()===(component==="res"?"res":component))?"":"none";});
  const dots=$("currentDots");dots.innerHTML="";
  for(let n=0;n<Math.min(12,Math.round(I*3));n++){const c=document.createElementNS("http://www.w3.org/2000/svg","circle");c.setAttribute("cx",82+n*20);c.setAttribute("cy",50);c.setAttribute("r",3.2);c.setAttribute("fill","#9af5bd");dots.appendChild(c);}
  drawGraph(V,R);renderTable();
 }
 function drawGraph(V,R){
  const w=canvas.width,h=canvas.height,p={l:65,r:22,t:25,b:55},xMax=maxV(),yMax=Math.max(.5,Math.ceil(current(xMax,R)*1.2*2)/2);
  const x=v=>p.l+v/xMax*(w-p.l-p.r),y=i=>h-p.b-i/yMax*(h-p.t-p.b);
  ctx.clearRect(0,0,w,h);ctx.font="14px 'DM Mono',monospace";ctx.lineWidth=1;ctx.strokeStyle="#293a30";ctx.fillStyle="#91a397";
  for(let k=0;k<=6;k++){const v=xMax*k/6;ctx.beginPath();ctx.moveTo(x(v),p.t);ctx.lineTo(x(v),h-p.b);ctx.stroke();ctx.textAlign="center";ctx.fillText(fmt(v,0),x(v),h-p.b+23);}
  for(let k=0;k<=5;k++){const i=yMax*k/5;ctx.beginPath();ctx.moveTo(p.l,y(i));ctx.lineTo(w-p.r,y(i));ctx.stroke();ctx.textAlign="right";ctx.fillText(fmt(i,2),p.l-9,y(i)+5);}
  ctx.strokeStyle="#dce8df";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.l,p.t);ctx.lineTo(p.l,h-p.b);ctx.lineTo(w-p.r,h-p.b);ctx.stroke();
  ctx.fillStyle="#dce8df";ctx.textAlign="center";ctx.fillText("Tegangan (V)",(p.l+w-p.r)/2,h-12);ctx.save();ctx.translate(17,(p.t+h-p.b)/2);ctx.rotate(-Math.PI/2);ctx.fillText("Kuat arus (A)",0,0);ctx.restore();
  ctx.strokeStyle="#9af5bd";ctx.lineWidth=3;ctx.beginPath();for(let k=0;k<=180;k++){const v=xMax*k/180;const yy=current(v,R);k?ctx.lineTo(x(v),y(yy)):ctx.moveTo(x(v),y(yy));}ctx.stroke();
  records.forEach(d=>{ctx.beginPath();ctx.fillStyle="#ffbd72";ctx.arc(x(d.V),y(d.I),6,0,Math.PI*2);ctx.fill();});
  ctx.beginPath();ctx.strokeStyle="#fff";ctx.lineWidth=2;ctx.arc(x(V),y(current(V,R)),8,0,Math.PI*2);ctx.stroke();
 }
 function renderTable(){
  const body=$("tbody");
  if(!records.length){body.innerHTML='<tr><td colspan="5" class="empty-cell">Belum ada pengukuran. Geser parameter, lalu catat data.</td></tr>';}
  else body.innerHTML=records.map((d,n)=>`<tr><td>${n+1}</td><td>${fmt(d.V,1)}</td><td>${fmt(d.I,4)}</td><td>${d.I>0?fmt(d.V/d.I,2):"—"}</td><td>${fmt(d.V*d.I,2)}</td></tr>`).join("");
  const box=$("analysis"),valid=records.filter(d=>d.I>0);
  if(valid.length<2){box.className="analysis-box";box.textContent="Catat minimal dua pengukuran dengan arus tidak nol untuk melihat analisis.";return;}
  const rs=valid.map(d=>d.V/d.I),mean=rs.reduce((a,b)=>a+b,0)/rs.length,spread=(Math.max(...rs)-Math.min(...rs))/mean*100;
  box.className="analysis-box"+(spread>=3?" warn":"");
  box.innerHTML=spread<3?`Nilai V/I relatif konstan (rentang variasi ${fmt(spread,1)}%). Data menunjukkan karakteristik <b>ohmik</b> dengan estimasi hambatan sekitar <b>${fmt(mean,2)} Ω</b>.`:`Nilai V/I berubah dari <b>${fmt(Math.min(...rs),2)} Ω</b> hingga <b>${fmt(Math.max(...rs),2)} Ω</b> (variasi ${fmt(spread,1)}%). Karakteristik komponen pada model ini <b>tidak ohmik</b>.`;
 }
 volt.addEventListener("input",draw);resistance.addEventListener("input",draw);
 $("component").addEventListener("change",e=>{component=e.target.value;records=[];volt.max=maxV();$("voltMax").textContent=maxV()+" V";if(+volt.value>maxV())volt.value=maxV()/2;draw();});
 $("recordBtn").addEventListener("click",()=>{const V=+volt.value;if(records.some(d=>Math.abs(d.V-V)<.0001)){ $("analysis").textContent="Tegangan ini sudah tercatat. Ubah tegangan untuk menambahkan pengukuran baru.";return;}records.push({V,I:current(V,+resistance.value)});records.sort((a,b)=>a.V-b.V);if(records.length>30)records.shift();draw();});
 $("clearBtn").addEventListener("click",()=>{records=[];draw();});
 $("resetBtn").addEventListener("click",()=>{component="res";$("component").value="res";volt.max=24;volt.value=12;resistance.value=20;records=[];$("voltMax").textContent="24 V";draw();});
 $("csvBtn").addEventListener("click",()=>{if(!records.length){$("analysis").textContent="Belum ada data untuk diekspor.";return;}const rows=[["No","Tegangan (V)","Arus (A)","Hambatan V/I (Ohm)","Daya (W)"],...records.map((d,n)=>[n+1,d.V,d.I,d.I?d.V/d.I:"",d.V*d.I])];const csv=rows.map(r=>r.join(";")).join("\n");const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="data-eksperimen-ohmlab.csv";a.click();URL.revokeObjectURL(a.href);});
 draw();
}

// KALKULATOR
if(page==="calculator"){
 const calcSeries=()=>{const V=+$("sV").value,a=+$("s1").value,b=+$("s2").value;if(!(V>=0&&a>0&&b>0)){ $("outS").textContent=$("outP").textContent="Masukkan angka valid.";return;}const rs=a+b,rp=a*b/(a+b);$("outS").textContent="R total = "+fmt(rs,2)+" Ω";$("detailS").textContent="Arus total = "+fmt(V/rs,3)+" A · V₁ = "+fmt(V*a/rs,2)+" V · V₂ = "+fmt(V*b/rs,2)+" V";$("outP").textContent="R total = "+fmt(rp,2)+" Ω";$("detailP").textContent="Arus total = "+fmt(V/rp,3)+" A · I₁ = "+fmt(V/a,3)+" A · I₂ = "+fmt(V/b,3)+" A";};
 ["sV","s1","s2"].forEach(id=>$(id).addEventListener("input",calcSeries));calcSeries();
 const voltage=()=>{const v=+$("vin").value,a=+$("vr1").value,b=+$("vr2").value;$("vout").textContent=(v>=0&&a>0&&b>0)?fmt(v*b/(a+b),3)+" V":"Input tidak valid";};
 ["vin","vr1","vr2"].forEach(id=>$(id).addEventListener("input",voltage));voltage();
 const colors=[["Hitam","#111111",0],["Cokelat","#7b4a24",1],["Merah","#d83a34",2],["Oranye","#f28a1c",3],["Kuning","#f2d21c",4],["Hijau","#2f9e4f",5],["Biru","#2a63d6",6],["Ungu","#8a3fc7",7],["Abu-abu","#8d8d8d",8],["Putih","#f2f2f2",9]];
 const multipliers=[...colors.slice(0,7).map(c=>({name:c[0]+" (×"+10**c[2]+")",value:c[2],color:c[1]})),{name:"Emas (×0,1)",value:-1,color:"#d4af37"},{name:"Perak (×0,01)",value:-2,color:"#c0c0c0"}];
 const tolerances=[{name:"Cokelat (±1%)",value:1,color:"#7b4a24"},{name:"Merah (±2%)",value:2,color:"#d83a34"},{name:"Emas (±5%)",value:5,color:"#d4af37"},{name:"Perak (±10%)",value:10,color:"#c0c0c0"}];
 function fillSelect(id,items,selected){const el=$(id);el.innerHTML=items.map((o,i)=>`<option value="${o.value}" ${o.value===selected?"selected":""}>${o.name}</option>`).join("");}
 fillSelect("bandSelect1",colors.map(c=>({name:c[0],value:c[2]})),1);fillSelect("bandSelect2",colors.map(c=>({name:c[0],value:c[2]})),0);fillSelect("bandSelect3",multipliers,2);fillSelect("bandSelect4",tolerances,5);
 function resistor(){const a=+$("bandSelect1").value,b=+$("bandSelect2").value,m=+$("bandSelect3").value,t=+$("bandSelect4").value;const value=(a*10+b)*10**m;const mult=multipliers.find(x=>x.value===m),tol=tolerances.find(x=>x.value===t);[$("band1"),$("band2"),$("band3"),$("band4")].forEach((el,i)=>el.setAttribute("fill",[colors[a][1],colors[b][1],mult.color,tol.color][i]));const name=value>=1e6?fmt(value/1e6,2)+" MΩ":value>=1e3?fmt(value/1e3,2)+" kΩ":fmt(value,2)+" Ω";$("colorValue").textContent=name+" ±"+t+"%";$("colorRange").textContent="Rentang perkiraan: "+fmt(value*(1-t/100),2)+" Ω sampai "+fmt(value*(1+t/100),2)+" Ω";}
 ["bandSelect1","bandSelect2","bandSelect3","bandSelect4"].forEach(id=>$(id).addEventListener("change",resistor));resistor();
}

})();
