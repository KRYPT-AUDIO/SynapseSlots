/* Standalone Synapse Reels demo engine. Credits are local-only and have no cash value. */
(() => {
  const $ = id => document.getElementById(id);
  const symbols = [
    {name:"Synapse",glyph:"✦",pays:[20,80,400]},
    {name:"Lucky 7",glyph:"7",pays:[10,40,150]},
    {name:"Diamond",glyph:"◆",pays:[8,25,100]},
    {name:"Bell",glyph:"♜",pays:[5,15,60]},
    {name:"Bar",glyph:"▰",pays:[4,10,40]},
    {name:"Plum",glyph:"●",pays:[3,8,25]},
    {name:"Cherry",glyph:"❣",pays:[2,5,15]},
    {name:"Bonus",glyph:"❋",pays:null}
  ];
  const SCATTER = 7, FS_MULT = 2, FS_RETRIGGER = 5;
  const fsAward = count => count >= 5 ? 20 : count === 4 ? 12 : 8;
  const weights = [2,4,6,8,10,12,14,3], bag = [];
  weights.forEach((weight,index)=>{for(let i=0;i<weight;i++)bag.push(index)});
  const pick = () => bag[Math.floor(Math.random()*bag.length)];
  const lines = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2]];
  const bets = [5,10,20,50,100,200];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let state = load(), reels = Array.from({length:5},()=>[pick(),pick(),pick()]);
  let busy = false, autoRemaining = 0, autoTimer = null;
  const stats = {spins:0, best:0, net:0};
  const fs = {remaining:0, won:0};

  function load(){try{const v=JSON.parse(localStorage.getItem("synapse-slots-wallet"));return v&&Number.isFinite(v.balance)&&Number.isInteger(v.betIndex)?v:{balance:1000,betIndex:1}}catch{return{balance:1000,betIndex:1}}}
  function save(){try{localStorage.setItem("synapse-slots-wallet",JSON.stringify(state))}catch{}}
  function format(n){return Math.floor(n).toLocaleString("en-GB")}
  function renderReels(){
    $("reels").innerHTML=reels.map((column,c)=>`<div class="reel" data-reel="${c}">${column.map((symbol,r)=>`<div class="reel-cell" data-row="${r}">${symbols[symbol].glyph}</div>`).join("")}</div>`).join("");
  }
  function update(){
    $("slotBalance").textContent=format(state.balance);
    $("navBalance").innerHTML=`${format(state.balance)} <em>CR</em>`;
    $("betValue").textContent=bets[state.betIndex];
    $("statSpins").textContent=format(stats.spins);
    $("statBest").textContent=format(stats.best);
    $("statNet").textContent=(stats.net>0?"+":stats.net<0?"−":"")+format(Math.abs(stats.net));
    $("statNet").dataset.sign=stats.net>0?"up":stats.net<0?"down":"even";
    save();
  }
  function message(text,win=false){$("slotMessage").textContent=text;$("slotMessage").style.color=win?"var(--c-primary)":"var(--c-muted)"}
  function evaluate(){
    const lineBet=bets[state.betIndex]/5;let total=0;const hits=[];
    lines.forEach(line=>{
      const values=line.map((row,col)=>reels[col][row]);
      let base=values.find(v=>v!==0);if(base===undefined)base=0;
      if(base===SCATTER)return;
      let count=0;while(count<5&&(values[count]===base||values[count]===0))count++;
      if(count>=3){total+=Math.round(symbols[base].pays[count-3]*lineBet);hits.push({line,count})}
    });
    return{total,hits};
  }
  function markWins(hits){
    hits.forEach(hit=>hit.line.slice(0,hit.count).forEach((row,col)=>{
      const cell=document.querySelector(`[data-reel="${col}"] [data-row="${row}"]`);
      if(cell)cell.classList.add("winner");
    }));
  }
  async function spin(){
    if(busy)return;
    clearTimeout(autoTimer);
    const free=fs.remaining>0;
    const bet=bets[state.betIndex];
    if(!free&&state.balance<bet){message("NOT ENOUGH CREDITS — LOWER YOUR BET OR RESET");stopAuto();return}
    busy=true;$("spinButton").disabled=true;
    if(free)fs.remaining--;else{state.balance-=bet;stats.net-=bet}
    stats.spins++;updateFs();update();message("REELS IN MOTION…");
    const next=Array.from({length:5},()=>[pick(),pick(),pick()]);
    const columns=[...document.querySelectorAll(".reel")];
    await Promise.all(columns.map((column,index)=>new Promise(resolve=>{
      const strip=[...reels[index],...Array.from({length:10+index*3},pick),...next[index]];
      const h=column.clientHeight/3;
      if(reduced){resolve();return}
      column.style.display="block";
      column.innerHTML=`<div class="reel-strip">${strip.map(s=>`<div class="reel-cell" style="height:${h}px">${symbols[s].glyph}</div>`).join("")}</div>`;
      const animation=column.firstElementChild.animate([{transform:"translateY(0)"},{transform:`translateY(-${(strip.length-3)*h}px)`}],{duration:650+index*180,easing:"cubic-bezier(.16,.72,.2,1)",fill:"forwards"});
      animation.finished.then(resolve).catch(resolve);
    })));
    reels=next;renderReels();
    const result=evaluate();
    const total=result.total*(free?FS_MULT:1);
    const scatters=reels.flat().filter(v=>v===SCATTER).length;
    let note="";
    if(scatters>=3){
      if(free){fs.remaining+=FS_RETRIGGER;note=` · +${FS_RETRIGGER} FREE SPINS`}
      else{fs.remaining=fsAward(scatters);fs.won=0;stopAuto();note=` · ${scatters} BONUS SYMBOLS: ${fs.remaining} FREE SPINS!`}
    }
    if(total){state.balance+=total;stats.net+=total;stats.best=Math.max(stats.best,total);if(free)fs.won+=total;markWins(result.hits);message(`WIN ${format(total)} CREDITS · ${result.hits.length} LINE${result.hits.length===1?"":"S"}${note}`,true)}
    else if(note)message(note.slice(3),true);
    else message(free?"NO WIN ON THIS FREE SPIN":"NO WIN THIS TIME — READY FOR ANOTHER?");
    update();busy=false;$("spinButton").disabled=false;
    if(fs.remaining>0){updateFs();autoTimer=setTimeout(spin,1100);return}
    if(free){message(`FREE SPINS COMPLETE · YOU WON ${format(fs.won)} CREDITS`,fs.won>0);fs.won=0;updateFs();stopAuto();return}
    if(autoRemaining>0){autoRemaining--;updateAuto();if(autoRemaining>0)autoTimer=setTimeout(spin,550);else stopAuto()}
  }
  function updateFs(){
    const on=fs.remaining>0;
    $("fsBanner").hidden=!on;
    $("fsLeft").textContent=fs.remaining;$("fsWon").textContent=format(fs.won);
    document.querySelector(".slot-machine").classList.toggle("is-bonus",on);
    $("spinButton").innerHTML=on?"FREE SPIN <span>↗</span>":"SPIN <span>↗</span>";
    $("autoButton").disabled=on;
  }
  function updateAuto(){$("autoButton").setAttribute("aria-pressed",String(autoRemaining>0));$("autoButton").textContent=autoRemaining?`STOP AUTO (${autoRemaining})`:"AUTO ×10"}
  function stopAuto(){autoRemaining=0;clearTimeout(autoTimer);updateAuto()}
  function reset(){if(busy)return;stopAuto();fs.remaining=0;fs.won=0;updateFs();state.balance=1000;stats.spins=0;stats.best=0;stats.net=0;update();message("DEMO CREDITS RESET TO 1,000")}
  function init(){
    renderReels();update();
    $("paytableRows").innerHTML=symbols.filter(s=>s.pays).map(s=>`<tr><th scope="row"><span class="pay-glyph" aria-hidden="true">${s.glyph}</span> ${s.name}${s.name==="Synapse"?" <em>wild</em>":""}</th>${s.pays.map(p=>`<td>${p}</td>`).join("")}</tr>`).join("");
    $("paytable").innerHTML=symbols.slice(0,4).map(s=>`<div class="pay-item"><b>${s.glyph}</b><small>${s.name} · ×3 ${s.pays[0]}</small></div>`).join("");
    $("spinButton").addEventListener("click",spin);
    $("betDown").addEventListener("click",()=>{if(!busy&&!fs.remaining){state.betIndex=Math.max(0,state.betIndex-1);update()}});
    $("betUp").addEventListener("click",()=>{if(!busy&&!fs.remaining){state.betIndex=Math.min(bets.length-1,state.betIndex+1);update()}});
    $("maxBet").addEventListener("click",()=>{if(!busy&&!fs.remaining){state.betIndex=bets.length-1;update()}});
    $("refillButton").addEventListener("click",reset);$("resetWallet").addEventListener("click",reset);
    $("autoButton").addEventListener("click",()=>{if(autoRemaining){stopAuto()}else{autoRemaining=10;updateAuto();spin()}});
    document.addEventListener("keydown",event=>{if(event.code==="Space"&&event.target===document.body&&$("gamePlayer").hidden&&!document.body.classList.contains("dialog-open")){event.preventDefault();spin()}});
    window.addEventListener("synapse:pause",stopAuto);
  }
  document.addEventListener("DOMContentLoaded",init);
})();