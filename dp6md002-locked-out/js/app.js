(function () {
  "use strict";

  const STORAGE_KEY = "dp6md002-lockedout-progress-v1";
  const ALL = { id: "all", name: "All decks", colour: "#ab8115" };

  // Give every card a stable id based on its deck and position
  CARDS.forEach((c, i) => { c.id = c.deck + "-" + i; });

  const el = (id) => document.getElementById(id);
  const deckGrid = el("deckGrid"), card = el("card");

  let progress = loadProgress();     // { cardId: "known" | "learning" }
  let currentDeck = ALL;
  let order = [];
  let index = 0;

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); } catch (e) { /* storage unavailable */ }
  }

  function deckById(id) { return DECKS.find((d) => d.id === id) || ALL; }
  function cardsInDeck(deck) { return deck.id === "all" ? CARDS : CARDS.filter((c) => c.deck === deck.id); }
  function knownCount(list) { return list.filter((c) => progress[c.id] === "known").length; }

  /* ---------- Deck buttons ---------- */
  function renderDecks() {
    deckGrid.innerHTML = "";
    [ALL].concat(DECKS).forEach((d) => {
      const list = cardsInDeck(d);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "deck-btn" + (d.id === currentDeck.id ? " active" : "");
      b.innerHTML =
        '<span class="bar" style="background:' + d.colour + '"></span>' +
        '<span class="deck-name">' + d.name + "</span>" +
        '<span class="deck-meta">' + knownCount(list) + " / " + list.length + " known</span>";
      b.addEventListener("click", () => selectDeck(d));
      deckGrid.appendChild(b);
    });
  }

  function selectDeck(d) {
    currentDeck = d;
    buildOrder(false);
    renderDecks();
    render();
  }

  /* ---------- Ordering ---------- */
  function buildOrder(shuffle) {
    let list = cardsInDeck(currentDeck);
    if (el("learningOnly").checked) list = list.filter((c) => progress[c.id] !== "known");
    order = list.slice();
    if (shuffle) {
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    }
    index = 0;
  }

  /* ---------- Rendering ---------- */
  function render() {
    const total = cardsInDeck(currentDeck);
    const known = knownCount(total);
    el("deckLabel").textContent = currentDeck.name;
    el("progressBar").style.width = (total.length ? (known / total.length) * 100 : 0) + "%";
    el("progressText").textContent = known + " of " + total.length + " cards marked \u201cGot it\u201d";

    const empty = order.length === 0;
    el("emptyState").hidden = !empty;
    document.querySelector(".card-stage").style.display = empty ? "none" : "";
    el("rateRow").style.display = empty ? "none" : "";
    if (empty) { el("cardCount").textContent = ""; return; }

    const c = order[index];
    const d = deckById(c.deck);
    card.classList.remove("flipped");
    card.style.setProperty("--accent", d.colour);
    el("frontTag").textContent = d.name;
    el("backTag").textContent = d.name + (progress[c.id] === "known" ? " \u00b7 got it" : progress[c.id] === "learning" ? " \u00b7 still learning" : "");
    el("frontText").textContent = c.front;
    el("backText").innerHTML = c.back;
    el("cardCount").textContent = "Card " + (index + 1) + " of " + order.length;
  }

  function flip() { if (order.length) card.classList.toggle("flipped"); }
  function move(step) {
    if (!order.length) return;
    index = (index + step + order.length) % order.length;
    render();
  }
  function rate(value) {
    if (!order.length) return;
    const c = order[index];
    progress[c.id] = value;
    saveProgress();
    renderDecks();
    if (el("learningOnly").checked && value === "known") {
      order.splice(index, 1);
      if (index >= order.length) index = 0;
      render();
    } else {
      move(1);
    }
  }

  /* ---------- Events ---------- */
  card.addEventListener("click", flip);
  el("prevBtn").addEventListener("click", () => move(-1));
  el("nextBtn").addEventListener("click", () => move(1));
  el("knownBtn").addEventListener("click", () => rate("known"));
  el("learningBtn").addEventListener("click", () => rate("learning"));
  el("shuffleBtn").addEventListener("click", () => { buildOrder(true); render(); });
  el("learningOnly").addEventListener("change", () => { buildOrder(false); render(); });
  el("resetBtn").addEventListener("click", () => {
    if (window.confirm("Reset all your progress on this device?")) {
      progress = {}; saveProgress(); buildOrder(false); renderDecks(); render();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "BUTTON" && (e.key === " " || e.key === "Enter")) return;
    if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "ArrowLeft") move(-1);
    else if (e.key === "1") rate("learning");
    else if (e.key === "2") rate("known");
    else if (e.key === "s" || e.key === "S") { buildOrder(true); render(); }
  });

  // Swipe on touch screens
  let startX = null;
  card.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
  card.addEventListener("touchend", (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 60) { e.preventDefault(); move(dx < 0 ? 1 : -1); }
    startX = null;
  });

  buildOrder(false);
  renderDecks();
  render();
})();
