
import { getDailyQuote } from "./reflections.js";
import { validateBackup, preserveLegacyFocusSessions } from "./backup.js";
import { createGoal, normalizeGoal, toggleGoalStep, getGoalProgress } from "./goals.js";
import { createFocusSession, summarizeFocusSessions, FOCUS_DURATIONS } from "./focus.js";
import { getPomodoroRemainingSeconds } from "./pomodoro.js";
import { toggleGoalCompletion } from "./goals.js";
import { buildTimeline, summarizePeriod } from "./timeline.js";
import { createDailyMission, addMissionCheckIn, investigateMission, adaptMission, closeDailyMission, getMissionForDate, putMissionForDate, MISSION_REASONS } from "./daily-mission.js";

let createClient=null;

const $=id=>document.getElementById(id);
const today=()=>{
  const d=new Date();
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
};

const shiftDate=(date,days)=>{
  const [y,m,d]=date.split("-").map(Number);
  const value=new Date(y,m-1,d);
  value.setDate(value.getDate()+days);
  return [value.getFullYear(),String(value.getMonth()+1).padStart(2,"0"),String(value.getDate()).padStart(2,"0")].join("-");
};

function hasActionOn(date){
  return Object.values(S.checks[date]||{}).some(Boolean);
}

function getCoherenceStreak(){
  const current=today();
  let cursor=hasActionOn(current)?current:shiftDate(current,-1);
  let days=0;
  while(hasActionOn(cursor)){
    days++;
    cursor=shiftDate(cursor,-1);
  }
  const milestones=[3,7,15,30];
  const next=milestones.find(value=>value>days)||null;
  return {days,next,remaining:next?next-days:0};
}

function renderStreak(){
  const streak=getCoherenceStreak();
  $("streakValue").textContent=streak.days;
  $("streakMessage").textContent=streak.days
    ? "Você está construindo constância, uma ação de cada vez."
    : "Uma ação consciente já é um começo.";
  $("streakMilestone").textContent=streak.next
    ? `Próximo marco: ${streak.next} dias · faltam ${streak.remaining}`
    : "Todos os marcos iniciais alcançados. Continue no seu ritmo.";
}
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

const SUPABASE_URL="https://rhqfrsaiooddrudhbhum.supabase.co";
const SUPABASE_KEY="sb_publishable_1qAVSqUAj2D6pPH-wrBv6Q_uwmrC3T3";
const ADMIN_UID="510c3187-29e8-4d30-a159-bf8de7dd25fc";

const defaults=[
  "Levantei no horário planejado",
  "Cuidei do corpo ou respeitei minha recuperação",
  "Fiz ao menos 20 minutos de estudo ou trabalho importante",
  "Enfrentei uma tarefa que estava procrastinando",
  "Fiz minha revisão diária"
];

const S={
  habits:[],
  checks:{},
  journal:[],
  goals:[],
  reviews:[],
  dailyMissions:{},
  focusSessions:[],
  focusSessionsPresent:false,
  customQuotes:["",""],
  reminders:{enabled:false,morning:"07:00",night:"21:00"},
  sb:null,
  user:null,
  cloudRevision:1,
  cloudExists:false,
  cloudReady:false,
  cloudConflict:null
};

const cfgkey="dojo-v1-supabase";
const offlineKey="dojo-v1-data-offline";

function isAdmin(){
  return S.user?.id===ADMIN_UID;
}

function dataKey(){
  return S.user
    ? "dojo-v1-data-user-"+S.user.id
    : offlineKey;
}

function getData(){
  return {
    habits:S.habits,
    checks:S.checks,
    journal:S.journal,
    goals:S.goals,
    reviews:S.reviews,
    dailyMissions:S.dailyMissions,
    focusSessions:S.focusSessions,
    customQuotes:S.customQuotes,
    reminders:S.reminders
  };
}

function load(){
  try{
    const d=JSON.parse(localStorage.getItem(dataKey())||"{}");

    S.habits=Array.isArray(d.habits)
      ?d.habits
      :defaults.map((name,i)=>({id:"h"+i,name,custom:false}));

    S.checks=d.checks||{};
    S.journal=d.journal||[];
    S.goals=Array.isArray(d.goals)?d.goals.map(normalizeGoal):[];
    S.reviews=Array.isArray(d.reviews)?d.reviews:[];
    S.focusSessionsPresent=Object.prototype.hasOwnProperty.call(d,"focusSessions") && Array.isArray(d.focusSessions);
    S.focusSessions=Array.isArray(d.focusSessions)?d.focusSessions:[];
    S.dailyMissions=d.dailyMissions&&typeof d.dailyMissions==="object"&&!Array.isArray(d.dailyMissions)?d.dailyMissions:{};
    S.customQuotes=Array.isArray(d.customQuotes)?d.customQuotes:["",""];
    S.reminders={enabled:false,morning:"07:00",night:"21:00",...(d.reminders||{})};
  }catch{
    S.habits=defaults.map((name,i)=>({id:"h"+i,name,custom:false}));
    S.checks={};
    S.journal=[];
    S.goals=[];
    S.reviews=[];
    S.focusSessions=[];
    S.focusSessionsPresent=false;
    S.dailyMissions={};
    S.customQuotes=["",""];
    S.reminders={enabled:false,morning:"07:00",night:"21:00"};
  }
}

function pendingSyncKey(){
  return S.user?"dojo-v2-pending-"+S.user.id:null;
}

function save(){
  try{
    localStorage.setItem(dataKey(),JSON.stringify(getData()));
    if(pendingSyncKey())localStorage.setItem(pendingSyncKey(),"1");
  }catch(error){
    toast("Não foi possível salvar neste aparelho. Exporte um backup.");
    console.error("DOJO local save:",error);
    return false;
  }
  cloudSave();
  return true;
}

function renderQuote(){
  const reflection=getDailyQuote(today());
  $("dailyQuoteText").textContent="“"+reflection.text+"”";
  $("dailyQuoteNumber").textContent="REFLEXÃO DO DIA · "+String(reflection.id).padStart(3,"0")+"/366";
}

// Atualiza a reflexão automaticamente quando o aparelho passa para um novo dia,
// mesmo que o DOJO permaneça aberto durante a virada da meia-noite.
let dailyQuoteRefreshTimer=null;
function scheduleDailyQuoteRefresh(){
  clearTimeout(dailyQuoteRefreshTimer);
  const now=new Date();
  const nextMidnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
  dailyQuoteRefreshTimer=setTimeout(()=>{
    renderQuote();
    scheduleDailyQuoteRefresh();
  },Math.max(1000,nextMidnight.getTime()-now.getTime()+250));
}

function renderPersonalSettings(){
  $("customQuote1").value=S.customQuotes[0]||"";
  $("customQuote2").value=S.customQuotes[1]||"";
  $("remindersEnabled").checked=!!S.reminders.enabled;
  $("morningReminder").value=S.reminders.morning||"07:00";
  $("nightReminder").value=S.reminders.night||"21:00";
}

function renderFocusSessions(){
  const host=$("focusSessionHistory");
  if(!host)return;
  const summary=summarizeFocusSessions(S.focusSessions);
  $("focusSessionSummary").textContent=summary.count
    ?summary.count+" sessão(ões) concluída(s) · "+summary.minutes+" minutos de foco"
    :"Nenhuma sessão concluída ainda.";
  host.innerHTML=S.focusSessions.slice(-10).reverse().map(session=>`
    <div class="focus-session">
      <b>${session.durationMinutes} minutos</b>
      <small>${dateLabel(session.date)} · ${new Date(session.completedAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</small>
    </div>
  `).join("")||'<p class="muted tiny">Suas sessões concluídas aparecerão aqui.</p>';
}

function renderTimeline(){
  const data=getData();
  const weekly=summarizePeriod(data,7,today());
  const monthly=summarizePeriod(data,30,today());
  const summaryMarkup=summary=>`
    <div class="stats">
      <div><b>${summary.habitActions}</b><small>ações registradas</small></div>
      <div><b>${summary.missionsCompleted}</b><small>missões concluídas</small></div>
      <div><b>${summary.focusMinutes}</b><small>minutos de foco</small></div>
      <div><b>${summary.journalEntries}</b><small>reflexões</small></div>
    </div>
    <p class="tiny muted">${dateLabel(summary.from)} até ${dateLabel(summary.to)} · ${summary.focusSessions} sessão(ões) de foco · ${summary.goalsCompleted} meta(s) concluída(s) · ${summary.reviews} revisão(ões)</p>
  `;
  $("weeklyEvolutionSummary").innerHTML=summaryMarkup(weekly);
  $("monthlyEvolutionSummary").innerHTML=summaryMarkup(monthly);

  const events=buildTimeline(data,40);
  $("timelineList").innerHTML=events.map(item=>`
    <article class="timeline-event timeline-${esc(item.type)}">
      <div class="timeline-marker" aria-hidden="true"></div>
      <div class="timeline-content">
        <small>${dateLabel(item.date)} · ${new Date(item.timestamp).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</small>
        <b>${esc(item.title)}</b>
        <p>${esc(item.detail)}</p>
      </div>
    </article>
  `).join("")||'<p class="muted tiny">Sua evolução aparecerá aqui conforme você registrar ações, reflexões, missões e sessões de foco.</p>';
}

function toast(t){
  $("toast").textContent=t;
  $("toast").classList.add("show");
  setTimeout(()=>$("toast").classList.remove("show"),2200);
}

function dateLabel(d){
  return new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{
    day:"2-digit",
    month:"long",
    year:"numeric"
  });
}

function done(id){
  return !!S.checks[today()]?.[id];
}

function syncAccountUI(){
  const logged=!!S.user;

  $("authForm").classList.toggle("hidden",logged);
  $("logout").classList.toggle("hidden",!logged);
  $("deleteAccount").classList.toggle("hidden",!logged);

  // A configuração técnica só aparece para o administrador autenticado.
  $("adminConfigPanel").classList.toggle("hidden",!isAdmin());

  if(isAdmin()){
    const c=config();
    $("sbUrl").value=c.url;
    $("sbKey").value=c.key;
  }
}

function renderDailyMission(){
  const host=$("dailyMissionPanel");
  if(!host)return;
  const mission=getMissionForDate(S.dailyMissions,today());
  const goals=S.goals.filter(goal=>!goal.done);
  const options=goals.map(goal=>"<option value=\""+esc(goal.id)+"\">"+esc(goal.title)+"</option>").join("");
  if(!mission){
    host.innerHTML=[
      '<div class="mission-empty"><small class="gold">MISSÃO DO DIA</small><h2>Qual atitude merece sua atenção hoje?</h2>',
      '<p class="muted tiny">Escolha uma ação importante e possível. Não precisa ser grande; precisa ser concreta.</p>',
      '<form id="dailyMissionCreate" class="stack">',
      '<label>Nome da missão<input name="title" maxlength="100" required placeholder="Ex.: cuidar da minha saúde"></label>',
      '<label>Próximo passo concreto<textarea name="action" rows="2" maxlength="240" required placeholder="Ex.: caminhar por 20 minutos depois do almoço"></textarea></label>',
      '<label>Vincular a uma meta (opcional)<select name="goalId"><option value="">Sem vínculo com uma meta</option>'+options+'</select></label>',
      '<button class="primary" type="submit">Assumir missão de hoje</button></form></div>'
    ].join("");
    $("dailyMissionCreate").onsubmit=event=>{
      event.preventDefault();
      const form=new FormData(event.currentTarget);
      try{
        const created=createDailyMission({date:today(),title:form.get("title"),action:form.get("action"),goalId:form.get("goalId")||null});
        S.dailyMissions=putMissionForDate(S.dailyMissions,created);
        save();render();toast("Missão assumida. Um passo de cada vez.");
      }catch(error){toast(error.message);}
    };
    return;
  }
  const labels={planned:"Planejada",in_progress:"Em andamento",blocked:"Precisando de ajuste",adapted:"Adaptada",rescheduled:"Reagendada",completed:"Concluída",not_completed:"Não concluída"};
  const reasons={lack_of_time:"Faltou tempo",low_energy:"Pouca energia ou cansaço",procrastination:"Procrastinação ou distração",difficulty_starting:"Dificuldade para começar",poor_planning:"Planejamento pouco realista",unexpected_event:"Imprevisto",changed_priority:"A prioridade mudou",other:"Outro motivo"};
  const closed=!!mission.closing;
  const checkIns=mission.checkIns||[], obstacles=mission.obstacles||[], adaptations=mission.adaptations||[];
  const reasonOptions=MISSION_REASONS.map(reason=>"<option value=\""+reason+"\">"+reasons[reason]+"</option>").join("");
  const goal=S.goals.find(item=>item.id===mission.goalId);
  const upcoming=Object.values(S.dailyMissions)
    .filter(item=>item&&item.date>today()&&!item.closing)
    .sort((a,b)=>a.date.localeCompare(b.date))[0]||null;
  host.innerHTML=[
    '<div class="mission-card"><div class="row"><small class="gold">MISSÃO DO DIA</small><span class="mission-status">'+(labels[mission.status]||"Em andamento")+'</span></div>',
    "<h2>"+esc(mission.title)+"</h2><p class=\"mission-action\">"+esc(mission.action)+"</p>",
    goal?"<small class=\"muted\">Meta: "+esc(goal.title)+"</small>":"",
    '<p class="tiny muted">'+checkIns.length+' check-in(s) · '+obstacles.length+' dificuldade(s) investigada(s) · '+adaptations.length+' ajuste(s)</p>',
    closed? '<div class="mission-closing"><b>'+(mission.closing.completed?"Você cumpriu o que assumiu.":"Você encerrou o dia e registrou o que aconteceu.")+'</b>'+(mission.closing.result?"<p>"+esc(mission.closing.result)+"</p>":"")+(mission.closing.learning?"<p><b>Aprendizado:</b> "+esc(mission.closing.learning)+"</p>":"")+(mission.closing.nextStep?"<p><b>Próximo passo:</b> "+esc(mission.closing.nextStep)+"</p>":"")+"</div>"+(upcoming?'<div class="mission-history"><b>PRÓXIMA MISSÃO AGENDADA · '+dateLabel(upcoming.date)+'</b><p>'+esc(upcoming.title)+'</p><p>'+esc(upcoming.action)+'</p></div>':'<p class="muted tiny">Nenhuma outra missão está agendada.</p>')+'<button type="button" class="primary" id="missionNewToday">Criar outra missão</button>' :
    '<div class="buttons mission-actions"><button type="button" class="primary" id="missionProgress">Dei um passo</button><button type="button" class="secondary" id="missionComplete">Concluí</button></div>',
    closed? "": '<button type="button" class="link" id="missionDifficulty">Não consegui como planejei</button>',
    '<form id="missionAdaptForm" class="stack mission-adapt hidden"><h3>Vamos entender, não julgar.</h3><p class="muted tiny">O que dificultou sua missão? Escolha o que mais se aproxima. Depois, defina um próximo passo possível.</p>',
    '<label>O que aconteceu?<select name="reason" required><option value="">Selecione um motivo</option>'+reasonOptions+'</select></label>',
    '<label>Conte um pouco mais (opcional)<textarea name="details" rows="2" maxlength="1000" placeholder="O que aconteceu na prática?"></textarea></label>',
    '<label>Qual é um próximo passo possível?<textarea name="action" rows="2" maxlength="240" required placeholder="Reduza, simplifique ou mude a abordagem..."></textarea></label>',
    '<label>Quando pretende fazer?<input name="date" type="date" min="'+today()+'" value="'+today()+'" required></label>',
    '<div class="buttons"><button type="submit" class="primary">Salvar ajuste</button><button type="button" class="secondary" id="missionCancelAdapt">Voltar</button></div></form>',
    obstacles.length? '<div class="mission-history"><b>O que já foi identificado</b>'+obstacles.map(item=>"<p>"+(reasons[item.reason]||"Dificuldade")+" · "+esc(item.details||"Sem detalhes adicionais")+"</p>").join("")+"</div>" : "",
    '</div>'
  ].join("");
  if(closed){
    $("missionNewToday").onclick=()=>{
      const archiveKey=mission.date+"#"+mission.id;
      S.dailyMissions[archiveKey]=mission;
      delete S.dailyMissions[mission.date];
      save();
      render();
      toast("Registro preservado. Você pode assumir uma nova missão.");
    };
    return;
  }
  $("missionProgress").onclick=()=>{S.dailyMissions=putMissionForDate(S.dailyMissions,addMissionCheckIn(mission,{kind:"progress"}));save();render();toast("Progresso registrado.");};
  $("missionComplete").onclick=()=>{const checked=addMissionCheckIn(mission,{kind:"completed"});S.dailyMissions=putMissionForDate(S.dailyMissions,closeDailyMission(checked,{completed:true,result:"Missão concluída."}));save();render();toast("Missão concluída. Oss!");};
  $("missionDifficulty").onclick=()=>{$("missionAdaptForm").classList.remove("hidden");$("missionDifficulty").classList.add("hidden");};
  $("missionCancelAdapt").onclick=()=>{$("missionAdaptForm").classList.add("hidden");$("missionDifficulty").classList.remove("hidden");};
  $("missionAdaptForm").onsubmit=event=>{
    event.preventDefault();const form=new FormData(event.currentTarget);
    try{
      const nextDate=form.get("date");
      const alreadyScheduled=getMissionForDate(S.dailyMissions,nextDate);
      if(nextDate>today()&&alreadyScheduled&&alreadyScheduled.id!==mission.id)throw new Error("Já existe uma missão agendada para essa data. Escolha outra data.");
      const investigated=investigateMission(mission,{reason:form.get("reason"),details:form.get("details")});
      const adapted=adaptMission(investigated,{action:form.get("action"),date:today()});
      const closedMission=closeDailyMission(adapted,{completed:false,result:"A missão precisou ser ajustada.",learning:form.get("details")||"Identifiquei um obstáculo e ajustei minha estratégia.",nextStep:form.get("action")});
      S.dailyMissions=putMissionForDate(S.dailyMissions,closedMission);
      if(nextDate>today()){
        const followUp=createDailyMission({date:nextDate,title:mission.title,action:form.get("action"),goalId:mission.goalId});
        followUp.adaptations.push({type:"follow_up",at:new Date().toISOString(),previousMissionId:mission.id,reason:form.get("reason")});
        S.dailyMissions=putMissionForDate(S.dailyMissions,followUp);
      }
      save();render();toast(nextDate>today()?"Missão de hoje encerrada e novo passo agendado.":"Ajuste registrado. Retomar também é coerência.");
    }catch(error){toast(error.message);}
  };
}
function render(){
  const active=S.habits;

  const markup=h=>`<div class="habit ${done(h.id)?"done":""}">
    <input type="checkbox" data-check="${esc(h.id)}" ${done(h.id)?"checked":""}>
    <span>${esc(h.name)}</span>
    ${h.custom?`<button class="remove" data-remove="${esc(h.id)}">×</button>`:""}
  </div>`;

  $("todayHabits").innerHTML=active.map(markup).join("");
  $("habitManager").innerHTML=active.map(markup).join("");

  document.querySelectorAll("[data-check]").forEach(x=>x.onchange=()=>{
    S.checks[today()]??={};
    S.checks[today()][x.dataset.check]=x.checked;
    save();
    render();
  });

  document.querySelectorAll("[data-remove]").forEach(x=>x.onclick=()=>{
    S.habits=S.habits.filter(h=>h.id!==x.dataset.remove);
    save();
    render();
  });

  const n=active.filter(h=>done(h.id)).length;

  $("score").textContent=`${n} / ${active.length}`;
  $("progress").style.width=(active.length?100*n/active.length:0)+"%";

  const now=new Date(),m=new Date(now);
  m.setDate(now.getDate()-(now.getDay()+6)%7);

  const ds=Array.from({length:7},(_,i)=>{
    const d=new Date(m);
    d.setDate(m.getDate()+i);
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
  });

  const total=ds.length*active.length;
  let complete=0,days=0;

  ds.forEach(d=>{
    const c=active.filter(h=>S.checks[d]?.[h.id]).length;
    complete+=c;
    if(c)days++;
  });

  $("weekDone").textContent=complete;
  $("weekRate").textContent=(total?Math.round(complete/total*100):0)+"%";
  $("weekDays").textContent=days;

  renderStreak();
  renderDailyMission();
  renderQuote();
  renderPersonalSettings();
  renderFocusSessions();
  renderTimeline();

  $("journalHistory").innerHTML=S.journal.slice().reverse().map(j=>`
    <div class="history">
      <small>${dateLabel(j.date)}</small>
      <p><b>Vitória:</b> ${esc(j.v)}</p>
      <p><b>Dificuldade:</b> ${esc(j.o)}</p>
      <p><b>Aprendizado:</b> ${esc(j.l)}</p>
      <button type="button" class="secondary" data-journal-del="${esc(j.id)}">Excluir registro</button>
    </div>
  `).join("")||'<p class="muted tiny">Suas reflexões aparecerão aqui.</p>';

  document.querySelectorAll("[data-journal-del]").forEach(b=>b.onclick=()=>{
    const id=b.dataset.journalDel;
    if(!S.journal.some(entry=>entry.id===id))return;
    if(!confirm("Excluir este registro do diário? Esta ação não pode ser desfeita."))return;
    S.journal=S.journal.filter(entry=>entry.id!==id);
    save();
    render();
    toast("Registro excluído.");
  });

  const personalQuotes=S.customQuotes.filter(q=>typeof q==="string"&&q.trim());
  $("personalCodeQuoteList").innerHTML=personalQuotes.length
    ?personalQuotes.map(q=>`<blockquote class="personal-code-quote">“${esc(q.trim())}”</blockquote>`).join("")
    :'<p class="muted tiny">Suas frases pessoais aparecerão aqui depois que você cadastrá-las nas configurações.</p>';

  $("goalList").innerHTML=S.goals.map(g=>{
    const progress=getGoalProgress(g);
    const priorityLabels={low:"Baixa",normal:"Normal",high:"Alta"};
    const steps=g.steps.map(step=>`
      <label class="goal-step">
        <input type="checkbox" data-goal-step="${esc(step.id)}" data-goal-id="${esc(g.id)}" ${step.done?"checked":""}>
        <span>${esc(step.title)}</span>
      </label>
    `).join("");
    return `
      <div class="goal">
        <div class="row">
          <b>${esc(g.title)}</b>
          <small class="goal-priority priority-${esc(g.priority)}">${priorityLabels[g.priority]}</small>
        </div>
        <p>Próxima ação: ${esc(g.next)}</p>
        <p class="tiny muted">${g.dueDate?"Prazo: "+dateLabel(g.dueDate):"Sem prazo definido"} · ${progress.completed}/${progress.total} etapas · ${progress.percentage}%</p>
        <div class="goal-steps">${steps}</div>
        <div class="buttons">
          <button class="secondary" data-toggle="${esc(g.id)}">${g.done?"Reabrir":"Concluir"}</button>
          <button class="secondary" data-del="${esc(g.id)}">Excluir</button>
        </div>
      </div>
    `;
  }).join("");

  document.querySelectorAll("[data-goal-step]").forEach(input=>input.onchange=()=>{
    const goal=S.goals.find(item=>item.id===input.dataset.goalId);
    if(!goal)return;
    try{
      const updated=toggleGoalStep(goal,input.dataset.goalStep);
      S.goals=S.goals.map(item=>item.id===updated.id?updated:item);
      save();
      render();
    }catch(error){
      toast(error.message);
      render();
    }
  });

  document.querySelectorAll("[data-toggle]").forEach(b=>b.onclick=()=>{
    const g=S.goals.find(x=>x.id===b.dataset.toggle);
    if(!g)return;
    const updated=toggleGoalCompletion(g);
    S.goals=S.goals.map(item=>item.id===updated.id?updated:item);
    save();
    render();
  });

  document.querySelectorAll("[data-del]").forEach(b=>b.onclick=()=>{
    S.goals=S.goals.filter(x=>x.id!==b.dataset.del);
    save();
    render();
  });

  $("reviewHistory").innerHTML=S.reviews.slice().reverse().map(r=>`
    <div class="history">
      <small>REVISÃO · ${dateLabel(r.date)}</small>
      <p><b>Compromissos:</b> ${esc(r.a)}</p>
      <p><b>Prioridades:</b> ${esc(r.f)}</p>
      <div class="buttons">
        <button type="button" class="secondary" data-review-edit="${esc(r.id)}">Editar</button>
        <button type="button" class="secondary" data-review-delete="${esc(r.id)}">Excluir</button>
      </div>
    </div>
  `).join("");

  document.querySelectorAll("[data-review-edit]").forEach(button=>button.onclick=()=>{
    const review=S.reviews.find(item=>item.id===button.dataset.reviewEdit);
    if(!review)return;
    const fields=[["a","Compromissos"],["b","O que funcionou"],["c","Dificuldades"],["d","Aprendizados"],["e","O que ajustar"],["f","Prioridades"]];
    const edited={};
    for(const [key,label] of fields){
      const value=prompt(label+":",review[key]||"");
      if(value===null)return;
      edited[key]=value.trim();
    }
    Object.assign(review,edited);
    save();
    render();
    toast("Revisão atualizada.");
  });

  document.querySelectorAll("[data-review-delete]").forEach(button=>button.onclick=()=>{
    const review=S.reviews.find(item=>item.id===button.dataset.reviewDelete);
    if(!review||!confirm("Excluir esta revisão semanal? Esta ação não pode ser desfeita."))return;
    S.reviews=S.reviews.filter(item=>item.id!==review.id);
    save();
    render();
    toast("Revisão excluída.");
  });
}

document.querySelectorAll("[data-go]").forEach(b=>{
  b.onclick=()=>go(b.dataset.go);
});

$("accountBtn").onclick=()=>go("account");

function go(id){
  document.querySelectorAll(".view").forEach(v=>{
    v.classList.toggle("active",v.id===id);
  });

  document.querySelectorAll(".nav").forEach(v=>{
    v.classList.toggle("active",v.dataset.go===id);
  });

  render();
  syncAccountUI();
}

$("todayLabel").textContent=new Date().toLocaleDateString("pt-BR",{
  weekday:"long",
  day:"numeric",
  month:"long"
}).toUpperCase();

$("addHabit").onsubmit=e=>{
  e.preventDefault();

  const name=$("habitName").value.trim();
  if(!name)return;

  S.habits.push({
    id:crypto.randomUUID(),
    name,
    custom:true
  });

  e.target.reset();
  save();
  render();
  toast("Compromisso adicionado.");
};

$("journalForm").onsubmit=e=>{
  e.preventDefault();

  const j={
    id:crypto.randomUUID(),
    date:today(),
    v:$("victory").value,
    o:$("obstacle").value,
    l:$("learning").value
  };

  if(!j.v&&!j.o&&!j.l)return toast("Escreva uma reflexão.");

  S.journal.push(j);
  e.target.reset();
  save();
  render();
  toast("Reflexão salva.");
};

$("goalForm").onsubmit=e=>{
  e.preventDefault();

  try{
    const steps=$("goalSteps").value
      .split("\n")
      .map(value=>value.trim())
      .filter(Boolean);
    S.goals.push(createGoal({
      title:$("goalTitle").value,
      next:$("goalNext").value,
      priority:$("goalPriority").value,
      dueDate:$("goalDueDate").value||null,
      steps
    }));
  }catch(error){
    toast(error.message);
    return;
  }

  e.target.reset();
  save();
  render();
  toast("Meta adicionada.");
};

$("reviewForm").onsubmit=e=>{
  e.preventDefault();

  const vals=[1,2,3,4,5,6].map(i=>$("r"+i).value.trim());

  if(!vals.some(Boolean))return toast("Preencha ao menos uma resposta.");

  S.reviews.push({
    id:crypto.randomUUID(),
    date:today(),
    a:vals[0],
    b:vals[1],
    c:vals[2],
    d:vals[3],
    e:vals[4],
    f:vals[5]
  });

  e.target.reset();
  save();
  render();
  toast("Revisão salva.");
};

$("export").onclick=()=>{
  const blob=new Blob([
    JSON.stringify({
      formatVersion:4,
      exportedAt:new Date().toISOString(),
      habits:S.habits,
      checks:S.checks,
      journal:S.journal,
      goals:S.goals,
      reviews:S.reviews,
      dailyMissions:S.dailyMissions,
      focusSessions:S.focusSessions,
      customQuotes:S.customQuotes,
      reminders:S.reminders
    },null,2)
  ],{type:"application/json"});

  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="dojo-backup-"+today()+".json";
  a.click();
  URL.revokeObjectURL(a.href);
};

function config(){
  try{
    const saved=JSON.parse(localStorage.getItem(cfgkey)||"null");
    if(saved?.url&&saved?.key)return saved;
  }catch{}

  return {
    url:SUPABASE_URL,
    key:SUPABASE_KEY
  };
}

function status(t){
  $("cloudStatus").textContent="● "+t;
}

let timer=null;
let syncQueue=Promise.resolve();

async function fetchLatestProfile(client,userId){
  const {data,error}=await client.from("dojo_profiles").select("*").eq("user_id",userId).maybeSingle();
  if(error)throw error;
  return data;
}

function profilePayload(userId,snapshot,revision){
  const {customQuotes,dailyMissions,focusSessions,...profileData}=snapshot;
  return {user_id:userId,...profileData,daily_missions:dailyMissions||{},focus_sessions:focusSessions||[],custom_quotes:customQuotes,revision,updated_at:new Date().toISOString()};
}

function showSyncConflict(localSnapshot,remoteProfile){
  S.cloudConflict={local:localSnapshot,remote:remoteProfile};
  try{localStorage.setItem("dojo-v2-conflict-"+S.user.id,JSON.stringify(S.cloudConflict));}catch{}
  $("syncConflict").classList.remove("hidden");
  status("Conflito entre aparelhos: escolha qual versão preservar.");
  toast("Conflito entre aparelhos. Abra Minha conta para escolher a versão.");
}

function hideSyncConflict(){
  S.cloudConflict=null;
  $("syncConflict").classList.add("hidden");
  if(S.user)try{localStorage.removeItem("dojo-v2-conflict-"+S.user.id);}catch{}
}

async function cloudSave(){
  if(!S.sb||!S.user||!S.cloudReady||S.cloudConflict)return;
  clearTimeout(timer);
  const client=S.sb;
  const userId=S.user.id;
  const snapshot=JSON.parse(JSON.stringify(getData()));
  timer=setTimeout(()=>{
    syncQueue=syncQueue.then(async()=>{
      if(!S.user||S.user.id!==userId||S.sb!==client||S.cloudConflict)return;
      try{
        const nextRevision=S.cloudRevision+1;
        const payload=profilePayload(userId,snapshot,nextRevision);
        const result=S.cloudExists
          ?await client.from("dojo_profiles").update(payload).eq("user_id",userId).eq("revision",S.cloudRevision).select("revision").maybeSingle()
          :await client.from("dojo_profiles").insert(payload).select("revision").maybeSingle();
        if(!S.user||S.user.id!==userId||S.sb!==client)return;
        if(result.error){
          if(result.error.code==="23505"){
            const remote=await fetchLatestProfile(client,userId);
            if(remote){showSyncConflict(snapshot,remote);toast("Conflito entre aparelhos. Abra Minha conta para escolher a versão.");return;}
          }
          status("Erro de sincronização: "+result.error.message);
          return;
        }
        if(!result.data){
          const remote=await fetchLatestProfile(client,userId);
          if(remote){
            showSyncConflict(snapshot,remote);
            return;
          }
          status("Não foi possível confirmar a gravação. Seus dados continuam salvos neste aparelho.");
          return;
        }
        S.cloudRevision=result.data.revision;
        S.cloudExists=true;
        const current=JSON.stringify(getData());
        if(current===JSON.stringify(snapshot)){
          if(pendingSyncKey())localStorage.removeItem(pendingSyncKey());
          status("Conta conectada · dados sincronizados");
        }else{
          cloudSave();
        }
      }catch(e){
        if(S.user?.id===userId)status("Falha na sincronização: "+e.message);
      }
    }).catch(error=>status("Fila de sincronização: "+error.message));
  },450);
}

async function resolveSyncConflict(choice){
  if(!S.user||!S.sb||!S.cloudConflict)return;
  const userId=S.user.id;
  const client=S.sb;
  try{
    if(choice==="cloud"){
      const remote=await fetchLatestProfile(client,userId);
      if(!remote)throw new Error("O perfil remoto não foi encontrado.");
      S.cloudRevision=remote.revision||1;
      S.cloudExists=true;
      S.habits=Array.isArray(remote.habits)?remote.habits:defaults.map((name,i)=>({id:"h"+i,name,custom:false}));
      S.checks=remote.checks||{};
      S.journal=remote.journal||[];
      S.goals=Array.isArray(remote.goals)?remote.goals.map(normalizeGoal):[];
      S.reviews=Array.isArray(remote.reviews)?remote.reviews:[];
      S.focusSessions=Array.isArray(remote.focus_sessions)?remote.focus_sessions:[];
      S.focusSessionsPresent=true;
      S.dailyMissions=remote.daily_missions&&typeof remote.daily_missions==="object"&&!Array.isArray(remote.daily_missions)?remote.daily_missions:{};
      S.customQuotes=Array.isArray(remote.custom_quotes)?remote.custom_quotes:["",""];
      S.reminders={enabled:false,morning:"07:00",night:"21:00",...(remote.reminders||{})};
      localStorage.setItem(dataKey(),JSON.stringify(getData()));
      if(pendingSyncKey())localStorage.removeItem(pendingSyncKey());
      hideSyncConflict();
      render();
      status("Versão da nuvem carregada neste aparelho.");
      return;
    }
    const remote=await fetchLatestProfile(client,userId);
    if(!remote)throw new Error("O perfil remoto não foi encontrado.");
    const localSnapshot=JSON.parse(JSON.stringify(getData()));
    const nextRevision=(remote.revision||1)+1;
    const {data,error}=await client.from("dojo_profiles")
      .update(profilePayload(userId,localSnapshot,nextRevision))
      .eq("user_id",userId).eq("revision",remote.revision||1)
      .select("revision").maybeSingle();
    if(error)throw error;
    if(!data){
      const latest=await fetchLatestProfile(client,userId);
      if(latest)showSyncConflict(localSnapshot,latest);
      throw new Error("Houve outra alteração durante a resolução. Revise novamente.");
    }
    S.cloudRevision=data.revision;
    S.cloudExists=true;
    if(pendingSyncKey())localStorage.removeItem(pendingSyncKey());
    hideSyncConflict();
    status("Dados deste aparelho enviados para a nuvem.");
  }catch(error){
    status("Não foi possível resolver o conflito: "+error.message);
  }
}

$("keepLocalVersion").onclick=()=>resolveSyncConflict("local");
$("useCloudVersion").onclick=()=>resolveSyncConflict("cloud");

async function loadCloud(){
  S.cloudReady=false;
  const client=S.sb;
  const userId=S.user?.id;
  if(!client||!userId)return;
  const syncKeyAtStart=pendingSyncKey();
  const hadPendingSyncAtStart=Boolean(syncKeyAtStart&&localStorage.getItem(syncKeyAtStart)==="1");
  const initialLocalSnapshot=JSON.parse(JSON.stringify(getData()));
  status("Sincronizando...");
  try{
    const data=await fetchLatestProfile(client,userId);
    if(!S.user||S.user.id!==userId||S.sb!==client)return;
    if(data){
      S.cloudExists=true;
      S.cloudRevision=data.revision||1;
      const hasNewLocalEditsDuringHydration=
        !hadPendingSyncAtStart &&
        syncKeyAtStart &&
        localStorage.getItem(syncKeyAtStart)==="1" &&
        JSON.stringify(getData())!==JSON.stringify(initialLocalSnapshot);
      if(hasNewLocalEditsDuringHydration){
        if(!S.focusSessionsPresent){
          S.focusSessions=preserveLegacyFocusSessions(
            S.focusSessions,
            false,
            data.focus_sessions
          );
          S.focusSessionsPresent=true;
          localStorage.setItem(dataKey(),JSON.stringify(getData()));
        }
        S.cloudReady=true;
        showSyncConflict(JSON.parse(JSON.stringify(getData())),data);
        return;
      }
      if(hadPendingSyncAtStart){
        // Um snapshot criado por uma versão antiga não conhece sessões de foco.
        // Nesse caso, preserve o histórico remoto em vez de sobrescrevê-lo com [].
        if(!S.focusSessionsPresent){
          S.focusSessions=preserveLegacyFocusSessions(
            S.focusSessions,
            S.focusSessionsPresent,
            data.focus_sessions
          );
          S.focusSessionsPresent=true;
          localStorage.setItem(dataKey(),JSON.stringify(getData()));
        }
        S.cloudReady=true;
        render();
        cloudSave();
        return;
      }
      S.habits=Array.isArray(data.habits)?data.habits:defaults.map((name,i)=>({id:"h"+i,name,custom:false}));
      S.checks=data.checks||{};
      S.journal=Array.isArray(data.journal)?data.journal:[];
      S.goals=Array.isArray(data.goals)?data.goals.map(normalizeGoal):[];
      S.reviews=Array.isArray(data.reviews)?data.reviews:[];
      S.focusSessions=Array.isArray(data.focus_sessions)?data.focus_sessions:[];
      S.focusSessionsPresent=true;
      S.dailyMissions=data.daily_missions&&typeof data.daily_missions==="object"&&!Array.isArray(data.daily_missions)?data.daily_missions:{};
      S.customQuotes=Array.isArray(data.custom_quotes)?data.custom_quotes:["",""];
      S.reminders={enabled:false,morning:"07:00",night:"21:00",...(data.reminders||{})};
      localStorage.setItem(dataKey(),JSON.stringify(getData()));
      if(syncKeyAtStart)localStorage.removeItem(syncKeyAtStart);
      S.cloudReady=true;
      render();
      startReminderChecks();
      status("Conta conectada · dados sincronizados");
    }else{
      S.cloudExists=false;
      S.cloudRevision=1;
      S.cloudReady=true;
      render();
      status("Conta conectada · preparando sincronização");
      cloudSave();
    }
  }catch(error){
    if(S.user?.id===userId)status("Falha na sincronização: "+error.message);
  }
}


function handleSignedOut(){
  clearTimeout(timer);

  S.cloudReady=false;
  S.user=null;
  S.cloudConflict=null;
  $("syncConflict").classList.add("hidden");
  load();

  syncAccountUI();
  render();
  status("Sessão encerrada · modo offline");
}

function handleSignedIn(user){
  if(!user)return;

  const previousUserId=S.user?.id||null;
  if(previousUserId===user.id)return;

  clearTimeout(timer);

  S.cloudReady=false;
  S.user=user;
  load();

  syncAccountUI();
  render();

  setTimeout(()=>loadCloud(),0);
}

async function initCloud(){
  S.cloudReady=false;
  status("Conectando à nuvem...");

  try{
    const c=config();
    const supabaseModule=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/+esm");
    createClient=supabaseModule.createClient;
    S.sb=createClient(c.url,c.key);

    const {data,error}=await S.sb.auth.getSession();
    if(error)throw error;

    S.user=data.session?.user||null;

    S.sb.auth.onAuthStateChange((event,session)=>{
      if(event==="PASSWORD_RECOVERY"){
        const nextPassword=prompt("Digite sua nova senha (mínimo de 6 caracteres):");
        if(nextPassword&&nextPassword.length>=6){
          setTimeout(async()=>{
            const {error:passwordError}=await S.sb.auth.updateUser({password:nextPassword});
            toast(passwordError?"Não foi possível atualizar a senha: "+passwordError.message:"Senha atualizada com sucesso.");
          },0);
        }else{
          toast("A nova senha precisa ter pelo menos 6 caracteres.");
        }
        return;
      }
      if(event==="SIGNED_OUT"){
        handleSignedOut();
        return;
      }

      if(session?.user){
        handleSignedIn(session.user);
      }
    });

    syncAccountUI();
    load();
    render();

    if(S.user){
      await loadCloud();
    }else{
      status("Nuvem pronta · entre ou crie sua conta");
    }
  }catch(e){
    S.user=null;
    S.sb=null;

    syncAccountUI();
    load();
    render();

    status("Falha na conexão: "+e.message);
  }
}

$("configForm").onsubmit=e=>{
  e.preventDefault();

  if(!isAdmin()){
    toast("Acesso restrito ao administrador.");
    return;
  }

  const url=$("sbUrl").value.trim();
  const key=$("sbKey").value.trim();

  if(!url||!key){
    $("configMsg").textContent="Preencha URL e chave pública.";
    return;
  }

  localStorage.setItem(cfgkey,JSON.stringify({url,key}));
  $("configMsg").textContent="Configuração salva. Reconectando...";
  location.reload();
};

$("authForm").onsubmit=async e=>{
  e.preventDefault();

  if(!S.sb)return toast("Não foi possível conectar à nuvem.");

  const {error}=await S.sb.auth.signInWithPassword({
    email:$("email").value.trim(),
    password:$("password").value
  });

  if(error){
    toast(error.message);
  }else{
    toast("Login realizado.");
  }
};

$("forgotPassword").onclick=async()=>{
  if(!S.sb)return toast("Não foi possível conectar à nuvem.");
  const email=$("email").value.trim();
  if(!email)return toast("Informe seu e-mail para receber o link de recuperação.");
  const {error}=await S.sb.auth.resetPasswordForEmail(email,{redirectTo:location.href});
  toast(error?"Erro: "+error.message:"Se o e-mail estiver cadastrado, enviaremos um link de recuperação.");
};

$("signup").onclick=async()=>{
  if(!S.sb)return toast("Não foi possível conectar à nuvem.");

  const email=$("email").value.trim();
  const password=$("password").value;

  if(!email||!password){
    toast("Preencha e-mail e senha.");
    return;
  }

  const {data,error}=await S.sb.auth.signUp({
    email,
    password
  });

  if(error){
    toast(error.message);
  }else if(data.session){
    toast("Conta criada com sucesso!");
  }else{
    toast("Conta criada! Verifique seu e-mail para confirmar.");
  }
};

$("deleteAccount").onclick=async()=>{
  if(!S.user||!S.sb)return toast("Entre na sua conta para solicitar a exclusão.");
  const email=S.user.email||"sua conta";
  if(!confirm("A exclusão apagará permanentemente seu perfil e todos os dados sincronizados do DOJO para "+email+". Exporte um backup antes, se desejar guardar uma cópia. Continuar?"))return;
  const confirmation=prompt('Para confirmar, digite EXCLUIR MINHA CONTA:');
  if(confirmation!=="EXCLUIR MINHA CONTA")return toast("Confirmação não corresponde. Nada foi excluído.");
  const userId=S.user.id;
  try{
    status("Solicitando exclusão segura da conta...");
    const {error}=await S.sb.functions.invoke("delete-account");
    if(error)throw error;
    clearTimeout(timer);
    localStorage.removeItem("dojo-v1-data-user-"+userId);
    localStorage.removeItem("dojo-v2-pending-"+userId);
    localStorage.removeItem("dojo-v2-conflict-"+userId);
    try{await S.sb.auth.signOut({scope:"local"});}catch{}
    handleSignedOut();
    toast("Conta e dados associados excluídos.");
  }catch(error){
    status("Não foi possível excluir a conta: "+error.message);
    toast("Verifique se a função segura de exclusão foi publicada no Supabase.");
  }
};

$("logout").onclick=async()=>{
  if(!S.sb)return;

  const {error}=await S.sb.auth.signOut();

  if(error){
    toast("Erro ao sair: "+error.message);
    return;
  }

  handleSignedOut();
  toast("Você saiu da sua conta.");
};

$("saveQuotes").onclick=()=>{
  S.customQuotes=[$("customQuote1").value.trim(),$("customQuote2").value.trim()];
  save();
  renderQuote();
  render();
  toast("Frases pessoais salvas.");
};

$("saveReminders").onclick=async()=>{
  S.reminders={
    enabled:$("remindersEnabled").checked,
    morning:$("morningReminder").value||"07:00",
    night:$("nightReminder").value||"21:00"
  };
  if(S.reminders.enabled&&"Notification"in window&&Notification.permission==="default"){
    try{await Notification.requestPermission();}catch{}
  }
  save();
  startReminderChecks();
  toast("Lembretes atualizados.");
};

let pomodoroSeconds=Number($("pomodoroDuration").value)*60;
let pomodoroInterval=null;
let pomodoroStartedAt=null;
let pomodoroEndAt=null;
let pomodoroDurationMinutes=null;

function renderPomodoro(){
  const mm=String(Math.floor(pomodoroSeconds/60)).padStart(2,"0");
  const ss=String(pomodoroSeconds%60).padStart(2,"0");
  $("pomodoroDisplay").textContent=mm+":"+ss;
}

function updatePomodoroCountdown(){
  if(!pomodoroInterval||!pomodoroEndAt)return;
  pomodoroSeconds=getPomodoroRemainingSeconds(pomodoroEndAt,Date.now());
  renderPomodoro();
  if(pomodoroSeconds>0)return;

  clearInterval(pomodoroInterval);
  pomodoroInterval=null;
  const completedAt=new Date(pomodoroEndAt).toISOString();
  try{
    S.focusSessions.push(createFocusSession({
      date:today(),
      durationMinutes:pomodoroDurationMinutes,
      startedAt:pomodoroStartedAt,
      completedAt
    }));
    if(S.cloudReady)S.focusSessionsPresent=true;
    save();
    renderFocusSessions();
  }catch(error){
    toast("Sessão concluída, mas não foi possível registrá-la: "+error.message);
  }
  pomodoroStartedAt=null;
  pomodoroEndAt=null;
  pomodoroDurationMinutes=null;
  $("pomodoroDuration").disabled=false;
  $("pomodoroStart").textContent="Começar de novo";
  $("pomodoroStatus").textContent="Você concluiu uma sessão. Esse é um passo de coerência.";
  toast("Sessão de foco concluída. Bom trabalho!");
}

$("pomodoroDuration").onchange=()=>{
  if(pomodoroInterval)return;
  const minutes=Number($("pomodoroDuration").value);
  if(!FOCUS_DURATIONS.includes(minutes))return;
  pomodoroSeconds=minutes*60;
  $("pomodoroStatus").textContent="Pronto quando você estiver.";
  renderPomodoro();
};

$("pomodoroStart").onclick=()=>{
  if(pomodoroInterval)return;
  const durationMinutes=Number($("pomodoroDuration").value);
  if(!FOCUS_DURATIONS.includes(durationMinutes))return toast("Escolha uma duração válida.");
  pomodoroSeconds=durationMinutes*60;
  pomodoroStartedAt=new Date().toISOString();
  pomodoroDurationMinutes=durationMinutes;
  pomodoroEndAt=Date.now()+durationMinutes*60*1000;
  $("pomodoroDuration").disabled=true;
  $("pomodoroStatus").textContent=durationMinutes+" minutos dedicados ao próximo passo.";
  $("pomodoroStart").textContent="Em andamento";
  pomodoroInterval=setInterval(updatePomodoroCountdown,1000);
  updatePomodoroCountdown();
};

// Recalcula o tempo real ao retornar ao DOJO, mesmo após throttling em segundo plano.
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden)updatePomodoroCountdown();
});

$("pomodoroReset").onclick=()=>{
  clearInterval(pomodoroInterval);
  pomodoroInterval=null;
  pomodoroStartedAt=null;
  pomodoroEndAt=null;
  pomodoroDurationMinutes=null;
  $("pomodoroDuration").disabled=false;
  pomodoroSeconds=Number($("pomodoroDuration").value)*60;
  $("pomodoroStart").textContent="Começar";
  $("pomodoroStatus").textContent="Pronto quando você estiver.";
  renderPomodoro();
};
renderPomodoro();
};
renderPomodoro();

$("importBackup").onchange=async(event)=>{
  const file=event.target.files?.[0];
  if(!file)return;
  try{
    if(file.size>10*1024*1024)throw new Error("O backup ultrapassa o limite de 10 MB.");
    const imported=validateBackup(JSON.parse(await file.text()));
    if(!confirm("Restaurar este backup vai substituir os dados atuais desta conta/aparelho. Deseja continuar?"))return;

    S.habits=imported.habits;
    S.checks=imported.checks;
    S.journal=imported.journal;
    S.goals=imported.goals;
    S.reviews=imported.reviews;
    S.dailyMissions=imported.dailyMissions;
    S.focusSessions=imported.focusSessions;
    S.focusSessionsPresent=true;
    S.customQuotes=imported.customQuotes;
    S.reminders=imported.reminders;

    if(save()){
      render();
      toast("Backup restaurado.");
    }
  }catch(error){
    toast("Não foi possível restaurar: "+error.message);
  }finally{
    event.target.value="";
  }
};

let reminderInterval=null;
function startReminderChecks(){
  clearInterval(reminderInterval);
  if(!S.reminders.enabled)return;
  const check=()=>{
    const now=new Date();
    const hhmm=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
    const key="dojo-reminder-"+today()+"-"+hhmm;
    const sent=localStorage.getItem(key);
    let message="";
    if(hhmm===S.reminders.morning)message="Princípio do dia: "+$("dailyQuoteText").textContent;
    if(hhmm===S.reminders.night)message="Reserve alguns minutos para sua reflexão diária.";
    if(message&&!sent){
      if("Notification"in window&&Notification.permission==="granted"){
        new Notification("DOJO — Caminho da Coerência",{body:message,icon:"./icon.svg"});
      }else{
        toast(message);
      }
      localStorage.setItem(key,"1");
    }
  };
  check();
  reminderInterval=setInterval(check,30000);
}

initCloud();
startReminderChecks();
renderQuote();
scheduleDailyQuoteRefresh();

if("serviceWorker"in navigator){
  addEventListener("load",async()=>{
    try{
      const registration=await navigator.serviceWorker.register("./sw.js");
      registration.update();
      registration.addEventListener("updatefound",()=>{
        const worker=registration.installing;
        worker?.addEventListener("statechange",()=>{
          if(worker.state==="installed"&&navigator.serviceWorker.controller){
            toast("Atualização do DOJO disponível. Feche e abra o aplicativo.");
          }
        });
      });
    }catch(error){console.warn("DOJO service worker:",error);}
  });
}
      