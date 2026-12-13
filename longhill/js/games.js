/* LongHill mini-games. Each game: LH.games.name(element, done) and calls done(stars 0-3). */
(function () {
  const fmt = n => LH.fmt(n);
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const stars = n => "★".repeat(n) + "☆".repeat(3 - n);
  const end = (el, n, title, text, done) => {
    el.innerHTML = `<div class="verdict">${title}</div><div class="bigstars">${stars(n)}</div>${text}
      <button class="primary" id="gdone">Continue →</button>`;
    el.querySelector("#gdone").onclick = () => done(n);
  };

  LH.gameList = [
    { id: "roll", icon: "❄️", name: "Snowball Roll", about: "Feel how compounding works in ten turns" },
    { id: "market", icon: "🎭", name: "Mr. Moody's Market", about: "Buy from panic, ignore the noise" },
    { id: "moat", icon: "🏰", name: "Moat or Not", about: "Spot the business copycats cannot beat" },
    { id: "storm", icon: "⛈️", name: "Storm Year", about: "Why borrowing to bet is a trap" }
  ];
  LH.games = {};

  /* 1. SNOWBALL ROLL — compounding */
  LH.games.roll = function (el, done) {
    const YEARS = 10, RATE = 0.25;
    const treats = shuffle(["🍭 a giant lollipop", "🎮 a new game", "👟 cool sneakers", "🍕 a pizza party", "🎧 headphones", "🛹 a skateboard", "🎢 a theme park trip", "🧸 a huge teddy", "🎁 a mystery box", "🍦 ice cream for everyone"]);
    let year = 0, money = 10, untouched = 10, scoops = 0;
    el.innerHTML = `<h2>❄️ Snowball Roll</h2>
      <p class="story">Your snowball rolls down a ten-year hill and grows by a quarter every year. Each year a treat tempts you to take a scoop out.</p>
      <svg viewBox="0 0 300 180" class="hill" aria-hidden="true">
        <polygon points="0,30 300,172 300,180 0,180" fill="#fff"/>
        <g id="ball"><circle r="10" fill="#fff" stroke="#9fd0ff" stroke-width="1.2"/></g>
      </svg>
      <div class="row"><span>Year <b id="ry">0</b> of ${YEARS}</span><span>Snowball: <b id="rm">🪙10</b></span></div>
      <p id="rmsg" class="note"></p>
      <div class="choices"><button class="choice" id="keep">❄️ Keep rolling</button><button class="choice" id="scoop"></button></div>`;
    const ball = el.querySelector("#ball");
    function draw() {
      const p = year / YEARS, s = Math.min(4.2, 0.6 + Math.sqrt(money) / 2.6), x = 22 + p * 240, y = 30 + x * 0.473 - s * 10;
      ball.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      el.querySelector("#ry").textContent = year;
      el.querySelector("#rm").textContent = "🪙" + fmt(money);
      el.querySelector("#scoop").textContent = `Take a scoop for ${treats[year % treats.length]} (−🪙${fmt(money * 0.3)})`;
    }
    function turn(scoop) {
      if (scoop) { money *= 0.7; scoops++; }
      money *= 1 + RATE; untouched *= 1 + RATE; year++;
      el.querySelector("#rmsg").textContent = scoop ? "Yum! But the ball is smaller, and so is everything it will ever grow into." : "Whoosh. Bigger ball, more snow sticks to it.";
      draw();
      if (year >= YEARS) setTimeout(finish, 900);
    }
    function finish() {
      const n = scoops === 0 ? 3 : scoops <= 2 ? 2 : 1;
      end(el, n, "End of the hill", `<p class="story">Your snowball: <b>🪙${fmt(money)}</b><br>If never scooped: <b>🪙${fmt(untouched)}</b></p>
        <p class="note">You started with 10. The last year alone added more than the first five put together. That is compounding: growth on top of growth.
        ${scoops ? `Your ${scoops} scoop${scoops > 1 ? "s" : ""} cost 🪙${fmt(untouched - money)} in the end, far more than the treats' price tags.` : "You never scooped, so every flake kept working for you."}
        Treats are fine. Just know their real price.</p>`, done);
    }
    el.querySelector("#keep").onclick = () => year < YEARS && turn(false);
    el.querySelector("#scoop").onclick = () => year < YEARS && turn(true);
    draw();
  };

  /* 2. MR. MOODY'S MARKET — price vs value, margin of safety */
  LH.games.market = function (el, done) {
    const moods = shuffle([0.5, 0.6, 0.75, 0.9, 1, 1.05, 1.2, 1.35, 1.55, 1.75]);
    const face = m => m < 0.65 ? ["😱", "SELL EVERYTHING! It's all over!"] : m < 0.85 ? ["😟", "I've got a bad feeling about this..."] : m < 1.12 ? ["😐", "Meh. Normal day."] : m < 1.45 ? ["😄", "Things are looking great!"] : ["🤑", "TO THE MOON! Buy now or cry later!"];
    let day = 0, cash = 1000, sh = 0, V = 100, msg = "Each day Mr. Moody shouts a price for a share of Sunny Lemonade Co. You can buy, sell or ignore him.";
    function draw() {
      if (day >= moods.length) return finish();
      const m = moods[day], P = V * m, f = face(m);
      el.innerHTML = `<h2>🎭 Mr. Moody's Market</h2>
        <div class="row"><span>Day <b>${day + 1}</b> of ${moods.length}</span><span>Cash 🪙<b>${fmt(cash)}</b> · Shares <b>${sh.toFixed(1)}</b></span></div>
        <div class="moody"><div class="face">${f[0]}</div><div class="bubble">“${f[1]}”<br>His price today: <b>🪙${P.toFixed(0)}</b></div></div>
        <p class="homework">📒 Your homework says one share is really worth about <b>🪙${V.toFixed(0)}</b></p>
        <p class="note">${msg}</p>
        <div class="choices three">
          <button class="choice" id="buy" ${cash < 1 ? "disabled" : ""}>Buy</button>
          <button class="choice" id="wait">Ignore him</button>
          <button class="choice" id="sell" ${sh <= 0 ? "disabled" : ""}>Sell</button></div>`;
      const pct = Math.round(Math.abs(1 - m) * 100);
      const go = act => {
        if (act === "buy") { sh += cash / P; cash = 0; msg = m < 0.8 ? `Lovely. You bought at ${pct}% below its worth. That gap is your safety cushion.` : m > 1.1 ? `Ouch. You paid ${pct}% more than it is worth because he was excited.` : "You paid about what it is worth. No cushion if you are wrong."; }
        if (act === "sell") { cash += sh * P; sh = 0; msg = m > 1.3 ? `Smart. He paid you ${pct}% more than it is worth.` : m < 0.9 ? `Oh no. You sold for ${pct}% less than it is worth because he was scared.` : "You sold at about fair value."; }
        if (act === "wait") msg = m < 0.7 ? "You ignored a real bargain. Fear is when things go on sale." : m > 1.4 ? (sh > 0 ? "He was offering a silly-high price for your shares." : "Good. Nothing to buy at silly prices.") : "Good. No bargain, no action. Doing nothing is a move.";
        V *= 1.03; day++; draw();
      };
      el.querySelector("#buy").onclick = () => go("buy");
      el.querySelector("#sell").onclick = () => go("sell");
      el.querySelector("#wait").onclick = () => go("wait");
    }
    function finish() {
      const w = cash + sh * V, n = w >= 1800 ? 3 : w >= 1250 ? 2 : 1;
      end(el, n, "Market closed", `<p class="story">You started with 🪙1,000 and finished with <b>🪙${fmt(w)}</b> (shares counted at their real worth).</p>
        <p class="note">The business quietly grew 3% a day the whole time. Mr. Moody's mood had nothing to do with it. He is there to serve you, not to guide you: buy when he panics, sell if he goes wild, and otherwise ignore him.</p>`, done);
    }
    draw();
  };

  /* 3. MOAT OR NOT — competitive advantage */
  LH.games.moat = function (el, done) {
    const pairs = shuffle([
      { a: "🌉 The only bridge across the river", b: "👕 One of twelve identical T-shirt stalls", win: "a", why: "A one-of-a-kind asset. Everyone who crosses must pay the toll." },
      { a: "🥤 The cheapest cola this week", b: "🥤 The cola people ask for by name", win: "b", why: "A loved brand. Customers ask for it and pay a bit more without thinking." },
      { a: "💬 The app all your friends already use", b: "💬 A new chat app with prettier colours", win: "a", why: "A network. Every new user makes it more useful, so it is very hard to leave." },
      { a: "🏢 The insurer with the fanciest tower", b: "📞 The insurer with the lowest costs", win: "b", why: "Lowest cost. It can charge less than anyone and still make money." },
      { a: "✈️ An airline with shiny new planes", b: "🍫 A candy shop loved for 50 years", win: "b", why: "Planes cost fortunes and rivals fly the same routes. The candy shop needs little money and owns a habit." },
      { a: "🧾 Software a company's whole payroll runs on", b: "🖊️ A pen brand offices buy in bulk", win: "a", why: "Hassle to leave. Switching would be painful and risky, so customers stay for decades." }
    ]).slice(0, 5);
    let i = 0, right = 0;
    function draw(feedback) {
      if (i >= pairs.length && !feedback) return finish();
      const p = pairs[Math.min(i, pairs.length - 1)];
      el.innerHTML = `<h2>🏰 Moat or Not</h2>
        <div class="castle" style="--w:${6 + right * 7}px">🏰</div>
        <div class="row"><span>Round <b>${Math.min(i + 1, pairs.length)}</b> of ${pairs.length}</span><span>Moat width: <b>${right}</b></span></div>
        ${feedback ? `<div class="verdict">${feedback.ok ? "✅ Right!" : "❌ Not quite"}</div><p class="note">${feedback.why}</p><button class="primary" id="nx">Next →</button>`
          : `<p class="story">Which business is harder for a copycat to beat?</p>
             <div class="choices"><button class="choice" id="pa">${p.a}</button><button class="choice" id="pb">${p.b}</button></div>`}`;
      if (feedback) el.querySelector("#nx").onclick = () => draw();
      else ["a", "b"].forEach(k => el.querySelector("#p" + k).onclick = () => { const ok = k === p.win; if (ok) right++; i++; draw({ ok, why: p.why }); });
    }
    function finish() {
      const n = right >= 5 ? 3 : right >= 3 ? 2 : 1;
      end(el, n, `You dug ${right} of 5 moats`, `<p class="note">Five kinds of moat to remember: a <b>brand</b> people love, the <b>lowest cost</b>, a <b>network</b> that grows with users, being a <b>hassle to leave</b>, and a <b>one-of-a-kind</b> asset. Shiny and new is not a moat.</p>`, done);
    }
    draw();
  };

  /* 4. STORM YEAR — leverage and survival */
  LH.games.storm = function (el, done) {
    const YEARS = 8, crashAt = 2 + Math.floor(Math.random() * 6);
    const rets = Array.from({ length: YEARS }, (_, i) => i === crashAt ? -0.35 : 0.07 + Math.random() * 0.13);
    let y = 0, w = 100, plain = 100, hist = [100], msg = "Choose how much to borrow each year. Borrowing multiplies your result, in both directions. Interest costs 5% a year.";
    function draw() {
      const max = Math.max(...hist, 100);
      el.innerHTML = `<h2>⛈️ Storm Year</h2>
        <div class="row"><span>Year <b>${Math.min(y + 1, YEARS)}</b> of ${YEARS}</span><span>Wealth 🪙<b>${fmt(w)}</b></span></div>
        <div class="bars">${hist.map((h, i) => `<i style="height:${Math.max(2, h / max * 100)}%" class="${i && hist[i] < hist[i - 1] ? "down" : ""}"></i>`).join("")}</div>
        <p class="homework">☀️ Forecast from the experts: sunny, as always.</p>
        <p class="note">${msg}</p>
        <div class="choices three">
          <button class="choice" data-l="1">No borrowing</button>
          <button class="choice" data-l="2">Borrow some (2×)</button>
          <button class="choice" data-l="4">Borrow a lot (4×)</button></div>`;
      el.querySelectorAll("[data-l]").forEach(b => b.onclick = () => {
        const L = +b.dataset.l, r = rets[y];
        w = Math.max(0, w * (1 + L * r - (L - 1) * 0.05)); plain *= 1 + r; hist.push(w); y++;
        msg = r < 0 ? `⛈️ STORM! The market fell 35%. With ${L}× your wealth ${w <= 0 ? "was wiped out" : "fell " + Math.round((1 - w / hist[hist.length - 2]) * 100) + "%"}.`
          : `Market up ${Math.round(r * 100)}%. With ${L}× you ${L > 1 ? "made more than that" : "made exactly that"}.`;
        if (w <= 0 || y >= YEARS) finish(r < 0 && w <= 0); else draw();
      });
    }
    function finish(wiped) {
      const n = w <= 0 ? 0 : w >= plain * 0.99 ? 3 : w >= 100 ? 2 : 1;
      end(el, n, w <= 0 ? "💥 Wiped out" : "You survived", `<p class="story">You finished with <b>🪙${fmt(w)}</b>. Someone who never borrowed finished year ${y} with <b>🪙${fmt(plain)}</b>.</p>
        <p class="note">${w <= 0 ? "At 4× borrowing, one 35% storm takes more than everything you have. Seven good years times one zero is zero."
          : "Nobody rings a bell before the storm. The forecast said sunny every single year."}
        To finish first, you must first finish. Staying in the game beats winning any one year.</p>`, done);
    }
    draw();
  };
})();
