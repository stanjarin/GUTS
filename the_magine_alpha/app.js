
const DB = {
  abstract:[
    "Persistence","Recursion","Identity","Time","Information","Symmetry","Absence","Boundary","Memory","Probability",
    "Cause","Agency","Sequence","Repetition","Equivalence","Observation","Containment","Replacement","Expectation","Delay"
  ],
  paradox:[
    "Brain in a Vat","Ship of Theseus","Grandfather Paradox","Russell's Paradox","Sorites","Unexpected Hanging",
    "Bootstrap Paradox","Theseus Identity","Liar Paradox","Observer Effect","Twin Paradox","Omnipotence Paradox"
  ],
  motor:[
    "Sympathetic Reaction","Transfer","Transformation","Exchange","Prediction","Restoration","Penetration","Animation",
    "Duplication","Transportation","Attraction","Repulsion","Reversal","Continuation","Dissociation"
  ],
  schtick:[
    "Mimicry","Coincidence","Escalation","Misunderstanding","Repetition","Contradiction","Literalism","Delayed Payoff",
    "Impossible Precision","One-upmanship","Role Reversal","Callback","Rule of Three","Understatement"
  ],
  concepts:[
    "{A} causes {B} to continue after its apparent cause has stopped.",
    "A hidden version of something copies the visible version, then becomes independent.",
    "Two separated things behave as though they share one state.",
    "A choice seems free, but its consequence appears to have existed beforehand.",
    "One thing acquires another thing's condition without direct contact.",
    "A copy slowly becomes more real than its source.",
    "An effect survives the disappearance of whatever caused it.",
    "A visible action is echoed elsewhere, then continues on its own.",
    "Information moves from one place to another without an obvious carrier.",
    "A result changes because of something that happens later."
  ],
  props:{
    THINGS:["coin","key","ring","rubber band","paper","envelope","box","bottle","glass","rope","string","dice","book","photo","drawing","watch","clock","light","bell","toy","cloth","pen","cup","ball"],
    THOUGHTS:["written word","number","name","memory","choice","prediction","drawing","list","map","calendar","photograph","voice recording","message","symbol","colour"],
    CARDS:["single card","pair of cards","small packet","full deck","blank cards","duplicate card","marked card","signed card","card box","jokers"],
    PHONE:["message","photo","contact","browser page","timer","alarm","note","voice assistant","clipboard","camera","notification","call","search result","map","web page"]
  },
  basics:{
    THINGS:["Appearance","Vanish","Transformation","Restoration","Transposition","Penetration","Animation","Attraction","Repulsion","Multiplication"],
    THOUGHTS:["Prediction","Revelation","Influence","Thought reading","Coincidence","Memory","Choice","Information transfer","Remote knowledge"],
    CARDS:["Identity","Value","Suit","Order","Location","Selection","Quantity","Matching","Transposition","Prediction"],
    PHONE:["Content","Communication","Timing","Remote interaction","State change","Input/output","Notification","Image","Voice","Browser state"]
  },
  resultFrames:[
    "A {prop} is used to express the concept: “{concept}” The effect culminates in {ending}.",
    "The spectator commits to {riverLower}; a {prop} later behaves according to the concept: “{concept}”",
    "Using {prop}, the performer demonstrates “{concept}” and finishes with {ending}.",
    "The chosen {prop} becomes the physical or informational carrier of “{concept}”, ending when {ending}.",
    "A clean {riverLower} effect built around {prop}: first establish the premise, then reveal that {ending}."
  ],
  endings:[
    "the hidden state is revealed",
    "the copy continues after the original stops",
    "the prediction is shown to have been fixed earlier",
    "the two separated states match",
    "the object or information restores",
    "the effect reverses itself",
    "the spectator's own choice becomes the final proof",
    "the apparent cause is removed but the effect persists"
  ]
};

const freshState = () => ({
  screen:"SPIN",
  history:[],
  spin:{abstract:null,paradox:null,motor:null,schtick:null,locked:{abstract:false,paradox:false,motor:false,schtick:false}},
  choice:null,
  concepts:{candidates:[],chosen:null},
  river:null,
  mode:null,
  props:{scale:null,candidates:[],chosen:[]},
  basics:{applied:[]},
  enhance:{applied:[]},
  results:{candidates:[],chosen:null}
});

let state = load() || freshState();

const $ = s => document.querySelector(s);
function save(){ localStorage.setItem("magine-alpha-state", JSON.stringify(state)); }
function load(){ try{return JSON.parse(localStorage.getItem("magine-alpha-state"))}catch(e){return null} }
function rand(arr){ return arr[Math.floor(Math.random()*arr.length)] }
function esc(s){ return (s??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#039;"}[m])) }
function pushScreen(next){ state.history.push(state.screen); state.screen=next; save(); render(); }
function back(){ if(state.history.length){ state.screen=state.history.pop(); save(); render(); } }
function reset(){ state=freshState(); save(); render(); }

function modal(title,body,actions=[]){
  $("#modalTitle").textContent=title;
  $("#modalBody").innerHTML=body;
  const a=$("#modalActions"); a.innerHTML="";
  actions.forEach(x=>{const b=document.createElement("button"); b.textContent=x.label; if(x.primary)b.className="primary"; b.onclick=x.onClick; a.appendChild(b);});
  $("#modal").classList.remove("hidden"); $("#modal").setAttribute("aria-hidden","false");
}
function closeModal(){ $("#modal").classList.add("hidden"); $("#modal").setAttribute("aria-hidden","true"); }

function spinUnlocked(){
  for(const k of ["abstract","paradox","motor","schtick"]){
    if(!state.spin.locked[k]) state.spin[k]=rand(DB[k]);
  }
  state.choice = [state.spin.abstract,state.spin.paradox,state.spin.motor,state.spin.schtick].filter(Boolean).join(" + ");
  save(); render();
}
function toggleLock(k){ state.spin.locked[k]=!state.spin.locked[k]; save(); render(); }

function generateConcepts(){
  const s=state.spin;
  const seeds = [
    `A hidden thing ${s.motor?.toLowerCase()||"changes"} another thing, coloured by ${s.abstract?.toLowerCase()||"an abstract relation"}.`,
    `${s.schtick||"A strange relation"} turns ${s.paradox||"a paradox"} into something observable.`,
    `One thing affects another at a distance, then continues after the apparent cause stops.`,
    `A visible event is copied elsewhere and becomes independent of its source.`,
    `A result seems to exist before the choice that should have caused it.`
  ];
  const pool=[...seeds,...DB.concepts];
  state.concepts.candidates = [...pool].sort(()=>Math.random()-.5).slice(0,4);
  state.concepts.chosen=null;
  save();
}
function chooseRiver(r){
  state.river=r;
  if(["CARDS","PHONE"].includes(r)){
    modal(`${r}: ROLE`,
      `<p class="help">How is the ${r==="CARDS"?"card":"phone"} functioning in this effect?</p>
       <div class="grid2">
        <button id="objBtn">AS OBJECT</button>
        <button id="infoBtn">AS INFORMATION</button>
       </div>`,
      [{label:"CANCEL",onClick:closeModal}]
    );
    setTimeout(()=>{
      $("#objBtn").onclick=()=>{state.mode="OBJECT"; save(); closeModal(); render();};
      $("#infoBtn").onclick=()=>{state.mode="INFORMATION"; save(); closeModal(); render();};
    },0);
  }else{
    state.mode=null; save(); render();
  }
}
function chooseScale(s){ state.props.scale=s; save(); render(); }

function generateProps(){
  if(state.props.scale==="0"){ state.props.candidates=[]; state.props.chosen=[]; return; }
  const river=state.river||"THINGS";
  let pool=[...(DB.props[river]||DB.props.THINGS)];
  if(river==="CARDS" && state.mode==="INFORMATION") pool.unshift("card identity","card value","card order","selected card");
  if(river==="PHONE" && state.mode==="INFORMATION") pool.unshift("message content","contact name","search result","photo content","notification text");
  state.props.candidates=[...new Set(pool)].sort(()=>Math.random()-.5).slice(0,8);
  save();
}
function toggleProp(p){
  const i=state.props.chosen.indexOf(p);
  if(i>=0) state.props.chosen.splice(i,1); else state.props.chosen.push(p);
  save(); render();
}
function openBasics(){
  const river=state.river||"THINGS";
  const opts=DB.basics[river]||DB.basics.THINGS;
  modal("BASICS",
    `<p class="help">${river} basics. Select any that should colour the current state.</p>
     <div class="list">${opts.map(o=>`<button class="basicOpt ${state.basics.applied.includes(o)?"selected":""}" data-v="${esc(o)}">${esc(o)}</button>`).join("")}</div>`,
    [{label:"BACK",onClick:closeModal},{label:"APPLY",primary:true,onClick:()=>{closeModal();render();}}]
  );
  setTimeout(()=>document.querySelectorAll(".basicOpt").forEach(b=>b.onclick=()=>{
    const v=b.dataset.v, i=state.basics.applied.indexOf(v);
    if(i>=0) state.basics.applied.splice(i,1); else state.basics.applied.push(v);
    save(); b.classList.toggle("selected");
  }),0);
}
function openEnhance(){
  modal("ENHANCE",
    `<div class="notice"><b>Online module not wired in Alpha.</b><br><br>
     The finished version will send the current state and the calling screen to an external model, then return selectable suggestions here without changing state automatically.</div>`,
    [{label:"BACK",onClick:closeModal}]
  );
}
function summaryHtml(){
  return `
  <div class="summary">
    <div class="k">ABSTRACT</div><div>${esc(state.spin.abstract||"—")}</div>
    <div class="k">PARADOX</div><div>${esc(state.spin.paradox||"—")}</div>
    <div class="k">MOTOR</div><div>${esc(state.spin.motor||"—")}</div>
    <div class="k">SCHTICK</div><div>${esc(state.spin.schtick||"—")}</div>
    <div class="k">CONCEPT</div><div>${esc(state.concepts.chosen||"—")}</div>
    <div class="k">RIVER</div><div>${esc(state.river||"—")}${state.mode?` · ${esc(state.mode)}`:""}</div>
    <div class="k">PROPS</div><div>${esc(state.props.scale||"—")} ${state.props.chosen.length?`· ${state.props.chosen.map(esc).join(", ")}`:""}</div>
    <div class="k">BASICS</div><div>${state.basics.applied.length?state.basics.applied.map(x=>`<span class="tag">${esc(x)}</span>`).join(""):"—"}</div>
  </div>`;
}
function generateResults(){
  const props=state.props.chosen.length?state.props.chosen:(state.river==="CARDS"?["cards"]:state.river==="PHONE"?["phone"]:state.props.scale==="0"?["no physical prop"]:["a suitable prop"]);
  const concept=state.concepts.chosen||"the selected concept";
  const riverLower=(state.river||"magic").toLowerCase();
  state.results.candidates=Array.from({length:5},(_,i)=>{
    const frame=DB.resultFrames[i%DB.resultFrames.length];
    return frame.replace("{prop}",rand(props)).replace("{concept}",concept).replace("{ending}",rand(DB.endings)).replace("{riverLower}",riverLower);
  });
  state.results.chosen=null; save();
}

function render(){
  $("#backBtn").disabled = !state.history.length;
  $("#backBtn").onclick=back;
  $("#choicesBtn").onclick=()=>{ if(state.screen!=="CHOICES") pushScreen("CHOICES"); };
  $("#saveBtn").onclick=()=>{save(); $("#status").textContent="SAVED · OFFLINE"; setTimeout(()=>$("#status").textContent="ALPHA · OFFLINE",900);};

  const s=$("#screen");
  if(state.screen==="SPIN"){
    s.innerHTML=`<h1>SPIN</h1><p class="help">Engine D. Spin unlocked reels, lock anything worth keeping, then move to CONCEPTS when the combination is right.</p>
    <div class="card">
      ${["abstract","paradox","motor","schtick"].map(k=>`
      <div class="reel"><div class="label">${k.toUpperCase()}</div><div class="value">${esc(state.spin[k]||"—")}</div><button class="small ${state.spin.locked[k]?"selected":""}" data-lock="${k}">${state.spin.locked[k]?"LOCKED":"LOCK"}</button></div>`).join("")}
      <div class="row"><button id="spinAll" class="primary">SPIN ALL UNLOCKED</button></div>
    </div>
    <div class="choicebox"><div class="kicker">CHOICE</div><div class="choice">${esc(state.choice||"Nothing chosen yet.")}</div></div>
    <div class="spacer"></div><button id="toConcepts" class="primary" ${state.choice?"":"disabled"}>CONCEPTS ▶</button>`;
    $("#spinAll").onclick=spinUnlocked;
    document.querySelectorAll("[data-lock]").forEach(b=>b.onclick=()=>toggleLock(b.dataset.lock));
    $("#toConcepts").onclick=()=>{if(!state.concepts.candidates.length)generateConcepts(); pushScreen("CONCEPTS");};
  }

  if(state.screen==="CONCEPTS"){
    if(!state.concepts.candidates.length) generateConcepts();
    s.innerHTML=`<h1>CONCEPTS</h1><p class="help">Choose a concrete, observable concept; then define the river and prop scale.</p>
    <div class="list">${state.concepts.candidates.map((c,i)=>`<div class="option ${state.concepts.chosen===c?"selected":""}" data-concept="${i}"><div class="title">${String.fromCharCode(65+i)}</div><div class="sub">${esc(c)}</div></div>`).join("")}</div>
    <button id="respinConcepts">RESPIN CONCEPTS</button>
    <h2>RIVER</h2><div class="grid2">${["THINGS","THOUGHTS","CARDS","PHONE"].map(r=>`<button class="${state.river===r?"selected":""}" data-river="${r}">${r}${state.river===r&&state.mode?` · ${state.mode}`:""}</button>`).join("")}</div>
    <h2>PROPS</h2><div class="grid4">${["0","TINY","SMALL","BIG"].map(v=>`<button class="${state.props.scale===v?"selected":""}" data-scale="${v}">${v}</button>`).join("")}</div>
    <h2>MODIFIERS</h2><div class="grid2"><button id="enhanceC">ENHANCE</button><button id="basicsC">BASICS</button></div>
    <div class="spacer"></div><button id="toPropagate" class="primary" ${state.concepts.chosen&&state.river&&state.props.scale?"":"disabled"}>${state.props.scale==="0"?"CHOICES ▶":"PROPAGATE ▶"}</button>`;
    document.querySelectorAll("[data-concept]").forEach(el=>el.onclick=()=>{state.concepts.chosen=state.concepts.candidates[+el.dataset.concept];save();render();});
    $("#respinConcepts").onclick=()=>{generateConcepts();render();};
    document.querySelectorAll("[data-river]").forEach(b=>b.onclick=()=>chooseRiver(b.dataset.river));
    document.querySelectorAll("[data-scale]").forEach(b=>b.onclick=()=>chooseScale(b.dataset.scale));
    $("#enhanceC").onclick=openEnhance; $("#basicsC").onclick=openBasics;
    $("#toPropagate").onclick=()=>{ if(state.props.scale==="0") pushScreen("CHOICES"); else {generateProps(); pushScreen("PROPAGATE");} };
  }

  if(state.screen==="PROPAGATE"){
    if(!state.props.candidates.length) generateProps();
    s.innerHTML=`<h1>PROPAGATE</h1><p class="help">Choose props. Multiple selections are allowed.</p>
    <div class="card">${summaryHtml()}</div>
    <div class="barrel">${state.props.candidates.map(p=>`<div class="prop"><input type="checkbox" ${state.props.chosen.includes(p)?"checked":""} data-prop="${esc(p)}"><span>${esc(p)}</span></div>`).join("")}</div>
    <div class="spacer"></div><button id="spinProps">SPIN BARREL</button>
    <div class="spacer"></div><div class="grid2"><button id="enhanceP">ENHANCE</button><button id="basicsP">BASICS</button></div>
    <div class="spacer"></div><button id="toChoices" class="primary">CHOICES ▶</button>`;
    document.querySelectorAll("[data-prop]").forEach(c=>c.onchange=()=>toggleProp(c.dataset.prop));
    $("#spinProps").onclick=()=>{generateProps();render();};
    $("#enhanceP").onclick=openEnhance; $("#basicsP").onclick=openBasics;
    $("#toChoices").onclick=()=>pushScreen("CHOICES");
  }

  if(state.screen==="CHOICES"){
    s.innerHTML=`<h1>CHOICES</h1><p class="help">Breathing space. Review the current state before asking for tricks.</p>
    <div class="card">${summaryHtml()}</div>
    <div class="grid2"><button id="enhanceCh">ENHANCE</button><button id="basicsCh">BASICS</button></div>
    <div class="spacer"></div><button id="editConcepts">EDIT CONCEPTS</button>
    <div class="spacer"></div><button id="trickBtn" class="primary" ${state.concepts.chosen&&state.river&&state.props.scale?"":"disabled"}>TRICK ▶</button>`;
    $("#enhanceCh").onclick=openEnhance; $("#basicsCh").onclick=openBasics;
    $("#editConcepts").onclick=()=>pushScreen("CONCEPTS");
    $("#trickBtn").onclick=()=>{generateResults();pushScreen("RESULTS");};
  }

  if(state.screen==="RESULTS"){
    if(!state.results.candidates.length) generateResults();
    s.innerHTML=`<h1>RESULTS</h1><p class="help">End of the road: candidate tricks assembled from the current state.</p>
    <div class="list">${state.results.candidates.map((r,i)=>`<div class="option ${state.results.chosen===r?"selected":""}" data-result="${i}"><div class="title">TRICK ${String.fromCharCode(65+i)}</div><div class="sub">${esc(r)}</div></div>`).join("")}</div>
    <div class="spacer"></div><button id="moreResults">MORE RESULTS?</button>
    <div class="spacer"></div><button id="startAgain" class="primary">START AGAIN?</button>`;
    document.querySelectorAll("[data-result]").forEach(el=>el.onclick=()=>{state.results.chosen=state.results.candidates[+el.dataset.result];save();render();});
    $("#moreResults").onclick=()=>{generateResults();render();};
    $("#startAgain").onclick=reset;
  }
}

render();
