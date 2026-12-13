/* LongHill engine: screens, state, saving. Content is in data.js. */
(function () {
  const D = LH.data, app = document.getElementById("app"), hud = document.getElementById("hud");
  const clamp = v => Math.max(0, Math.min(10, v));
  const KEY = "longhill-save-v1";
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode: play without saving */ } }

  LH.fmt = n => {
    n = Math.max(0, n);
    for (const [v, s] of [[1e12, "T"], [1e9, "B"], [1e6, "M"], [1e3, "K"]]) if (n >= v) return (n / v).toFixed(n / v >= 100 ? 0 : 1).replace(/\.0$/, "") + s;
    return String(Math.round(n));
  };
  const fmt = LH.fmt;
  const save = Object.assign({ mode: "explorer", done: {}, best: {}, rules: [], ideas: [], all: false }, load() || {});
  LH.save = save; LH.persist = persist;
  let run = null, cur = null;

  const show = html => { app.innerHTML = html; window.scrollTo(0, 0); };
  const speak = t => { try { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(t)); } catch (e) { /* no voice on this device */ } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fixedCards = S => S.steps.filter(s => s[0] === "card" && s[1]).map(s => s[1]);
  const stageRules = S => [...S.pool, ...fixedCards(S)].map(k => D.cards[k].rule);
  const playedRules = S => [...run.deck, ...fixedCards(S)].map(k => D.cards[k].rule);

  /* ---------- HOME ---------- */
  function home() {
    run = null; hud.hidden = true;
    const stages = D.stages.map((S, k) => {
      const open = k === 0 || save.all || save.done[k - 1], st = save.done[k] || 0;
      return `<button class="stage" data-stage="${k}" ${open ? "" : "disabled"}>
        <span class="num">${open ? S.icon : "🔒"}</span>
        <span class="info"><b>Stage ${k + 1} · ${S.name}</b><small>${S.level}: ${S.blurb}</small>
        <span class="stars">${"★".repeat(st)}${"☆".repeat(3 - st)}${save.best[k] ? ` · best 🪙${fmt(save.best[k])}` : ""}</span></span></button>`;
    }).join("");
    show(`<section class="home">
      <div class="logo"><div class="roller"></div></div>
      <h1>LongHill</h1>
      <p class="tag">Small snowball. Very long hill.</p>
      <div class="mode" role="group" aria-label="Who is playing">
        <button data-mode="explorer" class="${save.mode === "explorer" ? "on" : ""}">🧒 Explorer<small>simple words, talk-about-it</small></button>
        <button data-mode="builder" class="${save.mode === "builder" ? "on" : ""}">🧑‍💼 Builder<small>deeper why, plus books</small></button>
      </div>
      ${stages}
      <div class="grid">
        <button data-go="arcade">🎮<b>Mini-games</b></button>
        <button data-go="forge">💡<b>Idea Forge</b></button>
        <button data-go="rules">📒<b>Pocket Rules</b><small>${save.rules.length} of ${Object.keys(D.rules).length}</small></button>
        <button data-go="help">❓<b>How to play</b></button>
      </div>
      <p class="fine">An independent learning game inspired by widely known lessons from Warren Buffett's life and from classic business books. Not affiliated with or endorsed by him, Berkshire Hathaway or any author. For learning, not financial advice.</p>
    </section>`);
  }

  /* ---------- STAGE RUNNER ---------- */
  function startStage(k) {
    const S = D.stages[k];
    const n = S.steps.filter(s => s[0] === "card" && !s[1]).length;
    run = { k, i: 0, ci: 0, deck: shuffle(S.pool).slice(0, n), money: S.start, know: 3, trust: 5, calm: 3, age: S.age, wise: 0, cards: 0 };
    hud.hidden = false; step();
  }
  function step() {
    const S = D.stages[run.k], st = S.steps[run.i];
    drawHud();
    if (!st) return finish();
    if (st[0] === "story") story(S);
    else if (st[0] === "card") card(D.cards[st[1] || run.deck[run.ci++]]);
    else if (st[0] === "game") game(st[1], stars => { run.know = clamp(run.know + stars); next(); });
    else quiz(S);
  }
  function next() { run.i++; step(); }

  function drawHud() {
    const S = D.stages[run.k], size = 12 + Math.log10(run.money + 1) * 3.2;
    hud.innerHTML = `<button class="x" data-go="home" aria-label="Leave stage">✕</button>
      <span class="ball" style="width:${size}px;height:${size}px"></span>
      <span title="Money">🪙 <b>${fmt(run.money)}</b></span><span title="Knowledge">🧠 ${run.know}</span>
      <span title="Trust">🤝 ${run.trust}</span><span title="Calm">🧘 ${run.calm}</span><span title="Age">🎂 ${run.age}</span>
      <i class="bar"><i style="width:${run.i / S.steps.length * 100}%"></i></i>`;
  }

  function story(S) {
    show(`<section class="card story-scene">
      <div class="hillscene"><div class="roller big"></div></div>
      <h2>Stage ${run.k + 1} · ${S.name}</h2>
      ${S.story.map((l, i) => `<p class="line" style="animation-delay:${i * 0.9}s">${l}</p>`).join("")}
      <button class="primary" data-next>Start →</button></section>`);
  }

  function card(c) {
    cur = c;
    show(`<section class="card pop">
      <div class="scene">${c.e}</div><h2>${c.t}</h2><p class="story">${c.s}</p>
      <button class="mini" data-say>🔊 Read to me</button>
      <div class="choices"><button class="choice" data-pick="a">${c.a.l}</button><button class="choice" data-pick="b">${c.b.l}</button></div>
    </section>`);
  }

  function ruleHtml(id, isNew) {
    const R = D.rules[id], B = D.books[id];
    return `<div class="rule"><small>${isNew ? "✨ New pocket rule" : "Pocket rule"}</small><b>“${R.hook}”</b><p>${R.kid}</p>
      ${save.mode === "builder" ? `<p class="pro">🔧 ${R.pro}</p>${B ? `<p class="pro">📚 <i>${B[0]}</i> by ${B[1]}: ${B[2]}</p>` : ""}` : `<p class="pro">💬 Talk about it: ${D.talk[id]}</p>`}</div>`;
  }

  function choose(key) {
    const c = cur, o = c[key], S = D.stages[run.k], wise = key === c.best, chips = [];
    if (o.add) { run.money = Math.max(0, run.money + o.add); chips.push(`🪙 ${o.add > 0 ? "+" : "−"}${fmt(Math.abs(o.add))}`); }
    if (o.mul) { run.money *= o.mul; chips.push(`🪙 ×${o.mul}`); }
    [["know", "🧠"], ["trust", "🤝"], ["calm", "🧘"]].forEach(([s, e]) => { if (o[s]) { run[s] = clamp(run[s] + o[s]); chips.push(`${e} ${o[s] > 0 ? "+" : "−"}${Math.abs(o[s])}`); } });
    if (wise) run.wise++; run.cards++;
    const m1 = run.money, rate = 0.03 + run.know * 0.008 + run.trust * 0.004;
    run.money *= Math.pow(1 + rate, S.years); run.age += S.years;
    const isNew = !save.rules.includes(c.rule);
    if (isNew) { save.rules.push(c.rule); persist(); }
    drawHud();
    show(`<section class="card pop ${wise ? "good" : "bad"}">
      <div class="verdict">${wise ? "✅ Wise move" : "🤔 A costly lesson"}</div>
      <p class="story">${o.r}</p>
      <div class="chips">${chips.map(x => `<span>${x}</span>`).join("")}</div>
      <p class="note">⏳ ${S.years} year${S.years > 1 ? "s pass" : " passes"}. Your snowball rolls from 🪙${fmt(m1)} to 🪙${fmt(run.money)} (growing ${(rate * 100).toFixed(1)}% a year, faster with more 🧠 and 🤝).</p>
      ${ruleHtml(c.rule, isNew)}
      <div class="real"><b>📖 In real life</b><p>${c.real}</p></div>
      <button class="primary" data-next>Keep rolling →</button></section>`);
  }

  function game(id, done) {
    show(`<section class="card pop" id="game"></section>`);
    LH.games[id](document.getElementById("game"), done);
  }

  /* ---------- TEACH-IT-BACK QUIZ ---------- */
  function quiz(S) {
    const pool = shuffle(playedRules(S)).slice(0, 3), all = Object.keys(D.rules);
    let q = 0, right = 0;
    (function ask(fb) {
      if (q >= pool.length && !fb) { run.know = clamp(run.know + right); return next(); }
      const id = pool[Math.min(q, pool.length - 1)];
      if (fb) {
        show(`<section class="card pop"><div class="verdict">${fb.ok ? "✅ You remembered!" : "❌ Not that one"}</div>${ruleHtml(fb.id)}<button class="primary" id="qn">Next →</button></section>`);
        document.getElementById("qn").onclick = () => ask();
        return;
      }
      const opts = [id, ...all.filter(r => r !== id).sort(() => Math.random() - 0.5).slice(0, 2)].sort(() => Math.random() - 0.5);
      show(`<section class="card pop"><div class="scene">🎓</div><h2>Teach it back · ${q + 1} of ${pool.length}</h2>
        <p class="story">Which pocket rule says this?</p><p class="quote">${D.rules[id].kid}</p>
        <div class="choices">${opts.map(o => `<button class="choice" data-q="${o}">“${D.rules[o].hook}”</button>`).join("")}</div></section>`);
      app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => { const ok = b.dataset.q === id; if (ok) right++; q++; ask({ ok, id }); });
    })();
  }

  /* ---------- STAGE END ---------- */
  function finish() {
    const k = run.k, S = D.stages[k], stars = run.wise >= run.cards - 1 ? 3 : run.wise >= run.cards - 3 ? 2 : 1;
    save.done[k] = Math.max(save.done[k] || 0, stars);
    save.best[k] = Math.max(save.best[k] || 0, Math.round(run.money));
    persist(); confetti();
    const billion = run.money >= 1e9, last = k === D.stages.length - 1;
    show(`<section class="card pop good">
      <div class="scene">${S.icon}</div><h2>Stage ${k + 1} complete!</h2>
      <div class="bigstars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
      <p class="story">At age ${run.age} your snowball is <b>🪙${fmt(run.money)}</b>. You started this stage with 🪙${fmt(S.start)}.</p>
      <div class="chips"><span>Wise moves ${run.wise}/${run.cards}</span><span>🧠 ${run.know}</span><span>🤝 ${run.trust}</span><span>🧘 ${run.calm}</span></div>
      ${billion ? `<div class="rule"><small>🏆 Badge earned</small><b>The Billion Club</b><p>You got there with patience, honesty and calm. No shortcuts needed.</p></div>` : ""}
      <p class="note">${stars === 3 ? "Superb judgement." : "Play again to try the other choices. The costly lessons teach as much as the wise moves."}
        ${last ? " Now use what you learned: build an idea of your own." : ""}</p>
      ${last ? `<button class="primary" data-go="forge">💡 Open the Idea Forge</button>` : `<button class="primary" data-stage="${k + 1}">Next stage: ${D.stages[k + 1].name} →</button>`}
      <button class="ghost" data-go="home">Home</button></section>`);
    run = null; hud.hidden = true;
  }

  function confetti() {
    const box = document.createElement("div"); box.className = "confetti";
    for (let i = 0; i < 40; i++) { const s = document.createElement("i"); s.textContent = ["❄️", "🪙", "⭐"][i % 3]; s.style.left = Math.random() * 100 + "%"; s.style.animationDelay = Math.random() * 0.8 + "s"; box.appendChild(s); }
    document.body.appendChild(box); setTimeout(() => box.remove(), 3500);
  }

  /* ---------- OTHER SCREENS ---------- */
  const pages = {
    home,
    forge: () => LH.forge(app, home),
    arcade() {
      show(`<section class="card pop"><h2>🎮 Mini-games</h2><p class="story">Quick games you can replay any time. Each one makes a single idea stick.</p>
        ${LH.gameList.map(g => `<button class="stage" data-game="${g.id}"><span class="num">${g.icon}</span><span class="info"><b>${g.name}</b><small>${g.about}</small></span></button>`).join("")}
        <button class="ghost" data-go="home">← Back</button></section>`);
    },
    rules() {
      show(`<section class="card pop"><h2>📒 Pocket Rules</h2><p class="story">Short lines to carry in your head. Play the stages to unlock them all.</p>
        ${D.stages.map((S, k) => `<h3>${S.icon} Stage ${k + 1} · ${S.name}</h3>` + stageRules(S).map(id => save.rules.includes(id) ? ruleHtml(id) : `<div class="rule lockedrule"><b>🔒 ? ? ?</b></div>`).join("")).join("")}
        <button class="ghost" data-go="home">← Back</button></section>`);
    },
    help() {
      show(`<section class="card pop"><h2>❓ How to play</h2>
        <p class="story"><b>1.</b> You live one life in three stages: a kid earning first coins, a young owner picking businesses, and a leader facing storms.</p>
        <p class="story"><b>2.</b> Each stage deals 8 cards from a bigger deck, so every run is different. Each card is a real-life choice. Pick one. See what happens to your 🪙 money, 🧠 knowledge, 🤝 trust and 🧘 calm.</p>
        <p class="story"><b>3.</b> After every choice, time passes and your snowball grows. More knowledge and trust make it grow faster.</p>
        <p class="story"><b>4.</b> Every card unlocks a Pocket Rule and the true story behind it. Mini-games let you feel the idea.</p>
        <p class="story"><b>5.</b> When you are ready, use the Idea Forge to invent and test a business idea of your own.</p>
        <p class="story">Playing with children? Choose <b>Explorer</b> and tap “Read to me”. Playing as a student or founder? Choose <b>Builder</b> for the deeper notes.</p>
        <button class="mini" id="unlock">${save.all ? "Lock stages again" : "Unlock all stages"}</button>
        <button class="mini" id="reset">Erase my progress</button>
        <button class="ghost" data-go="home">← Back</button></section>`);
      document.getElementById("unlock").onclick = () => { save.all = !save.all; persist(); pages.help(); };
      document.getElementById("reset").onclick = e => {
        if (e.target.dataset.sure) { try { localStorage.removeItem(KEY); } catch (err) { /* nothing stored */ } location.reload(); }
        else { e.target.dataset.sure = 1; e.target.textContent = "Tap again to erase everything"; }
      };
    }
  };

  /* ---------- CLICK ROUTER ---------- */
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.go) pages[d.go]();
    else if (d.stage) startStage(+d.stage);
    else if (d.mode) { save.mode = d.mode; persist(); home(); }
    else if ("next" in d) next();
    else if (d.pick) choose(d.pick);
    else if ("say" in d && cur) speak(`${cur.t}. ${cur.s} Choice one: ${cur.a.l}. Choice two: ${cur.b.l}.`);
    else if (d.game) game(d.game, () => pages.arcade());
  });

  /* falling snow */
  const snow = document.getElementById("snow");
  for (let i = 0; i < 28; i++) { const f = document.createElement("i"); f.style.cssText = `left:${Math.random() * 100}%;animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 15}s;opacity:${0.3 + Math.random() * 0.5};transform:scale(${0.5 + Math.random()})`; snow.appendChild(f); }

  /* offline support (only when served over http/https) */
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

  home();
})();
