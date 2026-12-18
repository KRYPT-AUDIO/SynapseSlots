/* Synapse Originals: shared game page. Reads window.SYNAPSE_GAME and builds the machine.
   Credits are free-play only, kept in this browser, and have no cash value. */
(() => {
  const G = window.SYNAPSE_GAME;
  const core = window.SynapseCore.create(G);
  const sfx = window.SynapseSound.create(G.sound);
  const $ = id => document.getElementById(id);
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const BETS = [5, 10, 20, 50, 100, 200];
  const WALLET_KEY = "synapse-slots-originals-wallet";
  const AGE_KEY = "synapse-slots-age-ok";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fs = { remaining: 0, won: 0 };
  let grid = core.randomGrid(Math.random);
  let busy = false, autoLeft = 0, timer = null;

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } }
  };
  function loadWallet() {
    try { const v = JSON.parse(store.get(WALLET_KEY)); if (v && Number.isFinite(v.balance) && Number.isInteger(v.betIndex) && BETS[v.betIndex]) return v; } catch { /* use default */ }
    return { balance: 1000, betIndex: 1 };
  }
  const wallet = loadWallet();
  const fmt = n => Math.floor(n).toLocaleString("en-GB");
  const glyphOf = i => core.symbols[i].glyph;
  const imgOf = i => `assets/${G.slug}/s${i}.svg`;
  /* A symbol is its drawing; if the file cannot load the cell falls back to the text glyph. */
  const symHTML = i => `<img src="${imgOf(i)}" alt="${esc(core.symbols[i].name)}" data-glyph="${esc(glyphOf(i))}" draggable="false">`;
  document.addEventListener("error", e => {
    const t = e.target;
    if (t && t.tagName === "IMG" && t.dataset.glyph) t.replaceWith(document.createTextNode(t.dataset.glyph));
  }, true);
  core.symbols.forEach((_, i) => { const im = new Image(); im.src = imgOf(i); });
  const cellClass = i => (i === 0 ? " is-wild" : i === core.SCATTER && core.hasScatter ? " is-scatter" : "");
  const levelOf = (total, bet) => (total >= bet * 10 ? 3 : total >= bet * 3 ? 2 : 1);

  function build() {
    const root = document.documentElement;
    root.style.setProperty("--g-a", G.theme[0]);
    root.style.setProperty("--g-b", G.theme[1]);
    root.style.setProperty("--cols", core.cols);
    root.style.setProperty("--g-bg", `url("assets/${G.slug}/bg.svg")`);
    document.title = `${G.title} — Synapse Originals`;
    const rules = [
      `Wins pay left to right on <b>5 paylines</b>. Values are multiples of the line bet (your bet ÷ 5).`,
      `<b>${esc(core.symbols[0].glyph)} ${esc(core.symbols[0].name)}</b> is wild and substitutes for every symbol${core.hasScatter ? " except the Bonus" : ""}.`
    ];
    if (G.expandingWild) rules.push("A wild on reels 2, 3 or 4 <b>expands</b> to fill the whole reel before wins are counted.");
    if (G.wildDoubles) rules.push("Any win that includes a wild is <b>doubled</b>.");
    if (core.hasScatter) rules.push(`<b>${esc(G.scatter.g)} ${esc(G.scatter.n)}:</b> 3 or more anywhere start free spins (3 give 8, 4 give 12, 5 or more give 20). Free spins cost nothing, pay <b>×${core.freeMult}</b>, and 3 or more more add 5 spins. The Bonus does not pay on lines.`);
    const head = core.symbols.filter(s => s.pays).map(s => `<tr><th scope="row"><span class="pay-glyph">${symHTML(core.symbols.indexOf(s))}</span> ${esc(s.name)}</th>${s.pays.map(p => `<td>${p}</td>`).join("")}</tr>`).join("");
    const cols = core.cols === 3 ? "<th scope=\"col\">×3</th>" : "<th scope=\"col\">×3</th><th scope=\"col\">×4</th><th scope=\"col\">×5</th>";
    $("app").innerHTML = `
      <header class="g-head">
        <a class="g-back" href="../index.html#games" target="_top">← Lobby</a>
        <div class="g-title"><h1>${esc(G.title)}</h1><p>${esc(G.tagline)}</p></div>
        <div class="g-right"><button id="sound" class="g-sound" type="button" aria-pressed="true" aria-label="Sound on"></button><div class="g-balance"><small>CREDITS</small><b id="bal"></b></div></div>
      </header>
      <div class="g-banner" id="fsBanner" role="status" hidden><b>FREE SPINS · ×${core.freeMult} WINS</b><span><b id="fsLeft">0</b> left · won <b id="fsWon">0</b></span></div>
      <section class="g-machine" id="machine" aria-label="${esc(G.title)} reels">
        <div class="g-reels" id="reels"></div><div class="g-big" id="big" hidden aria-hidden="true"></div>
        <p class="g-msg" id="msg" aria-live="polite">READY WHEN YOU ARE</p>
      </section>
      <div class="g-controls">
        <div class="g-bet"><button id="betDown" type="button" aria-label="Decrease bet">−</button><span><small>BET</small><b id="betVal"></b></span><button id="betUp" type="button" aria-label="Increase bet">+</button></div>
        <button id="spin" class="g-spin" type="button">SPIN <span>↗</span></button>
      </div>
      <div class="g-options">
        ${core.hasScatter ? '<button id="auto" type="button" aria-pressed="false">AUTO ×10</button>' : '<button id="auto" type="button" aria-pressed="false">AUTO ×10</button>'}
        <button id="maxBet" type="button">MAX BET</button>
        <button id="reset" type="button">RESET CREDITS</button>
      </div>
      <details class="g-pay"><summary>Paytable and rules</summary>
        <table><thead><tr><th scope="col">Symbol</th>${cols}</tr></thead><tbody>${head}</tbody></table>
        <ul>${rules.map(r => `<li>${r}</li>`).join("")}</ul>
      </details>
      <p class="g-fine">A Synapse Original by Synapse Labs UK Ltd. Free-play demo credits only: no deposits, no prizes, no cash value. 18+. <a href="../legal/responsible-play.html" target="_top">Responsible play</a></p>`;
  }

  function renderReels() {
    $("reels").innerHTML = grid.map((reel, c) => `<div class="g-reel" data-reel="${c}">${reel.map((s, r) => `<div class="g-cell${cellClass(s)}" data-row="${r}">${symHTML(s)}</div>`).join("")}</div>`).join("");
  }
  function message(text, win) { $("msg").textContent = text; $("msg").classList.toggle("is-win", !!win); }
  function update() {
    $("bal").textContent = fmt(wallet.balance);
    $("betVal").textContent = BETS[wallet.betIndex];
    const on = fs.remaining > 0;
    $("fsBanner").hidden = !on;
    $("fsLeft").textContent = fs.remaining;
    $("fsWon").textContent = fmt(fs.won);
    $("machine").classList.toggle("is-bonus", on);
    $("spin").innerHTML = on ? "FREE SPIN <span>↗</span>" : "SPIN <span>↗</span>";
    $("auto").disabled = on;
    $("auto").setAttribute("aria-pressed", String(autoLeft > 0));
    $("auto").textContent = autoLeft ? `STOP AUTO (${autoLeft})` : "AUTO ×10";
    $("sound").setAttribute("aria-pressed", String(sfx.enabled));
    $("sound").setAttribute("aria-label", sfx.enabled ? "Sound on. Press to mute" : "Sound off. Press to turn on");
    $("sound").textContent = sfx.enabled ? "🔊" : "🔇";
    store.set(WALLET_KEY, JSON.stringify(wallet));
  }
  function stopAuto() { autoLeft = 0; clearTimeout(timer); update(); }
  let bigTimer = null;
  function showBig(total) {
    const el = $("big");
    el.innerHTML = `<b>BIG WIN</b><span>${fmt(total)}</span>`;
    el.hidden = false;
    clearTimeout(bigTimer);
    bigTimer = setTimeout(() => { el.hidden = true; }, 2200);
  }
  function mark(hits) {
    hits.forEach(h => h.line.slice(0, h.count).forEach((row, c) => {
      const el = document.querySelector(`[data-reel="${c}"] [data-row="${row}"]`);
      if (el) el.classList.add("winner");
    }));
  }
  const wait = ms => new Promise(r => setTimeout(r, reduced ? 0 : ms));

  async function spin() {
    if (busy) return;
    clearTimeout(timer);
    const free = fs.remaining > 0;
    const bet = BETS[wallet.betIndex];
    if (!free && wallet.balance < bet) { message("NOT ENOUGH CREDITS — LOWER YOUR BET OR RESET"); stopAuto(); return; }
    busy = true; $("spin").disabled = true;
    if (free) fs.remaining--; else wallet.balance -= bet;
    update(); message("REELS IN MOTION…"); sfx.play("spin");
    const next = core.randomGrid(Math.random);
    const columns = [...document.querySelectorAll(".g-reel")];
    if (!reduced) {
      await Promise.all(columns.map((column, i) => new Promise(resolve => {
        const strip = [...grid[i], ...Array.from({ length: 10 + i * 3 }, () => core.pick(Math.random)), ...next[i]];
        const h = column.clientHeight / 3;
        column.style.display = "block";
        column.innerHTML = `<div class="g-strip">${strip.map(s => `<div class="g-cell${cellClass(s)}" style="height:${h}px">${symHTML(s)}</div>`).join("")}</div>`;
        const a = column.firstElementChild.animate([{ transform: "translateY(0)" }, { transform: `translateY(-${(strip.length - 3) * h}px)` }], { duration: 650 + i * 180, easing: "cubic-bezier(.16,.72,.2,1)", fill: "forwards" });
        a.finished.then(() => { sfx.play("stop", i); resolve(); }).catch(resolve);
      })));
    }
    grid = next; renderReels();
    if (reduced) sfx.play("stop", 2);
    const ex = core.expand(grid);
    if (ex.expanded.length) {
      message("EXPANDING WILD!", true); sfx.play("expand");
      await wait(450);
      grid = ex.grid; renderReels();
      await wait(250);
    }
    const result = core.evaluate(grid, bet, free);
    let note = "";
    if (result.scatters >= 3) {
      if (free) { fs.remaining += core.retrigger; note = ` · +${core.retrigger} FREE SPINS`; }
      else { fs.remaining = core.awardFor(result.scatters); fs.won = 0; stopAuto(); note = ` · ${result.scatters} BONUS SYMBOLS: ${fs.remaining} FREE SPINS!`; }
    }
    const bonusNow = note.includes("BONUS SYMBOLS");
    if (bonusNow) sfx.play("bonus");
    if (result.total) {
      const level = levelOf(result.total, bet);
      if (!bonusNow) sfx.play(level === 3 ? "bigwin" : "win", level);
      if (level === 3) showBig(result.total);
      wallet.balance += result.total; if (free) fs.won += result.total;
      mark(result.hits);
      message(`WIN ${fmt(result.total)} CREDITS · ${result.hits.length} LINE${result.hits.length === 1 ? "" : "S"}${note}`, true);
    } else if (note) message(note.slice(3), true);
    else message(free ? "NO WIN ON THIS FREE SPIN" : "NO WIN THIS TIME — READY FOR ANOTHER?");
    busy = false; $("spin").disabled = false; update();
    if (fs.remaining > 0) { timer = setTimeout(spin, 1100); return; }
    if (free) { sfx.play("end"); message(`FREE SPINS COMPLETE · YOU WON ${fmt(fs.won)} CREDITS`, fs.won > 0); fs.won = 0; stopAuto(); return; }
    if (autoLeft > 0) { autoLeft--; update(); if (autoLeft > 0) timer = setTimeout(spin, 550); else stopAuto(); }
  }

  function init() {
    if (store.get(AGE_KEY) !== "yes") {
      $("app").innerHTML = `<div class="g-gate"><h1>${esc(G.title)}</h1><p>This game is for people aged 18 or over. Please confirm your age in the Synapse Slots lobby first.</p><a class="g-spin" href="../index.html" target="_top">Go to the lobby</a></div>`;
      return;
    }
    build(); renderReels(); update();
    $("spin").addEventListener("click", spin);
    $("sound").addEventListener("click", () => { sfx.toggle(); update(); });
    const lock = () => busy || fs.remaining > 0;
    $("betDown").addEventListener("click", () => { if (!lock()) { wallet.betIndex = Math.max(0, wallet.betIndex - 1); sfx.play("click"); update(); } });
    $("betUp").addEventListener("click", () => { if (!lock()) { wallet.betIndex = Math.min(BETS.length - 1, wallet.betIndex + 1); sfx.play("click"); update(); } });
    $("maxBet").addEventListener("click", () => { if (!lock()) { wallet.betIndex = BETS.length - 1; update(); } });
    $("auto").addEventListener("click", () => { if (autoLeft) stopAuto(); else { autoLeft = 10; update(); spin(); } });
    $("reset").addEventListener("click", () => {
      if (busy) return;
      stopAuto(); fs.remaining = 0; fs.won = 0; wallet.balance = 1000; update(); message("DEMO CREDITS RESET TO 1,000");
    });
    document.addEventListener("keydown", e => {
      if (e.code === "Space" && (e.target === document.body)) { e.preventDefault(); spin(); }
    });
    /* The lobby asks the game to stop automatic play when a play-time reminder appears. */
    window.addEventListener("message", e => {
      if (e.origin === location.origin && e.data && e.data.type === "synapse:pause") { stopAuto(); sfx.pause(); }
    });
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) sfx.pause(); });
  document.addEventListener("DOMContentLoaded", init);
})();
