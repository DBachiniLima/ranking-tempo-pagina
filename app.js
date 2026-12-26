
let data=null,place="centro",tab="ranking";
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct=v=>v==null?"—":Math.round(v*100)+"%";
const horaFmt=t=>{const d=new Date(t);let h=d.getHours(),ap=h>=12?"PM":"AM";h=h%12||12;return h+" "+ap};
const quando=t=>t?new Date(t).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"numeric",minute:"2-digit",hour12:true}):"";
const ceuNome=c=>["céu aberto","poucas nuvens","nublado","céu fechado"][c]||"céu sem dado";
const icone=a=>a.chuva_afirmada?"🌧️":a.ceu_categoria===0?"☀️":a.ceu_categoria===1?"🌤️":a.ceu_categoria===2?"⛅":"☁️";
function melhor(campo){
  const f=(((data.placar_oficial||{})[place]||{})[campo])||{};
  const ent=Object.entries(f).filter(([,v])=>v.nota!=null&&!v.amostra_pequena)
    .sort((x,y)=>y[1].nota-x[1].nota);
  return ent[0]||Object.entries(f).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0))[0];
}
function cartao(rotulo,campo,sub){
  const m=melhor(campo);
  if(!m)return `<div class="melhor"><div class="rot">${rotulo}</div><div class="fonte">acumulando</div><div class="pts">${sub}</div></div>`;
  const[s,v]=m;
  return `<div class="melhor"><div class="rot">${rotulo}</div><div class="fonte">${esc(s)}</div>
  <div class="pts">${v.points.toFixed(1).replace(".",",")} de ${Math.round(v.total)} pts<br>${v.n} avaliações</div></div>`;
}
function render(){
  const L=(data.lugares||{})[place]||{},a=L.agora||null;
  $("when").textContent=data.gerado_em?"atualizado "+quando(data.gerado_em):"";
  if(!a||a.temperatura_c==null){
    $("agora").innerHTML=`<div class="vazio"><div class="big">🌦️</div>
      <p><b>Aguardando a próxima coleta.</b><br>A coleta roda de hora em hora no GitHub;
      assim que o resumo novo chegar, temperatura, próximas horas e placar aparecem aqui.</p></div>`;
    $("horas").innerHTML="";$("dia").textContent="";$("melhores").innerHTML="";
  }else{
    const cond=a.chuva_afirmada?"chuva":ceuNome(a.ceu_categoria)+(a.chuva_divergencia?", fontes divergem na chuva":", sem chuva");
    $("agora").innerHTML=`<div class="agora"><div class="temp">${Math.round(a.temperatura_c)}<small>°</small></div>
      <div class="side"><div class="cond">${icone(a)} ${esc(cond)}</div>
      <div class="minmax">mín <b>${L.min_hoje==null?"—":Math.round(L.min_hoje)+"°"}</b> · máx <b>${L.max_hoje==null?"—":Math.round(L.max_hoje)+"°"}</b> hoje</div>
      <div class="detail">suporte de chuva ${pct(a.chuva_suporte)} · ${L.nuvens_pct==null?"":Math.round(L.nuvens_pct)+"% de nuvens · "}consenso ponderado v1 provisória, temperatura é estimativa de consulta</div>
      </div></div>`;
    $("horas").innerHTML=(L.horas||[]).slice(0,6).map(h=>
      `<div class="hora"><div class="h">${horaFmt(h.target_at)}</div>
       <div class="t">${h.temperatura_c==null?"—":Math.round(h.temperatura_c)+"°"}</div>
       <div class="r">${pct(h.chuva_suporte)} chuva</div></div>`).join("");
    $("dia").innerHTML=L.previsao_do_dia?`<b>Previsão para o dia</b> · ${esc(L.previsao_do_dia)}`:"";
    $("melhores").innerHTML=cartao("Melhor geral","geral","sensação e chuva ×2")
      +cartao("Melhor em sensação","sensacao","céu e sol")
      +cartao("Melhor em chuva","chuva","previsão de chuva");
  }
  const alertasVistos=new Set();
  const alertas=(data.alertas_contexto||[]).filter(x=>{
    const chave=[x.title,x.body,x.source_label].map(v=>String(v||"").trim().replace(/\s+/g," ").toLowerCase()).join("|");
    if(alertasVistos.has(chave))return false;
    alertasVistos.add(chave);return true;});
  $("alerta").innerHTML=alertas.map(x=>{
    const fonte=String(x.source_label||"Defesa Civil").replace(/\s*\(contexto, não pontua\)\s*/g,"").trim();
    const corpo=String(x.body||"").trim();
    const periodo=[x.issued_at?"de "+quando(x.issued_at):"",x.valid_until?"até "+quando(x.valid_until):""]
      .filter(Boolean).join(" ");
    const extra=[x.severity,x.instructions||x.instrucoes,corpo&&corpo.toLowerCase()!==String(x.title||"").trim().toLowerCase()?corpo:""].filter(Boolean).join(" · ");
    const linha=`⚠️ <b>${esc(x.title||"Aviso de risco")}</b>${periodo?" "+esc(periodo):""} - ${x.url?`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(fonte)}</a>`:esc(fonte)}`;
    return `<div class="alerta"${extra?` title="${esc(extra)}"`:""}>${linha}</div>`;
  }).join("");
  renderPainel();
  $("rodape").textContent="Coleta horária no GitHub Actions, banco no Turso. Placar oficial só contra os relatos do Diego; sem texto de relato nesta página.";
}
function listaPlacar(campo,titulo){
  const f=(((data.placar_oficial||{})[place]||{})[campo])||{};
  const ent=Object.entries(f).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0));
  if(!ent.length)return "";
  return `<h2>${titulo}</h2>`+ent.map(([s,v])=>
   `<div class="linha"><span><b>${esc(s)}</b>${v.amostra_pequena?' <span class="nota">amostra pequena</span>':""}</span>
    <span class="pts">${v.points.toFixed(1).replace(".",",")}/${Math.round(v.total)} pts · ${v.n} avaliações</span></div>
    <div class="bar"><i style="width:${Math.round((v.nota||0)*100)}%"></i></div>`).join("");
}
function renderPainel(){
  const p=$("painel");
  if(tab==="ranking"){
    const nac=(data.nacionais||[]).slice(0,8).map(n=>
      `<div class="linha"><span><b>${esc(String(n.source).toUpperCase())}</b> ${esc(n.forecast_date)} ${esc(n.period||"")}<br>
       <span class="nota">${esc(n.condition||"")}</span></span>
       <span class="pts">${n.min_c??"—"}° / ${n.max_c??"—"}°</span></div>`).join("");
    p.innerHTML=(listaPlacar("geral","Geral · sensação e chuva ×2")
      +listaPlacar("sensacao","Sensação · céu e sol")
      +listaPlacar("chuva","Chuva")
      +(nac?`<h2>INMET e CPTEC · município inteiro, separados</h2>${nac}`:""))
      ||`<div class="vazio"><p>Acumulando avaliações contra relatos.</p></div>`;
  }else if(tab==="evolucao"){
    const hs=((data.lugares||{})[place]||{}).horas||[];
    if(hs.length<2){p.innerHTML=`<div class="vazio"><p>Sem curva ainda — aguardando coleta.</p></div>`;return}
    const W=640,H=180,pad=28;
    const temps=hs.map(h=>h.temperatura_c).filter(v=>v!=null);
    const lo=Math.min(...temps)-1,hi=Math.max(...temps)+1;
    const X=i=>pad+i*(W-2*pad)/(hs.length-1),Y=v=>H-pad-(v-lo)*(H-2*pad)/(hi-lo);
    const linha=hs.map((h,i)=>h.temperatura_c==null?"":`${X(i)},${Y(h.temperatura_c)}`).filter(Boolean).join(" ");
    const chuva=hs.map((h,i)=>`<rect x="${X(i)-5}" y="${H-pad-(h.chuva_suporte||0)*(H-2*pad)}" width="10"
      height="${(h.chuva_suporte||0)*(H-2*pad)}" fill="var(--rain)" opacity=".45" rx="2"/>`).join("");
    p.innerHTML=`<h2>Próximas ${hs.length} horas · ${place==="centro"?"Centro":"Conquista"}</h2>
      <svg viewBox="0 0 ${W} ${H}">${chuva}<polyline points="${linha}" fill="none" stroke="var(--accent)" stroke-width="2.5"/></svg>
      <p class="nota">Linha: temperatura estimada do consenso (${Math.round(lo)}° a ${Math.round(hi)}°). Barras: suporte ponderado de chuva.</p>`;
  }else{
    const cont={};(data.relatos_contagem||[]).forEach(r=>cont[r.place]=r);
    const c=cont[place]||{};
    p.innerHTML=`<h2>Relatos · ${place==="centro"?"Centro":"Conquista"}</h2>
      <p>${c.n?`<b>${c.n}</b> relatos registrados${c.ultimo?", último em "+quando(c.ultimo):""}.`:"Nenhum relato ainda neste lugar."}</p>
      <p class="nota">Seu relato é a verdade de campo: o placar oficial só pontua contra ele.
      O texto dos relatos não fica nesta página pública.</p>`;
  }
}
fetch("data/resumo.json",{cache:"no-store"}).then(r=>r.json()).then(d=>{data=d;
  place=(d.settings&&d.settings.lugar_padrao)||"centro";
  document.querySelectorAll("[data-place]").forEach(b=>b.classList.toggle("on",b.dataset.place===place));
  render();})
 .catch(()=>{data={lugares:{},placar_oficial:{}};render();});
document.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>{place=b.dataset.place;
  document.querySelectorAll("[data-place]").forEach(x=>x.classList.toggle("on",x===b));render();});
document.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;
  document.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("on",x===b));renderPainel();});
