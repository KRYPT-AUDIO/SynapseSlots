/* Synapse Slots lobby, filtering and game-player UI. */
(() => {
  const $ = id => document.getElementById(id);
  const games = window.SYNAPSE_GAMES || [];
  const providerOf = game => game.provider || "Inspired Entertainment";
  const launchUrl = game => game.url || window.SYNAPSE_INSPIRED_URL(game.key);
  let category = "All", lastFocus = null;
  const recentKey = "synapse-slots-recent";
  const safeText = value => String(value).replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  function card(game){
    const tag=game.tag?`<span class="game-tag">${safeText(game.tag)}</span>`:"";
    return `<article class="game-card"><button class="game-launch" data-play="${safeText(game.key)}" aria-label="Play ${safeText(game.name)}"><div class="game-art" style="--art:${game.art}">${tag}<span class="game-symbol" aria-hidden="true">${game.symbol}</span><span class="game-hover"><span>PLAY DEMO ↗</span></span></div><div class="game-name">${safeText(game.name)}</div><div class="game-meta"><span>${safeText(providerOf(game).split(" ")[0])}</span><span>${safeText(game.season)}</span></div></button></article>`;
  }
  function matches(game,cat){
    return cat==="All"||(cat==="Hot"&&game.tag==="HOT")||(cat==="New"&&game.tag==="NEW")||game.season===cat||providerOf(game)===cat;
  }
  function render(){
    const query=$("gameSearch").value.trim().toLowerCase();
    const list=games.filter(game=>matches(game,category)&&game.name.toLowerCase().includes(query));
    $("gameGrid").innerHTML=list.map(card).join("");
    $("emptyState").hidden=list.length>0;
    $("gameCount").textContent=`${list.length} demo game${list.length===1?"":"s"}${query?` matching “${query}”`:" available to explore"}.`;
    $("gamesTitle").innerHTML=category==="All"?"Explore <span>all games</span>":`Explore <span>${safeText(category)} games</span>`;
  }
  function setCategory(next){
    category=next;
    document.querySelectorAll("[data-category]").forEach(button=>{
      const active=button.dataset.category===next;
      button.classList.toggle("active",active);button.setAttribute("aria-pressed",String(active));
    });
    render();
  }
  function openGame(key){
    const game=games.find(item=>item.key===key);if(!game)return;
    lastFocus=document.activeElement;
    $("playerTitle").textContent=game.name;$("playerProvider").textContent=`${providerOf(game)} · DEMO`;
    $("openExternal").href=launchUrl(game);$("gameFrame").src=launchUrl(game);
    $("gamePlayer").hidden=false;document.body.style.overflow="hidden";$("closePlayer").focus();
    try{const old=JSON.parse(localStorage.getItem(recentKey)||"[]");localStorage.setItem(recentKey,JSON.stringify([key,...old.filter(x=>x!==key)].slice(0,8)))}catch{}
    history.replaceState(null,"",`#play-${key}`);
  }
  function closeGame(){
    $("gamePlayer").hidden=true;$("gameFrame").src="about:blank";document.body.style.overflow="";
    history.replaceState(null,"",location.pathname+location.search);
    if(lastFocus&&typeof lastFocus.focus==="function")lastFocus.focus();
  }
  function init(){
    $("featuredGames").innerHTML=games.filter(g=>g.tag==="HOT"||g.tag==="NEW").map(card).join("");
    render();
    const providers=["Inspired Entertainment","ELK Studios","Hacksaw Gaming"];
    $("providerGrid").innerHTML=providers.map(provider=>`<a class="provider-card" href="#games" data-provider="${safeText(provider)}"><span><b>${safeText(provider)}</b><small>${games.filter(g=>providerOf(g)===provider).length} demo games</small></span><strong>↗</strong></a>`).join("");
    $("categoryBar").addEventListener("click",event=>{const button=event.target.closest("[data-category]");if(button){setCategory(button.dataset.category);$("games").scrollIntoView({behavior:"smooth"})}});
    $("gameGrid").addEventListener("click",event=>{const button=event.target.closest("[data-play]");if(button)openGame(button.dataset.play)});
    $("featuredGames").addEventListener("click",event=>{const button=event.target.closest("[data-play]");if(button)openGame(button.dataset.play)});
    $("gameSearch").addEventListener("input",render);
    $("headerSearch").addEventListener("input",event=>{$("gameSearch").value=event.target.value;setCategory("All");render()});
    $("headerSearch").addEventListener("keydown",event=>{if(event.key==="Enter")$("games").scrollIntoView({behavior:"smooth"})});
    $("providerGrid").addEventListener("click",event=>{const link=event.target.closest("[data-provider]");if(link){event.preventDefault();setCategory(link.dataset.provider);$("games").scrollIntoView({behavior:"smooth"})}});
    $("closePlayer").addEventListener("click",closeGame);
    $("gamePlayer").addEventListener("click",event=>{if(event.target===$("gamePlayer"))closeGame()});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("gamePlayer").hidden)closeGame()});
    $("menuToggle").addEventListener("click",()=>{const open=$("mobileNav").classList.toggle("open");$("menuToggle").setAttribute("aria-expanded",String(open))});
    $("mobileNav").addEventListener("click",event=>{if(event.target.closest("a")){$("mobileNav").classList.remove("open");$("menuToggle").setAttribute("aria-expanded","false")}});
    $("year").textContent=new Date().getFullYear();
    const route=()=>{const match=location.hash.match(/^#play-([A-Za-z0-9_-]+)$/);if(match)openGame(match[1])};
    window.addEventListener("hashchange",route);route();
  }
  document.addEventListener("DOMContentLoaded",init);
})();