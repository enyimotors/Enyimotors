const mt=s=>String(s).replace(/ \| /g," / ");
/* ===== UTILIDADES ===== */
const $=s=>document.querySelector(s),COP=n=>new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(n).replace(/\s/g," ");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const st={lim:48,view:"home",pid:null,q:"",cat:"",brand:"",min:"",max:"",stock:"",sort:"rel",sel:{},qty:1};
let cart=[];try{cart=JSON.parse(localStorage.getItem("enyi_cart")||"[]")}catch(e){cart=[]}
const save=()=>{try{localStorage.setItem("enyi_cart",JSON.stringify(cart))}catch(e){}};
/* ===== LÓGICA DE VARIANTES ===== */
const findCombo=(p,sel)=>p.combos&&p.combos.find(c=>Object.keys(c.sel).every(k=>sel[k]===c.sel[k])&&Object.keys(sel).length===Object.keys(c.sel).length);
function priceOf(p,sel){const cb=findCombo(p,sel);
 if(cb&&typeof cb.price==="number")return{price:cb.price,inc:cb.price-p.base};
 let inc=cb&&cb.inc?cb.inc:0;
 if(!(cb&&cb.inc!==undefined))p.options.forEach(o=>{const v=o.values.find(x=>x.v===sel[o.name]);if(v&&v.inc)inc+=v.inc});
 return{price:p.base+inc,inc}}
function okSel(p,sel){ // disponibilidad de una selección completa
 if(p.options.some(o=>!sel[o.name]))return false;
 const cb=findCombo(p,sel);if(p.combos)return !!cb&&cb.stock!==0;
 return p.options.every(o=>o.values.find(x=>x.v===sel[o.name]).available!==false)}
function valueOk(p,o,v){ // ¿el valor v puede dar alguna combinación válida con la selección actual?
 const t={...st.sel,[o.name]:v};
 if(p.combos)return p.combos.some(c=>c.stock!==0&&Object.keys(t).every(k=>c.sel[k]===undefined||c.sel[k]===t[k]));
 return o.values.find(x=>x.v===v).available!==false}
const minPrice=p=>{let m=Infinity;const all=p.combos?p.combos.filter(c=>c.stock!==0).map(c=>c.sel):combos(p);all.forEach(s=>{m=Math.min(m,priceOf(p,s).price)});return m===Infinity?p.base:m};
function combos(p){let r=[{}];p.options.forEach(o=>{r=r.flatMap(x=>o.values.filter(v=>v.available!==false).map(v=>({...x,[o.name]:v.v})))});return r}
const hasStockInfo=p=>!!p.combos&&p.combos.some(c=>c.stock!==undefined)||p.options.some(o=>o.values.some(v=>v.available!==undefined));
/* ===== VISTAS ===== */
const PH='<span>Foto próximamente</span>';
const media=(p,sel)=>{const base=p.image.replace(/\.\w+$/,""),c=[];
 if(sel)p.options.forEach(o=>{const v=o.values.find(x=>x.v===sel[o.name]);if(v&&o.values.length>1)c.push(base+"-"+slug(v.v)+".jpg")});
 if(p.image!==base+".jpg")c.push(p.image);["jpg","png","webp"].forEach(e=>c.push(base+"."+e));
 const u=[...new Set(c)];
 return `<div class="img"><img loading="lazy" data-p="1" src="${esc(u[0])}" data-fb="${esc(u.slice(1).join("|"))}" alt="${esc(p.name)}"></div>`};
function chipsHTML(p,idp){return p.options.map(o=>`<div role="group" aria-label="${esc(o.name)}"><span class="lab">${esc(o.name)}${st.sel[o.name]?": <b>"+esc(st.sel[o.name])+"</b>":""}</span><div class="chips">${o.values.map(v=>`<button class="chip" data-o="${esc(o.name)}" data-v="${esc(v.v)}" aria-pressed="${st.sel[o.name]===v.v}" ${valueOk(p,o,v.v)?"":"disabled"}>${esc(v.v)}${v.inc?` <small class="mu">+${COP(v.inc)}</small>`:""}</button>`).join("")}</div></div>`).join("")}
function card(p){const lp=p.options.length&&!Object.keys(st.sel).length;return `<article class="card">${media(p)}<div class="cb"><span class="tag">${esc(p.cats[0])}</span><h3>${esc(p.name)}</h3><div class="mu">${esc((p.moto?"Para "+mt(p.moto):(p.brand||""))+" · "+p.ref)}</div>
<div class="pr">${p.base<=0?"Precio por confirmar":(p.options.length?"Desde ":"")+COP(minPrice(p))}</div>
<div class="row"><button class="btn o" data-view="${p.id}">Ver producto</button><button class="btn" data-view="${p.id}">${p.options.length?"Elegir opciones":"Ver y agregar"}</button></div></div></article>`}
function filtered(){let r=P.filter(p=>{const hay=[p.name,p.desc,p.brand,p.cc,...p.cats,...p.models,...p.options.flatMap(o=>o.values.map(v=>v.v))].join(" ").toLowerCase();
 if(st.q&&!st.q.toLowerCase().split(/\s+/).every(w=>hay.includes(w)))return false;
 if(st.cat&&!p.cats.includes(st.cat))return false;if(st.brand&&!p.brand.split(" | ").includes(st.brand))return false;
 const mp=minPrice(p);if(st.min!==""&&mp<+st.min)return false;if(st.max!==""&&mp>+st.max)return false;
 if(st.stock&&!(p.combos?p.combos.some(c=>c.stock!==0):combos(p).length))return false;return true});
 if(st.sort==="asc")r.sort((a,b)=>(minPrice(a)||1e12)-(minPrice(b)||1e12));if(st.sort==="desc")r.sort((a,b)=>minPrice(b)-minPrice(a));if(st.sort==="new")r.sort((a,b)=>b.date.localeCompare(a.date));return r}
function render(){const a=$("#app");window.scrollTo(0,0);
 if(st.view==="home")a.innerHTML=`<section class="hero"><h1>Equipa tu moto. Marca la diferencia.</h1><p>Accesorios, cascos y complementos para tu motocicleta. Elige tus opciones, arma el pedido y envíalo por WhatsApp.</p><button class="btn" data-go="cat">Explorar catálogo</button></section>
<section class="sec"><h2>Busca por tu moto</h2><div style="max-width:420px"><select id="hm" aria-label="Elige tu moto"><option value="">Elige tu moto…</option>${motosList().map(m=>`<option>${esc(m)}</option>`).join("")}</select></div></section>
<section class="sec"><h2>Categorías</h2><div class="cats">${CATS.slice(0,8).map(c=>`<button class="cat" data-go="cat" data-c="${c}">${c}</button>`).join("")}</div></section>
<section class="sec"><h2>Productos destacados</h2><div class="grid">${P.slice(0,3).map(card).join("")}</div></section>
<section class="sec"><h2>Novedades</h2><div class="grid">${[...P].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3).map(card).join("")}</div></section>
<section class="sec"><h2>Quiénes somos</h2><p class="mu" style="font-size:17px;max-width:60em">${esc(CONFIG.quienes)}</p><div class="why" style="margin-top:16px"><div><b>${CONFIG.anos}</b>Años de experiencia</div><div><b>+${P.length}</b>Referencias en catálogo</div><div><b>${CONFIG.garantia}</b>Garantía en tus compras</div></div></section>
<section class="sec"><h2>Por qué comprar en ENYI MOTORS</h2><div class="why"><div><b>Catálogo claro</b>Opciones y precios visibles antes de pedir.</div><div><b>Pedido directo</b>Tu selección llega a la tienda por WhatsApp.</div><div><b>Confirmación personal</b>La tienda confirma disponibilidad, envío y pago.</div></div></section>`;
 else if(st.view==="cat"){const r=filtered(),brands=motosList();
  a.innerHTML=`<section class="sec"><h2>Catálogo</h2><div class="filters">
<div><label class="lab" for="fc">Categoría</label><select id="fc"><option value="">Todas</option>${CATS.map(c=>`<option ${st.cat===c?"selected":""}>${c}</option>`).join("")}</select></div>
<div><label class="lab" for="fb">Moto o marca</label><select id="fb"><option value="">Todas</option>${brands.map(c=>`<option ${st.brand===c?"selected":""}>${esc(c)}</option>`).join("")}</select></div>
<div><label class="lab" for="fmin">Precio mínimo</label><input id="fmin" type="number" inputmode="numeric" min="0" value="${st.min}"></div>
<div><label class="lab" for="fmax">Precio máximo</label><input id="fmax" type="number" inputmode="numeric" min="0" value="${st.max}"></div>
<div><label class="lab" for="fs">Disponibilidad</label><select id="fs"><option value="">Todas</option><option value="1" ${st.stock?"selected":""}>Con existencias</option></select></div>
<div><label class="lab" for="fo">Ordenar</label><select id="fo">${[["rel","Relevancia"],["asc","Precio: menor a mayor"],["desc","Precio: mayor a menor"],["new","Más recientes"]].map(x=>`<option value="${x[0]}" ${st.sort===x[0]?"selected":""}>${x[1]}</option>`).join("")}</select></div></div>
<p class="mu">${r.length} producto(s) <button class="btn o" id="clr" style="min-height:36px;padding:4px 12px;margin-left:8px">Limpiar filtros</button></p>
${r.length?`<div class="grid">${r.slice(0,st.lim).map(card).join("")}</div>${r.length>st.lim?`<div style="text-align:center;margin-top:20px"><button class="btn o" id="more">Ver más (${r.length-st.lim} restantes)</button></div>`:""}`:`<div class="empty"><b>No encontramos productos con esos filtros.</b><br>Prueba con otra palabra o limpia los filtros.</div>`}</section>`}
 else if(st.view==="prod")pview(a);
 else if(st.view==="contact")a.innerHTML=`<section class="sec"><h2>Contacto</h2><p class="mu">Escríbenos por WhatsApp para consultar disponibilidad, envíos y formas de pago.</p>${contactHTML()}<button class="btn" data-wa="1">Escribir por WhatsApp</button></section>${condHTML()}`}
const condHTML=()=>`<section class="sec"><h2>Condiciones de compra</h2>${CONFIG.condiciones.map(b=>`<h3 style="margin:18px 0 8px">${esc(b.t)}</h3>${b.x.map(l=>`<p class="mu" style="margin:4px 0">${esc(l)}</p>`).join("")}`).join("")}</section>`;
const contactHTML=()=>{const c=CONFIG.contacto,l=[["Teléfono / WhatsApp",c.telefono],["Instagram",c.instagram],["TikTok",c.tiktok],["Correo",c.correo],["Dirección",c.direccion],["Horario",c.horario],["Políticas de entrega y cambios",c.politicas]];return l.map(x=>`<p><b>${x[0]}:</b> ${x[1]?esc(x[1]):'<span class="mu">Pendiente de configurar</span>'}</p>`).join("")};
function pview(a){const p=P.find(x=>x.id===st.pid);if(!p)return;const full=p.options.every(o=>st.sel[o.name]),ok=okSel(p,st.sel),pr=full?priceOf(p,st.sel):null;
 const rel=P.filter(x=>x.id!==p.id&&x.cats.some(c=>p.cats.includes(c))).slice(0,3);
 a.innerHTML=`<div class="pd"><div>${media(p,st.sel)}</div><div style="display:grid;gap:14px;align-content:start"><button class="btn o" data-go="cat" style="justify-self:start">← Volver al catálogo</button><span class="tag" style="justify-self:start">${p.cats.map(esc).join(" · ")}</span><h1>${esc(p.name)}</h1>${p.desc?`<p class="mu">${esc(p.desc)}</p>`:""}${p.note?`<div class="warn">${esc(p.note)}</div>`:""}
${chipsHTML(p,p.id)}
<div class="mu">${p.moto?"Compatible con":"Marca"}: ${esc(mt(p.brand))}${p.cc?" · Cilindraje: "+esc(p.cc)+" cc":""}${p.ref?"<br>Ref.: "+esc(p.ref):""}</div>
${p.moto?`<div class="warn">Este accesorio está listado para la motocicleta indicada. Si tienes dudas sobre tu modelo o año, confirma con la tienda antes de comprar.</div>`:""}
${p.specs.length?`<ul class="mu">${p.specs.map(s=>`<li>${esc(s)}</li>`).join("")}</ul>`:""}
<div class="stick"><div class="pr" id="pp">${p.base<=0?"Precio por confirmar":full?COP(pr.price):"Desde "+COP(minPrice(p))}</div><div class="mu">${p.base<=0?"Consulta el precio y la disponibilidad por WhatsApp.":full?(pr.inc?`Base ${COP(p.base)} ${pr.inc>0?"+":"−"} ${COP(Math.abs(pr.inc))} por opciones`:`Precio base ${COP(p.base)}`):"Selecciona "+p.options.filter(o=>!st.sel[o.name]).map(o=>o.name.toLowerCase()).join(" y ")}</div>
<div class="err" id="er" role="alert"></div>
${p.base>0?`<div class="row" style="align-items:center"><div class="qty" style="flex:0 0 auto"><button data-q="-1" aria-label="Menos">−</button><span>${st.qty}</span><button data-q="1" aria-label="Más">+</button></div><button class="btn" id="add">Agregar al carrito</button></div>`:""}
<button class="btn o" id="pwa" style="width:100%;margin-top:8px">Consultar por WhatsApp</button></div></div></div>
${rel.length?`<section class="sec"><h2>Productos relacionados</h2><div class="grid">${rel.map(card).join("")}</div></section>`:""}`}
/* ===== CARRITO ===== */
const key=(id,sel)=>id+"|"+Object.keys(sel).sort().map(k=>k+"="+sel[k]).join(";");
function addToCart(p){if(p.base<=0){$("#er").textContent="Este producto no tiene precio publicado. Consúltalo por WhatsApp.";return}const miss=p.options.filter(o=>!st.sel[o.name]);
 if(miss.length){$("#er").textContent="Falta elegir: "+miss.map(o=>o.name.toLowerCase()).join(", ")+".";return}
 if(!okSel(p,st.sel)){$("#er").textContent="Esa combinación no está disponible.";return}
 const k=key(p.id,st.sel),l=cart.find(x=>x.k===k);if(l)l.qty+=st.qty;else cart.push({k,id:p.id,sel:{...st.sel},qty:st.qty});
 save();updCart();toast("Agregado al carrito");}
function line(l){const p=P.find(x=>x.id===l.id);if(!p)return null;const pr=priceOf(p,l.sel);return{p,unit:pr.price,inc:pr.inc,sub:pr.price*l.qty,valid:okSel(p,l.sel)}}
function updCart(){$("#cc").textContent=cart.reduce((s,l)=>s+l.qty,0);const el=$("#cl"),f=$("#cf");
 cart=cart.filter(l=>line(l));const ls=cart.map(l=>({l,...line(l)})),tot=ls.reduce((s,x)=>s+x.sub,0);
 el.innerHTML=ls.length?ls.map(x=>`<div class="li"><b>${esc(x.p.name)}</b><div class="mu">${esc((x.p.brand?(x.p.moto?"Para ":"")+mt(x.p.brand)+" · ":"")+x.p.ref)}</div>${Object.entries(x.l.sel).map(([k,v])=>`<div class="mu">${esc(k)}: ${esc(v)}</div>`).join("")}${x.inc?`<div class="mu">Incremento aplicado: ${COP(x.inc)}</div>`:""}${x.valid?"":`<div class="err">Esta opción ya no está disponible. Elimínala.</div>`}
<div class="mu">Unitario: ${COP(x.unit)}</div><div style="display:flex;justify-content:space-between;align-items:center"><div class="qty"><button data-cq="${esc(x.l.k)}" data-d="-1" aria-label="Menos">−</button><span>${x.l.qty}</span><button data-cq="${esc(x.l.k)}" data-d="1" aria-label="Más">+</button></div><b>${COP(x.sub)}</b><button class="btn o" data-rm="${esc(x.l.k)}" style="min-height:36px;padding:4px 10px">Eliminar</button></div></div>`).join(""):`<div class="empty">Tu carrito está vacío.<br>Agrega productos desde el catálogo.</div>`;
 f.innerHTML=ls.length?`${CONFIG.whatsapp?"":`<div class="warn">El número de WhatsApp de la tienda no está configurado. No se puede enviar el pedido todavía.</div>`}<div class="tot"><span>Total</span><span>${COP(tot)}</span></div><p class="mu" style="margin:0 0 8px">El pedido se envía como solicitud. La disponibilidad final, el envío y el pago se confirman con la tienda.</p><button class="btn" id="send" style="width:100%">Finalizar pedido por WhatsApp</button><button class="btn o" id="cont" style="width:100%;margin-top:8px">Continuar comprando</button>`:`<button class="btn o" id="cont" style="width:100%">Continuar comprando</button>`}
function waLink(text){const n=String(CONFIG.whatsapp||"").replace(/\D/g,"");if(n.length<8)return null;return `https://wa.me/${n}?text=${encodeURIComponent(text)}`}
function openWA(text){const u=waLink(text);if(!u){toast("Configura el número de WhatsApp (CONFIG.whatsapp)");return}window.open(u,"_blank","noopener")}
function order(){const ls=cart.map(l=>({l,...line(l)}));if(!ls.length)return;
 const bad=ls.find(x=>!x.valid||x.p.options.some(o=>!x.l.sel[o.name]));if(bad){toast("Revisa tu carrito: hay opciones no válidas");return}
 const total=ls.reduce((s,x)=>s+x.sub,0);if(total!==ls.reduce((s,x)=>s+x.unit*x.l.qty,0)){toast("El total no coincide");return}
 let m="Hola, ENYI MOTORS. Quiero realizar el siguiente pedido:\n\nPRODUCTOS SOLICITADOS\n";
 ls.forEach((x,i)=>{m+=`${i+1}. ${x.p.name}\n   - Código: ${x.p.ref}\n`+(x.p.brand?`   - ${x.p.moto?"Moto compatible":"Marca"}: ${mt(x.p.brand)}\n`:"")+Object.entries(x.l.sel).map(([k,v])=>`   - ${k}: ${v}\n`).join("")+(x.p.note?`   - Nota: ${x.p.note}\n`:"")+`   - Precio unitario: ${COP(x.unit)}\n   - Cantidad: ${x.l.qty}\n   - Subtotal: ${COP(x.sub)}\n`});
 m+=`\nTOTAL DEL PEDIDO: ${COP(total)}\n\nPor favor, confírmenme la disponibilidad, el costo de envío y los detalles para completar la compra.\n¡Muchas gracias!`;openWA(m)}
function toast(t){const e=document.createElement("div");e.className="toast";e.setAttribute("role","status");e.textContent=t;document.body.appendChild(e);setTimeout(()=>e.remove(),2200)}
const drawer=o=>{$("#dr").classList.toggle("on",o);$("#sh").classList.toggle("on",o)};
function go(v,c){st.view=v;st.lim=48;if(v==="cat"&&c!==undefined)st.cat=c||"";if(v==="cat"&&c===undefined&&!st.keep)st.cat="";$("#mn").hidden=true;render()}
/* ===== EVENTOS ===== */
document.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;
 if(t.dataset.go){if(t.dataset.go==="cat")st.brand=t.dataset.m||"";go(t.dataset.go,t.dataset.c);return}
 if(t.dataset.view){st.pid=t.dataset.view;st.sel={};st.qty=1;const p=P.find(x=>x.id===st.pid);if(p&&p.options.length===1)st.sel[p.options[0].name]=p.options[0].values[0].v;go("prod");return}
 if(t.dataset.o){const p=P.find(x=>x.id===st.pid);st.sel[t.dataset.o]=t.dataset.v;
  // si la combinación completa quedó inválida, limpiar las otras selecciones incompatibles
  p.options.forEach(o=>{if(o.name!==t.dataset.o&&st.sel[o.name]&&!valueOk(p,o,st.sel[o.name]))delete st.sel[o.name]});
  const sc=window.scrollY;render();window.scrollTo(0,sc);return}
 if(t.dataset.q){st.qty=Math.max(1,Math.min(99,st.qty+ +t.dataset.q));const sc=window.scrollY;render();window.scrollTo(0,sc);return}
 if(t.id==="add"){addToCart(P.find(x=>x.id===st.pid));return}
 if(t.id==="pwa"){const p=P.find(x=>x.id===st.pid);openWA(`Hola, ENYI MOTORS. Quiero consultar por: ${p.name} (Código: ${p.ref})${p.brand?`\n- ${p.moto?"Moto compatible":"Marca"}: ${mt(p.brand)}`:""}${Object.entries(st.sel).map(([k,v])=>`\n- ${k}: ${v}`).join("")}\n¿Me confirman disponibilidad y precio?`);return}
 if(t.dataset.wa||t.id==="hw"||t.id==="fw"){openWA("Hola, ENYI MOTORS. Quisiera más información sobre sus productos.");return}
 if(t.id==="cb"){updCart();drawer(true);return}if(t.id==="cx"||t.id==="cont"){drawer(false);if(t.id==="cont")go("cat");return}
 if(t.id==="send"){order();return}if(t.id==="bg"){$("#mn").hidden=!$("#mn").hidden;return}
 if(t.id==="more"){st.lim+=48;const sc=window.scrollY;render();window.scrollTo(0,sc);return}
 if(t.id==="clr"){Object.assign(st,{lim:48,q:"",cat:"",brand:"",min:"",max:"",stock:"",sort:"rel"});$("#q").value=$("#q2").value="";render();return}
 if(t.dataset.cq){const l=cart.find(x=>x.k===t.dataset.cq);l.qty=Math.max(1,Math.min(99,l.qty+ +t.dataset.d));save();updCart();return}
 if(t.dataset.rm){cart=cart.filter(x=>x.k!==t.dataset.rm);save();updCart()}});
$("#sh").onclick=()=>drawer(false);
document.addEventListener("keydown",e=>{if(e.key==="Escape")drawer(false)});
document.addEventListener("change",e=>{if(e.target.id==="hm"){st.brand=e.target.value;go("cat");return}st.lim=48;const m={fc:"cat",fb:"brand",fmin:"min",fmax:"max",fs:"stock",fo:"sort"}[e.target.id];if(m){st[m]=e.target.value;render()}});
function srch(v){st.q=v;$("#q").value=$("#q2").value=v;if(st.view!=="cat"){st.view="cat";st.cat=""}render()}
let tm;["#q","#q2"].forEach(s=>$(s).addEventListener("input",e=>{clearTimeout(tm);const v=e.target.value;tm=setTimeout(()=>{srch(v);$(s).focus()},300)}));
$("#ft").innerHTML=`<div><b>ENYI MOTORS</b><br>${esc(CONFIG.eslogan)}</div><div><b>Contacto</b>${contactHTML()}</div><div><b>Enlaces</b><br>Catálogo · Cascos · Protectores<br>Dominio: pendiente de configurar</div>`;
cargarCatalogo().then(()=>{render();updCart()}).catch(()=>{$("#app").innerHTML='<div class="empty" style="margin:40px 0"><b>No se pudo cargar el catálogo.</b><br>Abre la carpeta con Live Server (no con doble clic) y revisa que exista data/productos.csv.</div>'});

document.addEventListener("error",e=>{const el=e.target;if(!el||el.tagName!=="IMG"||el.dataset.p===undefined)return;const fb=(el.dataset.fb||"").split("|").filter(Boolean);if(fb.length){el.dataset.fb=fb.slice(1).join("|");el.src=fb[0]}else if(el.parentNode)el.parentNode.innerHTML=PH},true);
