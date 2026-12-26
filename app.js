let data=null,place="centro",tab="ranking",fonte="consenso",detalheAberto=false;
let evo={dia:null,fonte:"icon",variavel:"temperatura",banda:"todas"},focal="weather.com";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct=v=>v==null?"—":Math.round(v*100)+"%";
const num=(v,d=1)=>v==null?"—":Number(v).toFixed(d).replace(".",",");
const horaFmt=t=>{const d=new Date(t);let h=d.getHours(),ap=h>=12?"PM":"AM";h=h%12||12;return h+" "+ap};
const quando=t=>t?new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"numeric",minute:"2-digit",hour12:true}):"";
const ceuNome=c=>["céu aberto","poucas nuvens","nublado","céu fechado"][c]||"céu sem dado";
const BANDAS=["0-3h","3-6h","6-12h","12-24h","1-2d","2-3d","3-5d","5-7d"];
const CORES_FONTE={"best_match":"#e0d264","gfs":"#f06464","ecmwf":"#5db2f0","icon":"#7dd87d","gem":"#b48ce0","yr.no":"#64d8cb","openweather":"#f0a35d","weatherapi":"#e06c9f","weather.com":"#ffffff","inmet":"#ffd166","cptec":"#8ecae6"};
const CORES=["#5db2f0","#f0a35d","#7dd87d","#e06c9f","#b48ce0","#e0d264","#64d8cb","#f06464"];
const COND={"clear":"céu aberto","sunny":"sol","cloudy":"nublado","mostly cloudy":"muito nublado",
"partly cloudy":"parcialmente nublado","few clouds":"poucas nuvens","scattered clouds":"nuvens esparsas",
"overcast":"céu fechado","light rain":"chuva leve","moderate rain":"chuva moderada","heavy rain":"chuva forte",
"rain":"chuva","drizzle":"garoa","thunderstorms":"trovoadas","thunderstorm":"trovoada",
"patchy rain nearby":"chuva irregular nas proximidades","patchy rain possible":"possibilidade de chuva irregular"};
function condPt(c){if(!c)return"";const k=String(c).trim().toLowerCase();return COND[k]||c}
function icone(cond,chuva){const c=String(cond||"").toLowerCase().replace(/sem chuva|fontes divergem na chuva|possibilidade de chuva[^,]*/g,"");
 if(chuva)return"🌧️";
 if(/^(chuva|rain|trovo|thunder|garoa|drizzle)/.test(c.trim()))return"🌧️";
 if(/aberto|clear|sunny|sol/.test(c))return"☀️";
 if(/poucas|parcial|partly|few|scattered/.test(c))return"🌤️";
 if(/fechado|overcast/.test(c))return"☁️";return"⛅"}
function fontesDisponiveis(){const L=(data.lugares||{})[place]||{};
 return["consenso",...Object.keys(L.fontes||{}).sort()]}
function nomeFonte(f){return f==="consenso"?"Consenso ponderado v1 provisória":f}
function melhor(campo){const f=(((data.placar_oficial||{})[place]||{})[campo])||{};
 const ent=Object.entries(f).filter(([,v])=>v.nota!=null&&!v.amostra_pequena).sort((x,y)=>y[1].nota-x[1].nota);
 return ent[0]||Object.entries(f).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0))[0]}
function cartao(rotulo,campo){const m=melhor(campo);
 if(!m)return`<div class="melhor"><div class="rot">${rotulo}</div><div class="fonte">acumulando</div></div>`;
 const[s,v]=m;return`<div class="melhor"><div class="rot">${rotulo}</div><div class="fonte">${esc(s)}</div>
 <div class="pts">${num(v.points)} de ${Math.round(v.total)} pts<br>${v.n} avaliações</div></div>`}
function posicaoFonte(f){const g=(((data.placar_oficial||{})[place]||{}).geral)||{};
 const ent=Object.entries(g).filter(([,v])=>!v.amostra_pequena).sort((x,y)=>y[1].nota-x[1].nota);
 const i=ent.findIndex(([s])=>s===f);return i<0?null:i+1}
function render(){
 const L=(data.lugares||{})[place]||{};
 $("when").textContent=data.gerado_em?"atualizado "+quando(data.gerado_em):"";
 const sel=$("fonte");const disp=fontesDisponiveis();
 if(!disp.includes(fonte))fonte="consenso";
 sel.innerHTML=disp.map(f=>`<option value="${esc(f)}" ${f===fonte?"selected":""}>${esc(nomeFonte(f))}</option>`).join("");
 const padrao=localStorage.getItem("fontePadrao")||"consenso";
 $("padrao").textContent=(fonte===padrao?"★":"☆")+" padrão";
 let a,horas,min,max,cond,detail;
 if(fonte==="consenso"){a=L.agora;horas=L.horas||[];min=L.min_hoje;max=L.max_hoje;
  if(a){cond=a.chuva_afirmada?"chuva":ceuNome(a.ceu_categoria)+(a.chuva_divergencia?", fontes divergem na chuva":", sem chuva");
   detail=`suporte de chuva ${pct(a.chuva_suporte)} · ${L.nuvens_pct==null?"":Math.round(L.nuvens_pct)+"% de nuvens · "}estimativa do consenso (consulta)`}
 }else{const F=(L.fontes||{})[fonte]||{};a=F.agora;horas=F.horas||[];min=F.min_hoje;max=F.max_hoje;
  if(a){cond=condPt(a.condition)||ceuNome(a.cloud_cover_pct==null?null:a.cloud_cover_pct<30?0:a.cloud_cover_pct<70?1:2);
   detail=[a.rain_chance_pct!=null?Math.round(a.rain_chance_pct)+"% de chuva":null,
    a.rain_mm!=null?num(a.rain_mm)+" mm":null,
    a.cloud_cover_pct!=null?Math.round(a.cloud_cover_pct)+"% de nuvens":null,
    a.humidity_pct!=null?Math.round(a.humidity_pct)+"% de umidade":null].filter(Boolean).join(" · ")}}
 if(!a||(a.temperatura_c??a.temperature_c)==null){
  $("agora").innerHTML=`<div class="vazio"><p>Aguardando a próxima coleta.</p></div>`;
  $("horas").innerHTML="";$("dia").textContent="";$("melhores").innerHTML="";$("detalhe").innerHTML="";
 }else{const temp=a.temperatura_c??a.temperature_c;
  const chuva=fonte==="consenso"?a.chuva_afirmada:(a.rain_chance_pct>=50||a.rain_mm>=0.1);
  $("agora").innerHTML=`<div class="agora"><div class="temp">${Math.round(temp)}<small>°</small></div>
   <div class="side"><div class="cond">${icone(cond,chuva)} ${esc(cond)}</div>
   <div class="minmax">mín <b>${min==null?"—":Math.round(min)+"°"}</b> · máx <b>${max==null?"—":Math.round(max)+"°"}</b> hoje</div>
   <div class="detail">${esc(detail||"")} · ${esc(nomeFonte(fonte))} · ${place==="centro"?"Centro":"Conquista"}</div></div></div>`;
  $("horas").innerHTML=horas.slice(0,6).map(h=>{const t=h.temperatura_c??h.temperature_c;
   const r=h.chuva_suporte!=null?pct(h.chuva_suporte):h.rain_chance_pct!=null?Math.round(h.rain_chance_pct)+"%":"—";
   return`<div class="hora"><div class="h">${horaFmt(h.target_at)}</div><div class="t">${t==null?"—":Math.round(t)+"°"}</div><div class="r">${r} chuva</div></div>`}).join("");
  $("dia").innerHTML=L.previsao_do_dia?`<b>Previsão para o dia</b> · ${esc(L.previsao_do_dia)}`:"";
  $("melhores").innerHTML=cartao("Melhor geral","geral")+cartao("Melhor em sensação","sensacao")+cartao("Melhor em chuva","chuva");
  const pos=fonte==="consenso"?null:posicaoFonte(fonte);
  const g=(((data.placar_oficial||{})[place]||{}).geral||{})[fonte];
  $("detalhe").innerHTML=`<div class="detalhe">
   <span>Coletado em ${quando((L.fontes||{})[fonte]?.coletado_em||L.coletado_em||data.gerado_em)}</span>
   ${pos?`<span>${pos}º no geral em ${place==="centro"?"Centro":"Conquista"}</span>`:""}
   ${g?`<span>${num(g.points)} de ${Math.round(g.total)} pts · ${g.n} avaliações</span>`:""}
   ${fonte==="consenso"&&a.fontes?`<span>Fontes: ${esc(a.fontes.join(", "))}</span>`:""}
   <span>Consenso v1 provisória (25/12/2026)</span></div>`;
 }
 const porTitulo=new Map();
 for(const x of(data.alertas_contexto||[])){const k=[x.title,x.source_label].join("|").toLowerCase();
  const atual=porTitulo.get(k);
  const fim=v=>Date.parse(v.valid_until||"")||0,ini=v=>Date.parse(v.issued_at||"")||0;
  if(!atual||fim(x)>fim(atual)||(fim(x)===fim(atual)&&ini(x)>ini(atual)))porTitulo.set(k,x)}
 const alertas=[...porTitulo.values()];
 $("alerta").innerHTML=alertas.map(x=>{const fonteA=String(x.source_label||"Defesa Civil").replace(/\s*\(contexto, não pontua\)\s*/g,"").trim();
  const periodo=[x.issued_at?"de "+quando(x.issued_at):"",x.valid_until?"até "+quando(x.valid_until):""].filter(Boolean).join(" ");
  const extra=[x.severity,x.instructions||x.instrucoes,x.body].filter(Boolean).join(" · ");
  return`<div class="alerta"${extra?` title="${esc(extra)}"`:""}>⚠️ <b>${esc(x.title||"Aviso de risco")}</b>${periodo?" "+esc(periodo):""} - ${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(fonteA)}</a>`:esc(fonteA)}</div>`}).join("");
 renderPainel();
}
function tabelaPlacar(placar,campo,titulo){
 const f=((placar||{})[place]||{})[campo]||{};
 const ent=Object.entries(f).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0));
 if(!ent.length)return"";
 return`<h2>${titulo}</h2>`+ent.map(([s,v],i)=>`<div class="linha"><span>${i+1}. <b>${esc(s)}</b>${v.amostra_pequena?' <span class="nota">amostra pequena</span>':""}</span>
  <span class="pts">${num(v.points)}/${Math.round(v.total)} pts · ${v.n} avaliações</span></div>
  <div class="bar"><i style="width:${Math.round((v.nota||0)*100)}%"></i></div>`).join("");
}
function renderRanking(){
 let h=tabelaPlacar(data.placar_oficial,"geral","Geral · sensação e chuva ×2")
  +tabelaPlacar(data.placar_oficial,"sensacao","Sensação · céu/sol")
  +tabelaPlacar(data.placar_oficial,"chuva","Chuva")
  +tabelaPlacar(data.placar_oficial,"temperatura","Temperatura · consulta");
 h+=tabelaPlacar(data.placar_contra_consenso,"geral","Contra o consenso · geral")
  +tabelaPlacar(data.placar_contra_consenso,"sensacao","Contra o consenso · sensação")
  +tabelaPlacar(data.placar_contra_consenso,"chuva","Contra o consenso · chuva");
 const focais=Object.keys(data.cabeca_a_cabeca||{});
 if(focais.length){if(!focais.includes(focal))focal=focais[0];
  const cc=data.cabeca_a_cabeca[focal]||{};
  h+=`<h2>Confronto no mesmo relógio</h2><label class="sel-linha">Fonte focal
   <select id="focal">${focais.map(f=>`<option ${f===focal?"selected":""}>${esc(f)}</option>`).join("")}</select></label>`
   +Object.entries(cc).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0)).map(([s,v],i)=>
    `<div class="linha"><span>${i+1}. <b>${esc(s)}</b></span><span class="pts">${num(v.points)}/${Math.round(v.total)} pts · ${v.n}</span></div>`).join("");
 }
 const est=((data.estratos_hora_do_dia||{})[place]||{});
 for(const campo of["sensacao","chuva"]){const ent=Object.entries(est[campo]||{})
   .sort((x,y)=>(y[1].nota_estratos||0)-(x[1].nota_estratos||0));
  if(ent.length)h+=`<h2>Faixas do dia · ${campo==="chuva"?"chuva":"sensação"}</h2>`+ent.map(([s,v])=>
   `<div class="linha"><span><b>${esc(s)}</b>${v.cobertura_parcial?' <span class="nota">cobertura parcial</span>':""}<br>
    <span class="nota">${["madrugada","manha","tarde","noite"].map(b=>`${b} ${v.estratos[b]?num(v.estratos[b].nota,3)+" ("+v.estratos[b].n+")":"—"}`).join(" · ")}</span></span>
    <span class="pts">${num(v.nota_estratos,3)}</span></div>`).join("");
 }
 const cob=Object.entries(data.ajuste_cobertura||{}).filter(([k])=>k.split("|")[1]===place);
 if(cob.length)h+=`<h2>Ajuste de cobertura</h2>`+cob.sort((x,y)=>(y[1].nota_ajustada||0)-(x[1].nota_ajustada||0))
  .map(([k,v])=>{const[s,,campo]=k.split("|");return`<div class="linha"><span><b>${esc(s)}</b> · ${esc(campo)}${v.esparsa?' <span class="nota">esparsa</span>':""}</span>
   <span class="pts">${num(v.nota,3)} → ${num(v.nota_ajustada,3)} · ${v.n}</span></div>`}).join("");
 const longo=Object.entries(data.longo_prazo||{}).filter(([k])=>k.split("|")[0]===place);
 if(longo.length){h+=`<h2>Longo prazo</h2>`;
  for(const banda of BANDAS.slice(4))for(const campo of["sensacao","chuva"]){
   const ent=longo.filter(([k])=>k.split("|")[1]===campo&&k.split("|")[2]===banda)
    .sort((x,y)=>(y[1].nota||0)-(x[1].nota||0));
   if(ent.length)h+=`<h3>${banda} · ${campo==="chuva"?"chuva":"sensação"}</h3>`+ent.map(([k,v])=>
    `<div class="linha"><span><b>${esc(k.split("|")[3])}</b>${v.acumulando?' <span class="nota">acumulando</span>':""}</span>
     <span class="pts">${num(v.points)}/${Math.round(v.total)} pts · ${v.n}</span></div>`).join("");
  }}
 for(const fonteN of["inmet","cptec"]){const nac=(data.nacionais||[]).filter(n=>n.source===fonteN).slice(-12);
  if(nac.length)h+=`<h2>${fonteN.toUpperCase()} · município inteiro</h2>`+nac.map(n=>
   `<div class="linha"><span>${esc(n.forecast_date)} ${esc(n.period||"")}<br><span class="nota">${esc(condPt(n.condition)||"")}</span></span>
    <span class="pts">${n.min_c??"—"}° / ${n.max_c??"—"}°${n.rain_chance_pct!=null?" · "+Math.round(n.rain_chance_pct)+"% chuva":""}</span></div>`).join("");
 }
 return h||`<div class="vazio"><p>Acumulando avaliações.</p></div>`;
}
function valorVar(row){return evo.variavel==="temperatura"?row[1]:evo.variavel==="chuva_chance"?row[2]:
 evo.variavel==="chuva_mm"?row[3]:row[4]}
function valorAconteceu(a){if(!a)return null;
 return evo.variavel==="temperatura"?a.temperatura_c:evo.variavel==="chuva_chance"?
 (a.chuva_suporte==null?null:a.chuva_suporte*100):evo.variavel==="chuva_mm"?null:
 (a.ceu_categoria==null?null:[10,50,95][a.ceu_categoria])}
function grafico(series,horas,ac){
 const pontos=[];for(const sr of series)for(const v of sr.valores)if(v!=null)pontos.push(v);
 for(const t of horas){const v=valorAconteceu(ac[t]);if(v!=null)pontos.push(v)}
 if(!pontos.length)return`<p class="nota">Sem dados nesta seleção.</p>`;
 const W=680,H=300,pl=44,pr=14,pt=16,pb=34;
 let lo=Math.min(...pontos),hi=Math.max(...pontos);
 if(evo.variavel==="chuva_chance"||evo.variavel==="nuvens"){lo=0;hi=100}
 else if(evo.variavel==="chuva_mm"){lo=0;hi=Math.max(hi,2)}
 else{const m=Math.max(1,(hi-lo)*.12);lo=Math.floor(lo-m);hi=Math.ceil(hi+m)}
 const X=i=>pl+i*(W-pl-pr)/23,Y=v=>pt+(hi-v)*(H-pt-pb)/(hi-lo||1);
 const unidade=evo.variavel==="temperatura"?"°":evo.variavel==="chuva_mm"?" mm":"%";
 let svg=`<div class="grafico-wrap"><svg class="grafico" viewBox="0 0 ${W} ${H}" role="img">`;
 for(let g=0;g<=4;g++){const v=lo+(hi-lo)*g/4,y=Y(v);
  svg+=`<line x1="${pl}" y1="${y}" x2="${W-pr}" y2="${y}" class="grade"/><text x="${pl-6}" y="${y+4}" class="eixo" text-anchor="end">${num(v,evo.variavel==="chuva_mm"?1:0)}${unidade}</text>`}
 horas.forEach((t,i)=>{if(i%3===0||i===23)svg+=`<text x="${X(i)}" y="${H-10}" class="eixo" text-anchor="middle">${horaFmt(t)}</text>`});
 horas.forEach((t,i)=>{if(ac[t]?.origem==="relato")svg+=`<line x1="${X(i)}" y1="${pt}" x2="${X(i)}" y2="${H-pb}" class="relato-linha"/><text x="${X(i)+4}" y="${pt+10}" class="relato-txt">relato</text>`});
 for(const sr of series){
  const pts=sr.valores.map((v,i)=>v==null?"":`${X(i)},${Y(v)}`).filter(Boolean).join(" ");
  if(pts)svg+=`<polyline points="${pts}" fill="none" stroke="${sr.cor}" stroke-width="2.2" stroke-linejoin="round"/>`;
  sr.valores.forEach((v,i)=>{if(v!=null)svg+=`<circle cx="${X(i)}" cy="${Y(v)}" r="2.6" fill="${sr.cor}"><title>${esc(sr.nome)} · ${horaFmt(horas[i])} · ${num(v,evo.variavel==="chuva_mm"?1:0)}${unidade}</title></circle>`});
 }
 const ptsAc=horas.map((t,i)=>{const v=valorAconteceu(ac[t]);return v==null?"":`${X(i)},${Y(v)}`}).filter(Boolean).join(" ");
 if(ptsAc)svg+=`<polyline points="${ptsAc}" fill="none" stroke="var(--text)" stroke-width="2.6" stroke-dasharray="2 5" stroke-linecap="round"/>`;
 svg+=`<line class="hover-linha" y1="${pt}" y2="${H-pb}" hidden/><rect class="hover-area" x="${pl}" y="${pt}" width="${W-pl-pr}" height="${H-pt-pb}" fill="transparent"/></svg><div class="tooltip" hidden></div></div>`;
 const legenda=`<div class="legenda">${series.map(sr=>`<span><i style="background:${sr.cor}"></i>${esc(sr.nome)}</span>`).join("")}<span><i class="aconteceu"></i>Aconteceu (relato quando há; sem relato, consenso assumido)</span></div>`;
 return svg+legenda;
}
function ligarHover(series,horas,ac){
 const wrap=document.querySelector(".grafico-wrap");if(!wrap)return;
 const svg=wrap.querySelector("svg"),tip=wrap.querySelector(".tooltip"),linha=wrap.querySelector(".hover-linha");
 const unidade=evo.variavel==="temperatura"?"°":evo.variavel==="chuva_mm"?" mm":"%";
 svg.addEventListener("mousemove",e=>{const r=svg.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*680;const i=Math.max(0,Math.min(23,Math.round((x-44)/(680-44-14)*23)));
  const px=44+i*(680-44-14)/23;linha.setAttribute("x1",px);linha.setAttribute("x2",px);linha.hidden=false;
  const va=valorAconteceu(ac[horas[i]]);
  tip.innerHTML=`<b>${horaFmt(horas[i])}</b>`+series.map(sr=>sr.valores[i]==null?"":`<br><i style="background:${sr.cor}"></i>${esc(sr.nome)}: ${num(sr.valores[i],evo.variavel==="chuva_mm"?1:0)}${unidade}`).join("")
   +(va!=null?`<br><i class="aconteceu"></i>aconteceu: ${num(va,evo.variavel==="chuva_mm"?1:0)}${unidade} (${ac[horas[i]]?.origem==="relato"?"relato":"consenso"})`:"");
  tip.hidden=false;tip.style.left=Math.min(72,i/23*100)+"%";});
 svg.addEventListener("mouseleave",()=>{tip.hidden=true;linha.hidden=true});
}
let hoverAtual=null;
function renderEvolucao(){
 const ev=data.evolucao||{};const dias=ev.dias||[];
 if(!dias.length)return`<div class="vazio"><p>Sem evolução ainda.</p></div>`;
 if(!evo.dia||!dias.includes(evo.dia))evo.dia=dias[Math.min(14,dias.length-1)];
 const fontesE=["todas",...Object.keys(((ev.series||{})[place])||{}),"inmet","cptec"];
 if(!fontesE.includes(evo.fonte))evo.fonte="todas";
 const idx=dias.indexOf(evo.dia);
 let h=`<h2>Previu × aconteceu</h2><div class="filtros">
  <span class="dia-sel"><button class="mini" id="evo-ant" ${idx<=0?"disabled":""}>‹ dia anterior</button>
  <label>Dia <input type="date" id="evo-dia" value="${evo.dia}" min="${dias[0]}" max="${dias[dias.length-1]}"></label>
  <button class="mini" id="evo-seg" ${idx>=dias.length-1?"disabled":""}>dia seguinte ›</button></span>
  <label>Lugar <select id="evo-lugar"><option value="centro" ${place==="centro"?"selected":""}>Centro</option><option value="conquista" ${place==="conquista"?"selected":""}>Conquista</option></select></label>
  <label>Fonte <select id="evo-fonte">${fontesE.map(f=>`<option value="${esc(f)}" ${f===evo.fonte?"selected":""}>${f==="todas"?"Todas juntas":esc(f)}</option>`).join("")}</select></label>
  <label>Variável <select id="evo-var">
   <option value="temperatura" ${evo.variavel==="temperatura"?"selected":""}>temperatura</option>
   <option value="chuva_chance" ${evo.variavel==="chuva_chance"?"selected":""}>chance de chuva</option>
   <option value="chuva_mm" ${evo.variavel==="chuva_mm"?"selected":""}>quantidade de chuva</option>
   <option value="nuvens" ${evo.variavel==="nuvens"?"selected":""}>nuvens</option></select></label>
  <label>Antecedência <select id="evo-banda"><option value="todas" ${evo.banda==="todas"?"selected":""}>todas</option>
   ${BANDAS.map(b=>`<option ${b===evo.banda?"selected":""}>${b}</option>`).join("")}</select></label></div>`;
 if(evo.fonte==="inmet"||evo.fonte==="cptec"){
  const nac=(data.nacionais||[]).filter(n=>n.source===evo.fonte&&n.forecast_date===evo.dia);
  const ac=Object.entries(((ev.aconteceu||{})[place])||{}).filter(([t])=>t.startsWith(evo.dia));
  const relato=ac.find(([,a])=>a.origem==="relato");
  h+=nac.length?nac.map(n=>`<div class="linha"><span>${esc(n.period||"dia")}<br><span class="nota">${esc(condPt(n.condition)||"")}</span></span>
   <span class="pts">${n.min_c??"—"}° / ${n.max_c??"—"}°</span></div>`).join(""):`<p class="nota">Sem previsão neste dia.</p>`;
  h+=`<p class="nota">Aconteceu: ${relato?"relato registrado":"consenso assumido"}.</p>`;
  hoverAtual=null;return h;
 }
 const horas=Array.from({length:24},(_,i)=>`${evo.dia}T${String(i).padStart(2,"0")}:00:00-03:00`);
 const ac=(ev.aconteceu||{})[place]||{};
 const bandas=evo.banda==="todas"?BANDAS:[evo.banda];
 let series=[],colunas=[];
 if(evo.fonte==="todas"){
  const fontes=Object.keys(((ev.series||{})[place])||{});
  for(const f of fontes){const serie=((ev.series||{})[place]||{})[f]||{};
   const valores=horas.map(t=>{for(const b of bandas){const r=(serie[b]||[]).find(r=>r[0]===t);if(r)return valorVar(r)}return null});
   if(valores.some(v=>v!=null)){series.push({nome:f,cor:CORES_FONTE[f]||"#ccc",valores});colunas.push(f)}}
 }else{
  const serie=((ev.series||{})[place]||{})[evo.fonte]||{};
  for(const b of bandas){const valores=horas.map(t=>{const r=(serie[b]||[]).find(r=>r[0]===t);return r?valorVar(r):null});
   if(valores.some(v=>v!=null)){series.push({nome:"Previu "+b+" antes",cor:CORES[BANDAS.indexOf(b)],valores});colunas.push(b)}}
 }
 h+=grafico(series,horas,ac);
 hoverAtual={series,horas,ac};
 h+=`<div class="tabela-wrap"><table><thead><tr><th>Hora</th>${colunas.map(c=>`<th>${esc(c)}</th>`).join("")}<th>Aconteceu</th></tr></thead><tbody>`
  +horas.map((t,i)=>{const a=ac[t];const va=valorAconteceu(a);
   return`<tr><td>${horaFmt(t)}</td>${series.map(sr=>`<td>${sr.valores[i]==null?"—":num(sr.valores[i],evo.variavel==="chuva_mm"?1:0)}</td>`).join("")}
   <td>${va==null?"—":num(va,evo.variavel==="chuva_mm"?1:0)}${a?` <span class="nota">${a.origem==="relato"?"relato":"consenso"}</span>`:""}</td></tr>`}).join("")
  +`</tbody></table></div>`;
 return h;
}
function renderRelatos(){
 const r=(data.relatos_resumo||{})[place]||{n:0,chuva:{},ceu:{},sensacao:{},por_dia:{}};
 const lista=(titulo,obj)=>Object.keys(obj||{}).length?`<h3>${titulo}</h3>`+
  Object.entries(obj).sort((x,y)=>y[1]-x[1]).map(([k,v])=>
  `<div class="linha"><span>${esc(k.replaceAll("_"," "))}</span><span class="pts">${v}</span></div>`).join(""):"";
 const dias=Object.entries(r.por_dia||{}).sort().slice(-14);
 return`<h2>Relatos · ${place==="centro"?"Centro":"Conquista"}</h2>
  <p><b>${r.n||0}</b> relatos${r.ultimo?", último em "+quando(r.ultimo):""}.</p>
  ${lista("Chuva",r.chuva)}${lista("Céu",r.ceu)}${lista("Sensação",r.sensacao)}
  ${dias.length?`<h3>Por dia</h3>`+dias.map(([d,n])=>`<div class="linha"><span>${esc(d)}</span><span class="pts">${n}</span></div>`).join(""):""}
  <div class="acoes"><a href="relatar.html?v=20261226f">Relatar o tempo onde estou</a></div>`;
}
function renderPainel(){
 const p=$("painel");
 p.innerHTML=tab==="ranking"?renderRanking():tab==="evolucao"?renderEvolucao():renderRelatos();
 const f=$("focal");if(f)f.onchange=()=>{focal=f.value;renderPainel()};
 const bind=(id,key)=>{const el=$(id);if(el)el.onchange=()=>{evo[key]=el.value;renderPainel()}};
 const diaEl=$("evo-dia");if(diaEl)diaEl.onchange=()=>{if(diaEl.value){evo.dia=diaEl.value;renderPainel()}};
 const ant=$("evo-ant"),seg=$("evo-seg");const diasEv=(data.evolucao||{}).dias||[];
 if(ant)ant.onclick=()=>{evo.dia=diasEv[diasEv.indexOf(evo.dia)-1];renderPainel()};
 if(seg)seg.onclick=()=>{evo.dia=diasEv[diasEv.indexOf(evo.dia)+1];renderPainel()};bind("evo-fonte","fonte");bind("evo-var","variavel");bind("evo-banda","banda");
 if(hoverAtual)ligarHover(hoverAtual.series,hoverAtual.horas,hoverAtual.ac);
 const lug=$("evo-lugar");if(lug)lug.onchange=()=>{place=lug.value;
  document.querySelectorAll("[data-place]").forEach(x=>x.classList.toggle("on",x.dataset.place===place));render()};
}
fetch("data/resumo.json",{cache:"no-store"}).then(r=>r.json()).then(d=>{data=d;
 place=(d.settings&&d.settings.lugar_padrao)||"centro";
 fonte=localStorage.getItem("fontePadrao")||"consenso";
 document.querySelectorAll("[data-place]").forEach(b=>b.classList.toggle("on",b.dataset.place===place));
 render();})
 .catch(()=>{data={lugares:{},placar_oficial:{}};render();});
document.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>{place=b.dataset.place;
 document.querySelectorAll("[data-place]").forEach(x=>x.classList.toggle("on",x===b));render();});
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;
 document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("on",x===b));renderPainel();});
$("fonte").onchange=()=>{fonte=$("fonte").value;render()};
$("padrao").onclick=()=>{localStorage.setItem("fontePadrao",fonte);render()};
$("detalhe-btn").onclick=()=>{detalheAberto=!detalheAberto;$("detalhe").hidden=!detalheAberto;
 $("detalhe-btn").textContent=(detalheAberto?"▾":"▸")+" Detalhe"};
