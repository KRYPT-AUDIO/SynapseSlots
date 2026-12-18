/* Synapse Slots lobby, filtering, game player, age check, storage choices, settings and play-time reminders. v1.0.2 */
(() => {
  const $ = id => document.getElementById(id);
  const games = window.SYNAPSE_GAMES || [];
  const providerOf = game => game.provider || "Inspired Entertainment";
  const launchUrl = game => game.url || window.SYNAPSE_INSPIRED_URL(game.key);
  const providers = [...new Set(games.map(providerOf))].sort((a,b)=>games.filter(g=>providerOf(g)===b).length-games.filter(g=>providerOf(g)===a).length);
  const recentKey = "synapse-slots-recent";
  const favKey = "synapse-slots-favourites";
  const ageKey = "synapse-slots-age-ok";
  const storageKey = "synapse-slots-storage";
  const settingsKey = "synapse-slots-settings";
  const sessionKey = "synapse-slots-session";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let category = "All", lastFocus = null;

  const safeText = value => String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const readList = key => {try{const v=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(v)?v.filter(k=>typeof k==="string"):[]}catch{return[]}};
  const writeList = (key,list) => {try{localStorage.setItem(key,JSON.stringify(list))}catch{}};
  let favourites = new Set(readList(favKey));
  const store = {
    get(key){try{return localStorage.getItem(key)}catch{return null}},
    set(key,value){try{localStorage.setItem(key,value)}catch{}},
    remove(key){try{localStorage.removeItem(key)}catch{}}
  };
  const historyAllowed = () => store.get(storageKey)==="all";
  const readSettings = () => {try{const s=JSON.parse(store.get(settingsKey)||"{}");return{reminder:[0,15,30,60].includes(s.reminder)?s.reminder:30}}catch{return{reminder:30}}};
  let settings = readSettings();

  function card(game){
    const tag=game.tag?`<span class="game-tag">${safeText(game.tag)}</span>`:"";
    const fav=favourites.has(game.key);
    return `<article class="game-card"><button class="game-launch" data-play="${safeText(game.key)}" aria-label="Play ${safeText(game.name)}"><div class="game-art" style="--art:${game.art}">${tag}${game.cover?`<img class="game-cover" src="${safeText(game.cover)}" alt="" loading="lazy" draggable="false">`:`<span class="game-symbol" aria-hidden="true">${game.symbol}</span>`}<span class="game-hover"><span>PLAY DEMO ↗</span></span></div><div class="game-name">${safeText(game.name)}</div><div class="game-meta"><span>${safeText(providerOf(game).split(" ")[0])}</span><span>${safeText(game.season)}</span></div></button>${favButton(game,fav)}</article>`;
  }
  function favButton(game,fav){
    return `<button class="fav-toggle" type="button" data-fav="${safeText(game.key)}" aria-pressed="${fav}" aria-label="${fav?"Remove":"Add"} ${safeText(game.name)} ${fav?"from":"to"} favourites">${fav?"♥":"♡"}</button>`;
  }

  /* ---------- Filtering ---------- */
  function matches(game,cat){
    if(cat==="Favourites")return favourites.has(game.key);
    return cat==="All"||(cat==="Hot"&&game.tag==="HOT")||(cat==="New"&&game.tag==="NEW")||game.season===cat||providerOf(game)===cat;
  }
  function render(){
    const query=$("gameSearch").value.trim().toLowerCase();
    const list=sortGames(games.filter(game=>matches(game,category)&&game.name.toLowerCase().includes(query)));
    $("gameGrid").innerHTML=list.map(card).join("");
    $("emptyState").hidden=list.length>0;
    $("emptyState").textContent=category==="Favourites"&&!query?"No favourites yet. Tap the ♡ on any game to save it here.":"No games found. Try another search.";
    $("gameCount").textContent=`${list.length} demo game${list.length===1?"":"s"}${query?` matching “${query}”`:category==="Favourites"?" saved to your favourites":" available to explore"}.`;
    $("gamesTitle").innerHTML=category==="All"?"Explore <span>all games</span>":category==="Favourites"?"Your <span>favourites</span>":`Explore <span>${safeText(category)} games</span>`;
  }
  function sortGames(list){
    const mode=$("gameSort").value, byName=(a,b)=>a.name.localeCompare(b.name,"en-GB");
    if(mode==="az")return [...list].sort(byName);
    if(mode==="za")return [...list].sort((a,b)=>byName(b,a));
    if(mode==="provider")return [...list].sort((a,b)=>providerOf(a).localeCompare(providerOf(b))||byName(a,b));
    return list;
  }
  function currentList(){
    const query=$("gameSearch").value.trim().toLowerCase();
    return games.filter(game=>matches(game,category)&&game.name.toLowerCase().includes(query));
  }
  function surprise(){
    const pool=currentList().length?currentList():games;
    if(!pool.length)return;
    openGame(pool[Math.floor(Math.random()*pool.length)].key);
  }
  function setCategory(next){
    category=next;
    document.querySelectorAll("[data-category]").forEach(button=>{
      const active=button.dataset.category===next;
      button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
    });
    render();
  }

  /* ---------- Favourites ---------- */
  function toggleFavourite(key){
    const game=games.find(g=>g.key===key);if(!game)return;
    favourites.has(key)?favourites.delete(key):favourites.add(key);
    writeList(favKey,[...favourites]);
    const fav=favourites.has(key);
    document.querySelectorAll(`[data-fav="${CSS.escape(key)}"]`).forEach(button=>{
      button.setAttribute("aria-pressed",String(fav));
      button.setAttribute("aria-label",`${fav?"Remove":"Add"} ${game.name} ${fav?"from":"to"} favourites`);
      button.textContent=fav?"♥":"♡";
    });
    if(category==="Favourites"){
      const focusKey=document.activeElement&&document.activeElement.dataset.fav;
      render();
      if(focusKey){const again=$("gameGrid").querySelector(`[data-fav="${CSS.escape(focusKey)}"]`);if(again)again.focus()}
    }
  }

  /* ---------- Recently played ---------- */
  function renderRecent(){
    const list=(historyAllowed()?readList(recentKey):[]).map(key=>games.find(g=>g.key===key)).filter(Boolean);
    $("recent").hidden=list.length===0;
    $("recentGames").innerHTML=list.map(card).join("");
  }
  function remember(key){
    if(!historyAllowed())return;
    writeList(recentKey,[key,...readList(recentKey).filter(x=>x!==key)].slice(0,8));
    renderRecent();
  }

  /* ---------- Game player ---------- */
  function openGame(key){
    const game=games.find(item=>item.key===key);if(!game)return;
    if(store.get(ageKey)!=="yes"){pendingGame=key;showAgeGate();return}
    lastFocus=document.activeElement;
    $("playerTitle").textContent=game.name;$("playerProvider").textContent=`${providerOf(game)} · DEMO`;
    $("openExternal").href=launchUrl(game);$("gameFrame").src=launchUrl(game);
    $("gamePlayer").hidden=false;document.body.style.overflow="hidden";$("closePlayer").focus();
    remember(key);
    history.replaceState(null,"",`#play-${key}`);
  }
  function closeGame(){
    $("gamePlayer").hidden=true;$("gameFrame").src="about:blank";document.body.style.overflow="";
    history.replaceState(null,"",location.pathname+location.search);
    if(lastFocus&&typeof lastFocus.focus==="function"&&document.contains(lastFocus))lastFocus.focus();
  }

  /* ---------- Hero slides ---------- */
  const seasonCount = season => games.filter(g=>g.season===season).length;
  const newest = games.find(g=>g.tag==="NEW") || games[0];
  const slides = [
    {eyebrow:"THE NEXT LEVEL OF DEMO PLAY",title:"YOUR NEXT<br><span>BIG SPIN.</span>",text:"Step into the Synapse universe. Discover a hand-picked collection of demo slots and play our own original machine.",cta:"PLAY SYNAPSE REELS",href:"#originals",reels:["✦","7","◆"]},
    newest&&{eyebrow:`NEW FROM ${providerOf(newest).toUpperCase()}`,title:`${safeText(newest.name.toUpperCase())}<br><span>HAS LANDED.</span>`,text:`${newest.name} is fresh in the lobby. Launch it in the Synapse player with free demo credits — no sign-up, no deposits.`,cta:`PLAY ${newest.name.toUpperCase()}`,href:`#play-${newest.key}`,reels:[newest.symbol,"✦",newest.symbol]},
    seasonCount("Christmas")&&{eyebrow:"SEASONAL COLLECTION",title:"FESTIVE<br><span>FREE SPINS.</span>",text:`${seasonCount("Christmas")} Christmas demo slots, wrapped and ready. Snow, gifts and big bonus wheels — all on play credits.`,cta:"BROWSE CHRISTMAS",href:"#games",category:"Christmas",reels:["❄","🎁","★"]}
  ].filter(Boolean);
  let slideIndex=0, slideTimer=null, slidePaused=false;

  function showSlide(index,animate=true){
    slideIndex=(index+slides.length)%slides.length;
    const slide=slides[slideIndex];
    const apply=()=>{
      $("heroEyebrow").textContent=slide.eyebrow;
      $("heroTitle").innerHTML=slide.title;
      $("heroText").textContent=slide.text;
      $("heroCtaLabel").textContent=slide.cta;
      $("heroCta").href=slide.href;
      $("heroCta").dataset.category=slide.category||"";
      [...$("heroReels").children].forEach((cell,i)=>{cell.textContent=slide.reels[i]});
      $("heroDots").querySelectorAll("button").forEach((dot,i)=>{
        dot.classList.toggle("pagination-active",i===slideIndex);
        dot.setAttribute("aria-current",i===slideIndex?"true":"false");
      });
      $("heroCopy").classList.remove("is-changing");$("heroReels").classList.remove("is-changing");
    };
    if(animate&&!reducedMotion){
      $("heroCopy").classList.add("is-changing");$("heroReels").classList.add("is-changing");
      setTimeout(apply,300);
    }else apply();
  }
  function scheduleSlides(){
    clearInterval(slideTimer);
    if(reducedMotion||slides.length<2)return;
    slideTimer=setInterval(()=>{if(!slidePaused&&!document.hidden&&$("gamePlayer").hidden)showSlide(slideIndex+1)},7000);
  }
  function initHero(){
    $("heroDots").innerHTML=slides.map((s,i)=>`<button type="button" aria-label="Show slide ${i+1} of ${slides.length}"></button>`).join("");
    $("heroDots").hidden=slides.length<2;
    $("heroDots").addEventListener("click",event=>{
      const dot=event.target.closest("button");if(!dot)return;
      showSlide([...$("heroDots").children].indexOf(dot));scheduleSlides();
    });
    $("heroCta").addEventListener("click",event=>{
      const cat=event.currentTarget.dataset.category;
      if(cat){event.preventDefault();setCategory(cat);$("games").scrollIntoView({behavior:reducedMotion?"auto":"smooth"})}
    });
    const hero=document.querySelector(".hero");
    hero.addEventListener("mouseenter",()=>{slidePaused=true});
    hero.addEventListener("mouseleave",()=>{slidePaused=false});
    hero.addEventListener("focusin",()=>{slidePaused=true});
    hero.addEventListener("focusout",()=>{slidePaused=false});
    showSlide(0,false);scheduleSlides();
  }

  /* ---------- Dialogs ---------- */
  let pendingGame=null;
  const dialogStack=[];
  const focusables = el => [...el.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select,[tabindex]:not([tabindex="-1"])')].filter(x=>x.offsetParent!==null);
  function openDialog(id,focusId){
    const el=$(id);if(!el.hidden)return;
    dialogStack.push({el,returnTo:document.activeElement});
    el.hidden=false;document.body.classList.add("dialog-open");
    const target=focusId?$(focusId):focusables(el)[0];
    if(target)target.focus();
  }
  function closeDialog(id){
    const index=dialogStack.findIndex(d=>d.el.id===id);if(index<0)return;
    const [entry]=dialogStack.splice(index,1);entry.el.hidden=true;
    if(!dialogStack.length)document.body.classList.remove("dialog-open");
    const back=entry.returnTo;
    if(back&&document.contains(back)&&back.offsetParent!==null)back.focus();
  }
  const topDialog = () => dialogStack[dialogStack.length-1];
  document.addEventListener("keydown",event=>{
    const top=topDialog();if(!top)return;
    if(event.key==="Tab"){
      const items=focusables(top.el);if(!items.length)return;
      const first=items[0],last=items[items.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
    if(event.key==="Escape"){
      event.stopImmediatePropagation();
      if(top.el.id==="settingsDialog")closeDialog("settingsDialog");
      else if(top.el.id==="paytableDialog")closeDialog("paytableDialog");
      else if(top.el.id==="realityCheck")continuePlaying();
      else if(top.el.id==="breakScreen")closeDialog("breakScreen");
    }
  },true);

  /* ---------- Age check ---------- */
  function showAgeGate(){openDialog("ageGate","ageYes")}
  function initAge(){
    $("ageYes").addEventListener("click",()=>{
      store.set(ageKey,"yes");closeDialog("ageGate");startSession();maybeShowStorageBanner();
      if(pendingGame){const key=pendingGame;pendingGame=null;openGame(key)}
    });
    $("ageNo").addEventListener("click",()=>{closeDialog("ageGate");openDialog("ageBlocked")});
    $("ageBack").addEventListener("click",()=>{closeDialog("ageBlocked");showAgeGate()});
    if(store.get(ageKey)==="yes"){startSession();maybeShowStorageBanner()}else showAgeGate();
  }

  /* ---------- Storage choices ---------- */
  function maybeShowStorageBanner(){ $("storageBanner").hidden=store.get(storageKey)!==null; }
  function setStorageChoice(choice){
    store.set(storageKey,choice);
    if(choice!=="all")store.remove(recentKey);
    $("storageBanner").hidden=true;$("historyToggle").checked=choice==="all";renderRecent();
  }

  /* ---------- Session and play-time reminders ---------- */
  function readSession(){try{return JSON.parse(sessionStorage.getItem(sessionKey))}catch{return null}}
  function writeSession(s){try{sessionStorage.setItem(sessionKey,JSON.stringify(s))}catch{}}
  let session=null;
  function startSession(){
    if(session)return;
    session=readSession();
    if(!session||!Number.isFinite(session.start)){session={start:Date.now(),last:Date.now()};writeSession(session)}
    setInterval(checkReminder,10000);
  }
  const minutesSince = t => Math.max(0,Math.floor((Date.now()-t)/60000));
  const describe = m => m<1?"less than a minute":m<60?`${m} minute${m===1?"":"s"}`:`${Math.floor(m/60)} hour${Math.floor(m/60)===1?"":"s"}${m%60?` ${m%60} minute${m%60===1?"":"s"}`:""}`;
  function checkReminder(){
    if(!session||!settings.reminder||!$("realityCheck").hidden||!$("ageGate").hidden)return;
    if(Date.now()-session.last>=settings.reminder*60000)showReminder();
  }
  function showReminder(){
    window.dispatchEvent(new CustomEvent("synapse:pause"));
    try{$("gameFrame").contentWindow.postMessage({type:"synapse:pause"},location.origin)}catch{}
    $("realityTime").textContent=describe(minutesSince(session.start));
    openDialog("realityCheck","realityContinue");
  }
  function acknowledge(){session.last=Date.now();writeSession(session)}
  function continuePlaying(){acknowledge();closeDialog("realityCheck")}
  function takeBreak(){
    acknowledge();closeDialog("realityCheck");
    if(!$("gamePlayer").hidden)closeGame();
    openDialog("breakScreen","breakDone");
  }

  /* ---------- Settings ---------- */
  let clearArmed=false;
  function openSettings(){
    if(!$("ageGate").hidden)return;
    $("sessionTime").textContent=describe(session?minutesSince(session.start):0);
    document.querySelectorAll('input[name="reminder"]').forEach(r=>{r.checked=Number(r.value)===settings.reminder});
    $("historyToggle").checked=historyAllowed();
    $("settingsStatus").textContent="";clearArmed=false;$("clearData").textContent="Clear all my data";
    openDialog("settingsDialog","settingsClose");
  }
  function initSettings(){
    document.addEventListener("click",event=>{if(event.target.closest("[data-open-paytable]")){event.preventDefault();openDialog("paytableDialog","paytableClose")}});
    $("paytableClose").addEventListener("click",()=>closeDialog("paytableDialog"));
    $("paytableDialog").addEventListener("click",event=>{if(event.target===$("paytableDialog"))closeDialog("paytableDialog")});
    document.addEventListener("click",event=>{if(event.target.closest("[data-open-settings]")){event.preventDefault();if(!$("realityCheck").hidden)continuePlaying();openSettings()}});
    $("settingsClose").addEventListener("click",()=>closeDialog("settingsDialog"));
    $("settingsDialog").addEventListener("click",event=>{if(event.target===$("settingsDialog"))closeDialog("settingsDialog")});
    $("reminderChoices").addEventListener("change",event=>{
      settings.reminder=Number(event.target.value);store.set(settingsKey,JSON.stringify(settings));
      if(session)acknowledge();
      $("settingsStatus").textContent=settings.reminder?`Reminders every ${settings.reminder} minutes.`:"Reminders are off.";
    });
    $("historyToggle").addEventListener("change",event=>{
      setStorageChoice(event.target.checked?"all":"essential");
      $("settingsStatus").textContent=event.target.checked?"Recently played history is on.":"History is off and has been deleted.";
    });
    $("clearData").addEventListener("click",()=>{
      if(!clearArmed){clearArmed=true;$("clearData").textContent="Tap again to delete everything";$("settingsStatus").textContent="This resets your balance, favourites, history and settings.";return}
      try{Object.keys(localStorage).filter(k=>k.startsWith("synapse-slots-")).forEach(k=>localStorage.removeItem(k))}catch{}
      try{sessionStorage.removeItem(sessionKey)}catch{}
      history.replaceState(null,"",location.pathname+location.search);location.reload();
    });
    $("storageEssential").addEventListener("click",()=>setStorageChoice("essential"));
    $("storageAll").addEventListener("click",()=>setStorageChoice("all"));
    $("realityContinue").addEventListener("click",continuePlaying);
    $("realityBreak").addEventListener("click",takeBreak);
    $("breakDone").addEventListener("click",()=>closeDialog("breakScreen"));
  }

  /* ---------- Live counts ---------- */
  function fillCounts(){
    const values={games:games.length,providers:providers.length};
    document.querySelectorAll("[data-count]").forEach(el=>{
      const value=values[el.dataset.count];if(value===undefined)return;
      el.textContent=String(value).padStart(Number(el.dataset.pad)||1,"0");
    });
  }

  function init(){
    fillCounts();
    $("featuredGames").innerHTML=games.filter(g=>g.tag==="HOT"||g.tag==="NEW").map(card).join("");
    renderRecent();
    render();
    initHero();
    $("providerGrid").innerHTML=providers.map(provider=>`<a class="provider-card" href="#games" data-provider="${safeText(provider)}"><span><b>${safeText(provider)}</b><small>${games.filter(g=>providerOf(g)===provider).length} demo games</small></span><strong>↗</strong></a>`).join("");

    document.addEventListener("click",event=>{
      const fav=event.target.closest("[data-fav]");
      if(fav){event.preventDefault();toggleFavourite(fav.dataset.fav);return}
      const play=event.target.closest("[data-play]");
      if(play)openGame(play.dataset.play);
    });
    $("categoryBar").addEventListener("click",event=>{const button=event.target.closest("[data-category]");if(button){setCategory(button.dataset.category);$("games").scrollIntoView({behavior:"smooth"})}});
    $("clearRecent").addEventListener("click",()=>{writeList(recentKey,[]);renderRecent();$("featured").scrollIntoView({behavior:"smooth"})});
    $("gameSearch").addEventListener("input",render);
    $("headerSearch").addEventListener("input",event=>{$("gameSearch").value=event.target.value;setCategory("All");render()});
    $("headerSearch").addEventListener("keydown",event=>{if(event.key==="Enter")$("games").scrollIntoView({behavior:"smooth"})});
    $("providerGrid").addEventListener("click",event=>{const link=event.target.closest("[data-provider]");if(link){event.preventDefault();setCategory(link.dataset.provider);$("games").scrollIntoView({behavior:"smooth"})}});
    $("closePlayer").addEventListener("click",closeGame);
    $("gamePlayer").addEventListener("click",event=>{if(event.target===$("gamePlayer"))closeGame()});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("gamePlayer").hidden)closeGame()});
    $("menuToggle").addEventListener("click",()=>{const open=$("mobileNav").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open))});
    $("mobileNav").addEventListener("click",event=>{if(event.target.closest("a")){$("mobileNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false")}});
    document.querySelectorAll(".js-year").forEach(el=>{el.textContent=new Date().getFullYear()});
    $("gameSort").addEventListener("change",render);
    $("surpriseMe").addEventListener("click",surprise);
    initSettings();initAge();
    const route=()=>{
      if(location.hash==="#settings"){history.replaceState(null,"",location.pathname+location.search);if(store.get(ageKey)==="yes")openSettings();return}
      const match=location.hash.match(/^#play-([A-Za-z0-9_-]+)$/);if(match)openGame(match[1]);
    };
    window.addEventListener("hashchange",route);route();
  }
  document.addEventListener("DOMContentLoaded",init);
})();
