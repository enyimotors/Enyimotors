/* Carga el catálogo desde data/productos.csv y data/motos.csv (ver README.md) */
const P=[];let CATS=[];const ENCARGO={};
const slug=s=>String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const motosList=()=>[...new Set(P.flatMap(p=>p.brand.split(" | ")))].filter(Boolean).sort((a,b)=>a.localeCompare(b,"es"));
function parseCSV(t){t=t.replace(/^\uFEFF/,"");const h=t.split(/\r?\n/)[0],d=(h.match(/;/g)||[]).length>(h.match(/,/g)||[]).length?";":",";const rows=[];let f="",r=[],q=false;
 for(let i=0;i<t.length;i++){const c=t[i];
  if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}
  else if(c==='"')q=true;else if(c===d){r.push(f);f=""}
  else if(c==="\n"){r.push(f.replace(/\r$/,""));f="";rows.push(r);r=[]}else f+=c}
 if(f||r.length){r.push(f);rows.push(r)}
 const k=rows.shift().map(x=>x.trim().toLowerCase());
 return rows.filter(r=>r.some(x=>x.trim())).map(r=>Object.fromEntries(k.map((n,i)=>[n,(r[i]||"").trim()])))}
const num=x=>+String(x||"").replace(/[^\d-]/g,"")||0;
/* variantes: "Acabado=Estándar:0|Tornasol:8000 / Talla=S|M|L"  (valor:incremento, grupos separados por " / ") */
const parseVar=s=>s?s.split("/").map(g=>{const[n,v]=g.split("=");return{name:(n||"").trim(),values:(v||"").split("|").map(x=>{const[a,b]=x.split(":");return{v:(a||"").trim(),inc:num(b)}}).filter(o=>o.v)}}).filter(o=>o.name&&o.values.length):[];
async function cargarCatalogo(){
 const get=async(u,k)=>window[k]||await(await fetch(u)).text();
 const pt=await get("data/productos.csv","CSV_PRODUCTOS"),mt=await get("data/motos.csv","CSV_MOTOS").catch(()=>"");
 if(mt)parseCSV(mt).forEach(m=>{if(/^s/i.test(m.bajo_encargo))ENCARGO[m.moto]=1});
 const seen={};
 parseCSV(pt).forEach(r=>{if(!r.codigo||!r.nombre||/^n/i.test(r.publicado)||seen[r.codigo])return;seen[r.codigo]=1;
  const motos=(r.moto||"").split("|").map(s=>s.trim()).filter(Boolean),enc=/^s/i.test(r.bajo_encargo)||motos.some(m=>ENCARGO[m]);
  P.push({id:r.codigo,ref:r.codigo,name:r.nombre,cats:(r.categoria||"Otros").split("|").map(s=>s.trim()),base:num(r.precio),desc:r.descripcion||"",moto:motos.join(" | "),brand:motos.join(" | ")||r.marca||"",models:motos,cc:"",options:parseVar(r.variantes),date:/^s/i.test(r.nuevo)?"2026-12-01":"2026-01-01",image:r.foto||"assets/productos/"+r.codigo+".jpg",specs:[],note:enc?"Solo bajo encargo. Requiere pago anticipado del 50%.":""})});
 const ORD=["Cascos","Guantes","Intercomunicadores","Accesorios del motociclista","Defensas y parrillas","Pecheras","Protectores","Sliders","Cúpulas","Lujos y acabados","Equipaje","Accesorios para motor"],o=n=>ORD.indexOf(n)<0?99:ORD.indexOf(n);
 CATS=[...new Set(P.flatMap(p=>p.cats))].sort((a,b)=>o(a)-o(b))}
