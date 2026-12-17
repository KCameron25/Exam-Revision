(function () {
  "use strict";

  const DRAFT_KEY = "dp6md002-lockedout-plans-v1";
  const MODES = [
    { id: "plan", label: "Planning only (5 min)", note: "Five minutes to plan, the time you should spend planning in the exam." },
    { id: "exam", label: "Exam pace (1 min per mark)", note: "A minute per mark to plan and write a full answer, as in the 90-minute exam." },
    { id: "none", label: "No timer", note: "Take as long as you need." }
  ];
  const $ = (id) => document.getElementById(id);
  const fields = ["f1", "f2", "f3", "f4", "f5"];

  let mode = "plan";
  let current = null;
  let remaining = 0;
  let ticking = null;
  let paused = false;

  function loadDrafts() { try { return JSON.parse(localStorage.getItem(DRAFT_KEY)) || {}; } catch (e) { return {}; } }
  function saveDrafts(d) { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) { /* storage unavailable */ } }
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- Choose screen ---------- */
  function renderChoose() {
    const row = $("modeRow");
    row.innerHTML = "";
    MODES.forEach((m) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mode-btn";
      b.textContent = m.label;
      b.setAttribute("aria-pressed", m.id === mode);
      b.addEventListener("click", () => { mode = m.id; renderChoose(); });
      row.appendChild(b);
    });
    $("modeNote").textContent = MODES.find((m) => m.id === mode).note;

    const drafts = loadDrafts();
    const grid = $("qGrid");
    grid.innerHTML = "";
    PLAN_QUESTIONS.forEach((q) => {
      const d = drafts[q.id];
      const status = d && d.score != null ? "Last check: " + d.score + "% of key points" : d && d.f3 ? "Plan in progress" : "";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "q-tile";
      b.innerHTML = '<span class="bar" style="background:' + q.colour + '"></span>' +
        '<span class="t-head"><span class="t-part">' + esc(q.part) + '</span><span class="t-marks">' + q.marks + " marks · " + esc(q.command) + "</span></span>" +
        '<span class="t-lens" style="color:' + q.colour + '">' + esc(q.lens) + "</span>" +
        '<span class="t-q">' + esc(q.question) + "</span>" +
        (status ? '<span class="t-status">' + esc(status) + "</span>" : "");
      b.addEventListener("click", () => openQuestion(q));
      grid.appendChild(b);
    });
  }

  /* ---------- Plan screen ---------- */
  function openQuestion(q) {
    current = q;
    $("chooseScreen").hidden = true;
    $("planScreen").hidden = false;
    $("checkPanel").hidden = true;
    $("questionBox").style.setProperty("--accent", q.colour);
    $("qTag").textContent = q.part + " · " + q.marks + " marks · " + q.lens;
    $("qText").textContent = q.question;
    $("answerStep").hidden = mode !== "exam";

    const d = loadDrafts()[q.id] || {};
    fields.forEach((f) => { $(f).value = d[f] || ""; });
    if (d.f5) $("answerStep").hidden = false;

    startTimer(mode === "plan" ? 5 * 60 : mode === "exam" ? q.marks * 60 : 0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    $("f1").focus({ preventScroll: true });
  }

  function saveCurrent(extra) {
    if (!current) return;
    const drafts = loadDrafts();
    const d = drafts[current.id] || {};
    fields.forEach((f) => { d[f] = $(f).value; });
    Object.assign(d, extra || {});
    drafts[current.id] = d;
    saveDrafts(drafts);
  }
  fields.forEach((f) => $(f).addEventListener("input", () => saveCurrent()));

  /* ---------- Timer ---------- */
  function fmt(s) { const m = Math.floor(s / 60), r = s % 60; return m + ":" + String(r).padStart(2, "0"); }
  function stopTimer() { if (ticking) clearInterval(ticking); ticking = null; }
  function startTimer(seconds) {
    stopTimer();
    paused = false;
    $("pauseBtn").textContent = "Pause";
    const t = $("timer");
    t.classList.remove("warn");
    if (!seconds) { t.classList.add("off"); return; }
    t.classList.remove("off");
    remaining = seconds;
    $("timerValue").textContent = fmt(remaining);
    ticking = setInterval(() => {
      if (paused) return;
      remaining--;
      $("timerValue").textContent = fmt(Math.max(remaining, 0));
      if (remaining <= 60) t.classList.add("warn");
      if (remaining <= 0) { stopTimer(); $("timesUp").hidden = false; $("timesUpCheck").focus(); }
    }, 1000);
  }
  $("pauseBtn").addEventListener("click", () => {
    paused = !paused;
    $("pauseBtn").textContent = paused ? "Resume" : "Pause";
  });
  $("timesUpCheck").addEventListener("click", () => { $("timesUp").hidden = true; showCheck(); });
  $("timesUpMore").addEventListener("click", () => { $("timesUp").hidden = true; $("timer").classList.add("off"); });

  /* ---------- Check ---------- */
  function showCheck() {
    stopTimer();
    $("timer").classList.add("off");
    saveCurrent();
    const q = current;
    const list = $("checklist");
    list.innerHTML = "";
    q.checklist.forEach((item, i) => {
      const l = document.createElement("label");
      l.className = "check-item";
      l.innerHTML = '<input type="checkbox" data-i="' + i + '"><span>' + esc(item) + "</span>";
      list.appendChild(l);
    });
    list.querySelectorAll("input").forEach((c) => c.addEventListener("change", () => {
      c.parentElement.classList.toggle("ticked", c.checked);
      updateResult();
    }));
    $("trapText").textContent = q.trap;
    $("trapAvoided").checked = false;
    $("modelPlan").innerHTML = q.plan.map((p) => "<li>" + esc(p) + "</li>").join("");
    $("checkPanel").hidden = false;
    updateResult();
    $("checkPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  $("checkBtn").addEventListener("click", showCheck);
  $("trapAvoided").addEventListener("change", updateResult);

  function updateResult() {
    const q = current;
    const boxes = Array.from($("checklist").querySelectorAll("input"));
    const got = boxes.filter((b) => b.checked).length;
    const pct = Math.round((got / boxes.length) * 100);
    const missing = boxes.filter((b) => !b.checked).map((b) => q.checklist[+b.dataset.i]);
    const trapOk = $("trapAvoided").checked;

    let verdict =
      pct >= 85 && trapOk ? "A strong plan. Now practise writing it up in " + q.marks + " minutes." :
      pct >= 60 ? "A solid start. Add the missing points below and plan it again tomorrow." :
      "Some key points are missing. Look at the model structure, then try again without looking.";
    if (!trapOk) verdict += " Check the trap: could your answer fall into it?";

    $("result").innerHTML = "<strong>" + got + " of " + boxes.length + " key points (" + pct + "%)</strong>" + esc(verdict) +
      (missing.length ? '<ul class="missing">' + missing.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul>" : "");
    saveCurrent({ score: pct });
  }

  /* ---------- Save, print, clear ---------- */
  $("printBtn").addEventListener("click", () => window.print());
  $("downloadBtn").addEventListener("click", () => {
    const q = current;
    const labels = ["1. Decode", "2. Count the marks", "3. Evidence", "4. Judgement", "5. Answer"];
    let txt = "DP6MD002 Locked Out? – answer plan\n" + q.part + " (" + q.marks + " marks)\n\n" + q.question + "\n\n";
    fields.forEach((f, i) => { if ($(f).value.trim()) txt += labels[i] + "\n" + $(f).value.trim() + "\n\n"; });
    const blob = new Blob([txt], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "plan-" + q.id + ".txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
  });
  $("clearBtn").addEventListener("click", () => {
    if (!window.confirm("Clear this plan and start again?")) return;
    const drafts = loadDrafts();
    delete drafts[current.id];
    saveDrafts(drafts);
    openQuestion(current);
  });
  $("backBtn").addEventListener("click", () => {
    stopTimer();
    saveCurrent();
    $("planScreen").hidden = true;
    $("chooseScreen").hidden = false;
    renderChoose();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  renderChoose();
})();
