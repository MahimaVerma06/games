/* LongHill Idea Forge — mix lasting needs with future shifts, then test the idea like a careful investor. */
(function () {
  const rnd = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const LABEL = { who: ["👥", "For"], need: ["❤️", "who need to"], shift: ["🌍", "in a world of"], moat: ["🏰", "protected by"], engine: ["⚙️", "earning through"] };

  LH.forge = function (el, back) {
    const P = LH.data.forge, keys = Object.keys(LABEL);
    let pick = {}, lock = {}, checks = P.test.map(() => false), name = "", text = "";
    const spin = () => keys.forEach(k => { if (!lock[k]) pick[k] = rnd(P[k]); });
    const sentence = () => `For ${pick.who} who need to ${pick.need}, in a world of ${pick.shift}. Protected by ${pick.moat}, earning through ${pick.engine}.`;
    const grade = n => n >= 6 ? ["🏔️ Avalanche candidate", "Strong on paper. Now show it to five real people this week and watch what they do, not what they say."]
      : n >= 4 ? ["❄️ Snowball", "Worth rolling further. Fix the unticked boxes, or swap one ingredient and test again."]
      : ["💧 Slush", "It would melt fast. Lock the parts you like and spin the rest."];

    function draw() {
      const score = checks.filter(Boolean).length, g = grade(score), ideas = LH.save.ideas;
      el.innerHTML = `<section class="card pop">
        <h2>💡 Idea Forge</h2>
        <p class="story">Big companies start where a need that will not go away meets a change that is coming anyway. Spin the ingredients, lock the ones you like, then write your idea.</p>
        <div class="slots">${keys.map(k => `<button class="slot ${lock[k] ? "locked" : ""}" data-lock="${k}">
          <span>${LABEL[k][0]}</span><span class="sv"><small>${LABEL[k][1]}</small>${esc(pick[k])}</span><span>${lock[k] ? "🔒" : "🔓"}</span></button>`).join("")}</div>
        <button class="primary" id="spin">🎲 Spin</button>
        <label>Name your idea<input id="iname" maxlength="40" placeholder="e.g. GrandPal" value="${esc(name)}"></label>
        <label>Explain it in one or two sentences a ten-year-old would understand
          <textarea id="itext" rows="3" maxlength="300" placeholder="What does it do, and why would people come back?">${esc(text)}</textarea></label>
        <h3>🔍 The seven-question test</h3>
        <div class="tests">${P.test.map((t, i) => `<label class="tick"><input type="checkbox" data-t="${i}" ${checks[i] ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>
        <div class="rule"><small>Score ${score} of 7</small><b>${g[0]}</b><p>${g[1]}</p></div>
        <button class="primary" id="isave">📓 Save to my notebook</button>
        <p class="note">This is a thinking tool. No test can promise a winner. It helps you throw out weak ideas quickly and spend your time on strong ones.</p>
        ${ideas.length ? `<h3>📓 My ideas</h3>${ideas.map((d, i) => `<div class="idea"><b>${esc(d.name)}</b> <small>${d.score}/7</small><p>${esc(d.text)}</p><p class="mix">${esc(d.mix)}</p>
          <button class="mini" data-copy="${i}">Copy</button><button class="mini" data-del="${i}">Delete</button></div>`).join("")}` : ""}
        <button class="ghost" id="iback">← Back</button></section>`;

      el.querySelector("#spin").onclick = () => { spin(); draw(); };
      el.querySelectorAll("[data-lock]").forEach(b => b.onclick = () => { lock[b.dataset.lock] = !lock[b.dataset.lock]; draw(); });
      el.querySelector("#iname").oninput = e => name = e.target.value;
      el.querySelector("#itext").oninput = e => text = e.target.value;
      el.querySelectorAll("[data-t]").forEach(c => c.onchange = () => { checks[+c.dataset.t] = c.checked; draw(); });
      el.querySelector("#isave").onclick = () => {
        if (!text.trim()) { el.querySelector("#itext").focus(); return; }
        LH.save.ideas.unshift({ name: name.trim() || "Untitled idea", text: text.trim(), mix: sentence(), score });
        LH.persist(); name = ""; text = ""; checks = checks.map(() => false); draw();
      };
      el.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { LH.save.ideas.splice(+b.dataset.del, 1); LH.persist(); draw(); });
      el.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => {
        const d = LH.save.ideas[+b.dataset.copy];
        try { navigator.clipboard.writeText(`${d.name} (${d.score}/7)\n${d.text}\n${d.mix}`); b.textContent = "Copied"; } catch (e) { b.textContent = "Copy not available"; }
      });
      el.querySelector("#iback").onclick = back;
    }
    spin(); draw();
  };
})();
