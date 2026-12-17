(function () {
  "use strict";

  const BEST_KEY = "dp6md002-lockedout-quiz-best-v1";
  const LENGTHS = [10, 20, "All"];
  const LETTERS = ["A", "B", "C", "D"];
  const $ = (id) => document.getElementById(id);
  const topicById = (id) => TOPICS.find((t) => t.id === id);

  QUESTIONS.forEach((q, i) => { q.id = i; });

  let selectedTopics = new Set(TOPICS.map((t) => t.id));
  let selectedLength = 20;
  let round = [];        // questions in this round, each with shuffled options
  let pos = 0;
  let answers = [];      // { q, chosenText, correct }
  let answered = false;

  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function show(screen) {
    ["startScreen", "quizScreen", "resultScreen"].forEach((s) => { $(s).hidden = s !== screen; });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Start screen ---------- */
  function renderStart() {
    const grid = $("topicGrid");
    grid.innerHTML = "";
    TOPICS.forEach((t) => {
      const count = QUESTIONS.filter((q) => q.topic === t.id).length;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "topic-btn";
      b.setAttribute("aria-pressed", selectedTopics.has(t.id));
      b.innerHTML = '<span class="bar" style="background:' + t.colour + '"></span>' +
        '<span class="t-name">' + esc(t.name) + "</span>" +
        '<span class="t-meta">' + count + " questions</span>" +
        '<span class="tick">' + (selectedTopics.has(t.id) ? "\u2713 Included" : "Not included") + "</span>";
      b.addEventListener("click", () => {
        if (selectedTopics.has(t.id)) selectedTopics.delete(t.id); else selectedTopics.add(t.id);
        renderStart();
      });
      grid.appendChild(b);
    });

    const row = $("lengthRow");
    row.innerHTML = "";
    LENGTHS.forEach((n) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "len-btn";
      b.textContent = n === "All" ? "All available" : n + " questions";
      b.setAttribute("aria-pressed", selectedLength === n);
      b.addEventListener("click", () => { selectedLength = n; renderStart(); });
      row.appendChild(b);
    });

    $("startBtn").disabled = selectedTopics.size === 0;
    let best = null;
    try { best = localStorage.getItem(BEST_KEY); } catch (e) { /* ignore */ }
    $("bestScore").textContent = best ? "Your best score so far: " + best + "%" : "";
  }

  function startRound(pool) {
    let qs = shuffle(pool);
    round = qs.map((q) => {
      const opts = q.options.map((text, i) => ({ text, correct: i === q.answer }));
      return { q, opts: shuffle(opts) };
    });
    pos = 0;
    answers = [];
    show("quizScreen");
    renderQuestion();
  }

  $("startBtn").addEventListener("click", () => {
    let pool = QUESTIONS.filter((q) => selectedTopics.has(q.topic));
    pool = shuffle(pool);
    if (selectedLength !== "All") pool = pool.slice(0, selectedLength);
    startRound(pool);
  });

  /* ---------- Question screen ---------- */
  function renderQuestion() {
    answered = false;
    const item = round[pos];
    const t = topicById(item.q.topic);
    const score = answers.filter((a) => a.correct).length;

    $("questionCard").style.setProperty("--accent", t.colour);
    $("qTag").textContent = t.name;
    $("qText").textContent = item.q.q;
    $("qCount").textContent = "Question " + (pos + 1) + " of " + round.length;
    $("qScore").textContent = "Score: " + score + " / " + answers.length;
    $("progressBar").style.width = (pos / round.length) * 100 + "%";
    $("feedback").hidden = true;
    $("nextBtn").hidden = true;

    const box = $("options");
    box.innerHTML = "";
    item.opts.forEach((o, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "option";
      b.innerHTML = '<span class="letter">' + LETTERS[i] + "</span><span>" + esc(o.text) + "</span>";
      b.addEventListener("click", () => choose(i));
      box.appendChild(b);
    });
    box.querySelector(".option").focus({ preventScroll: true });
  }

  function choose(i) {
    if (answered) return;
    answered = true;
    const item = round[pos];
    const chosen = item.opts[i];
    const buttons = $("options").querySelectorAll(".option");
    buttons.forEach((b, j) => {
      b.disabled = true;
      if (item.opts[j].correct) b.classList.add("correct");
      else if (j === i) b.classList.add("wrong");
      else b.classList.add("dim");
    });
    answers.push({ q: item.q, chosenText: chosen.text, correct: chosen.correct });

    const fb = $("feedback");
    fb.className = "feedback " + (chosen.correct ? "good" : "bad");
    fb.innerHTML = "<strong>" + (chosen.correct ? "Correct!" : "Not quite.") + "</strong>" + esc(item.q.why);
    fb.hidden = false;

    const score = answers.filter((a) => a.correct).length;
    $("qScore").textContent = "Score: " + score + " / " + answers.length;
    $("progressBar").style.width = ((pos + 1) / round.length) * 100 + "%";
    const next = $("nextBtn");
    next.textContent = pos === round.length - 1 ? "See my results \u2192" : "Next question \u2192";
    next.hidden = false;
    next.focus({ preventScroll: true });
  }

  $("nextBtn").addEventListener("click", () => {
    if (pos < round.length - 1) { pos++; renderQuestion(); } else { finish(); }
  });
  $("quitBtn").addEventListener("click", () => {
    if (answers.length === 0) { show("startScreen"); renderStart(); return; }
    if (window.confirm("End the quiz now and see results for the questions you've answered?")) finish();
  });

  document.addEventListener("keydown", (e) => {
    if ($("quizScreen").hidden) return;
    const k = e.key.toUpperCase();
    let idx = ["1", "2", "3", "4"].indexOf(k);
    if (idx === -1) idx = LETTERS.indexOf(k);
    if (idx !== -1 && !answered && idx < round[pos].opts.length) { e.preventDefault(); choose(idx); }
    else if (e.key === "Enter" && answered && document.activeElement !== $("nextBtn")) { e.preventDefault(); $("nextBtn").click(); }
  });

  /* ---------- Results ---------- */
  function finish() {
    const total = answers.length;
    const score = answers.filter((a) => a.correct).length;
    const pct = total ? Math.round((score / total) * 100) : 0;

    try {
      const best = parseInt(localStorage.getItem(BEST_KEY) || "0", 10);
      if (total >= 10 && pct > best) localStorage.setItem(BEST_KEY, pct);
    } catch (e) { /* ignore */ }

    $("scoreRing").style.setProperty("--pct", pct + "%");
    $("scorePct").textContent = pct + "%";
    $("resultTitle").textContent = pct >= 80 ? "Excellent work" : pct >= 60 ? "Good progress" : pct >= 40 ? "Getting there" : "Keep revising";
    $("resultText").textContent = "You scored " + score + " out of " + total + ". " +
      (pct >= 80 ? "Now practise turning this knowledge into planned, critical answers." :
       pct >= 60 ? "Focus on your weakest lens below, then try again." :
       "Use the flashcards for your weakest lens, then retry the questions you missed.");

    const bd = $("breakdown");
    bd.innerHTML = "";
    TOPICS.forEach((t) => {
      const list = answers.filter((a) => a.q.topic === t.id);
      if (!list.length) return;
      const ok = list.filter((a) => a.correct).length;
      const p = Math.round((ok / list.length) * 100);
      const d = document.createElement("div");
      d.className = "breakdown-item";
      d.innerHTML = '<div class="b-name">' + esc(t.name) + '</div><div class="b-score">' + ok + " / " + list.length +
        '</div><div class="b-bar"><span style="width:' + p + "%;background:" + t.colour + '"></span></div>';
      bd.appendChild(d);
    });

    const wrong = answers.filter((a) => !a.correct);
    $("retryWrongBtn").hidden = wrong.length === 0;

    const rv = $("review");
    rv.innerHTML = "";
    answers.forEach((a, i) => {
      const right = a.q.options[a.q.answer];
      const d = document.createElement("div");
      d.className = "review-item";
      d.style.setProperty("--accent", topicById(a.q.topic).colour);
      d.innerHTML = '<div class="r-q">' + (i + 1) + ". " + esc(a.q.q) + "</div>" +
        (a.correct
          ? '<div class="r-line"><span class="r-ok">\u2713 ' + esc(right) + "</span></div>"
          : '<div class="r-line"><span class="r-no">\u2717 Your answer: </span>' + esc(a.chosenText) + '</div><div class="r-line"><span class="r-ok">\u2713 Correct: </span>' + esc(right) + "</div>") +
        '<div class="r-why">' + esc(a.q.why) + "</div>";
      rv.appendChild(d);
    });

    show("resultScreen");
  }

  $("retryWrongBtn").addEventListener("click", () => {
    startRound(answers.filter((a) => !a.correct).map((a) => a.q));
  });
  $("restartBtn").addEventListener("click", () => { show("startScreen"); renderStart(); });

  renderStart();
})();
