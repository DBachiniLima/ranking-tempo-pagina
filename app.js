// Lê só data/resumo.json. Nenhum token, nenhum relato.
let data, place="centro";
const $=id=>document.getElementById(id);
const fmt=t=>new Date(t).toLocaleString("pt-BR",{weekday:"short",hour:"numeric",minute:"2-digit",hour12:true});
const pct=v=>v==null?"—":Math.round(v*100)+"%";
function render(){
  const L=data.lugares[place]||{}, a=L.agora||{};
  $("agora").innerHTML=`<div class="temp">${a.temperatura_c==null?"—":Math.round(a.temperatura_c)+"°"}</div>
    <div>${place} · ${a.chuva_rotulo||""} · suporte de chuva ${pct(a.chuva_suporte)}<br>
    temperatura é estimativa do consenso (consulta) · gerado ${fmt(data.gerado_em)}</div>`;
  $("alerta").innerHTML=(data.alertas_contexto||[]).map(x=>
    `<div class="alerta"><b>${x.title||"Aviso"}</b><br>${x.body||""}<br><small>${x.source_label||""} · contexto, não pontua</small></div>`).join("");
  $("dia").textContent="Previsão para o dia: "+(L.previsao_do_dia||"—");
  $("horas").innerHTML=(L.horas||[]).slice(0,12).map(h=>
    `<div class="hora"><b>${fmt(h.target_at)}</b> ${h.temperatura_c==null?"—":h.temperatura_c.toFixed(1)+"°C"} · ${h.chuva_rotulo} (${pct(h.chuva_suporte)})</div>`).join("");
  const geral=((data.placar_oficial||{})[place]||{}).geral||{};
  $("placar").innerHTML=Object.entries(geral).sort((x,y)=>(y[1].nota||0)-(x[1].nota||0))
    .map(([s,v])=>`<div>${s}: ${v.points.toFixed(1)}/${v.total} pts · ${v.n} avaliações${v.amostra_pequena?" · amostra pequena":""}</div>`).join("")
    ||"<div>Acumulando avaliações contra relatos.</div>";
  $("nacionais").innerHTML=(data.nacionais||[]).map(n=>
    `<div>${n.source.toUpperCase()} · ${n.forecast_date} ${n.period}: ${n.condition||""} · ${n.min_c??"—"}°/${n.max_c??"—"}°</div>`).join("");
}
fetch("data/resumo.json").then(r=>r.json()).then(d=>{data=d;
  place=(d.settings&&d.settings.lugar_padrao)||"centro";render();})
 .catch(()=>{$("agora").textContent="Sem resumo ainda — rode o workflow de coleta.";});
document.querySelectorAll("[data-place]").forEach(b=>b.onclick=()=>{place=b.dataset.place;render();});
