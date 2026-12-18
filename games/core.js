/* Synapse Originals: game logic with no page code, so it can be tested on its own.
   A game page supplies a config (see games/*.html); this builds the reels and scores them. */
(function (root) {
  const PAYS_5 = [[20,80,400],[10,40,150],[8,25,100],[5,15,60],[4,10,40],[3,8,25],[2,5,15]];
  const WEIGHTS_5 = [2,4,6,8,10,12,14];
  const PAYS_3 = [[80],[30],[16],[8],[5],[3]];
  const WEIGHTS_3 = [2,5,6,7,8,9];
  const LINES_5 = [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2]];
  const LINES_3 = [[1,1,1],[0,0,0],[2,2,2],[0,1,2],[2,1,0]];

  function create(cfg) {
    const cols = cfg.cols === 3 ? 3 : 5;
    const rows = 3;
    const scale = cfg.payScale || 1;
    const pays = (cols === 3 ? PAYS_3 : PAYS_5).map(row => row.map(v => Math.max(1, Math.round(v * scale))));
    const lines = cols === 3 ? LINES_3 : LINES_5;
    const weights = (cfg.weights || (cols === 3 ? WEIGHTS_3 : WEIGHTS_5)).slice();
    const hasScatter = cols === 5 && cfg.freeSpins !== false;
    const symbols = cfg.symbols.slice(0, pays.length).map((s, i) => ({ glyph: s.g, name: s.n, pays: pays[i] }));
    const SCATTER = symbols.length;
    if (hasScatter) symbols.push({ glyph: cfg.scatter.g, name: cfg.scatter.n, pays: null });
    const bag = [];
    symbols.forEach((_, i) => {
      const w = i === SCATTER ? (cfg.scatterWeight || 3) : weights[i];
      for (let k = 0; k < w; k++) bag.push(i);
    });
    const pick = rng => bag[Math.floor(rng() * bag.length)];
    const freeMult = cfg.freeMultiplier || 2;
    const awardFor = n => (n >= 5 ? 20 : n === 4 ? 12 : 8);

    function randomGrid(rng) {
      return Array.from({ length: cols }, () => Array.from({ length: rows }, () => pick(rng)));
    }
    /* Expanding wild: a wild on the middle reels fills that whole reel. */
    function expand(grid) {
      if (!cfg.expandingWild) return { grid, expanded: [] };
      const expanded = [];
      const next = grid.map((reel, c) => {
        if (c > 0 && c < cols - 1 && reel.includes(0)) { expanded.push(c); return reel.map(() => 0); }
        return reel;
      });
      return { grid: next, expanded };
    }
    /* Returns the win for one spin as a number of credits for the given total bet. */
    function evaluate(grid, bet, free) {
      const lineBet = bet / lines.length;
      const hits = [];
      let total = 0;
      lines.forEach(line => {
        const values = line.map((row, c) => grid[c][row]);
        let base = values.find(v => v !== 0);
        if (base === undefined) base = 0;
        if (base === SCATTER) return;
        let count = 0;
        while (count < cols && (values[count] === base || values[count] === 0)) count++;
        if (count < 3) return;
        let win = symbols[base].pays[count - 3] * lineBet;
        if (cfg.wildDoubles && values.slice(0, count).includes(0)) win *= 2;
        total += win;
        hits.push({ line, count });
      });
      if (free) total *= freeMult;
      const scatters = hasScatter ? grid.flat().filter(v => v === SCATTER).length : 0;
      return { total: Math.round(total), hits, scatters };
    }
    return { cols, rows, lines, symbols, SCATTER, hasScatter, freeMult, awardFor, retrigger: 5, pick, randomGrid, expand, evaluate };
  }

  const api = { create };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.SynapseCore = api;
})(typeof window !== "undefined" ? window : globalThis);
