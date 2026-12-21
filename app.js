const WORKER_ENDPOINT = "https://tarot-api.game59667.workers.dev";

let selectedReader = null;
let selectedDeck = null;
let selectedSpread = null;
let userQuestion = "";
let deckPool = [];
let cutPiles = [];
let cutCount = 0;
let isMerged = false;
let pickedCards = [];
let isAnimatingRitual = false;

const DECK_MASK_MAP = {
  "theme-starry": "linear-gradient(180deg, rgba(30, 58, 138, 0.12), rgba(10, 16, 36, 0.48))",
  "theme-gothic": "linear-gradient(180deg, rgba(69, 10, 10, 0.18), rgba(18, 10, 16, 0.52))",
  "theme-sakura": "linear-gradient(180deg, rgba(251, 207, 232, 0.10), rgba(42, 24, 38, 0.36))",
  "theme-bubbles": "linear-gradient(180deg, rgba(6, 182, 212, 0.10), rgba(12, 32, 48, 0.42))"
};

function getBasePath() { return typeof CARD_BASE_PATH === "string" ? CARD_BASE_PATH : "images/"; }

function withVersion(url) {
  if (!url) return "";
  const encoded = encodeURI(url);
  const ver = typeof ASSET_VERSION === "string" && ASSET_VERSION.trim() ? ASSET_VERSION.trim() : "";
  if (!ver) return encoded;
  return `${encoded}${encoded.includes("?") ? "&" : "?"}v=${encodeURIComponent(ver)}`;
}

function escapeCssUrl(url) { return String(url || "").replace(/'/g, "%27"); }

function getFallbackImage() {
  if (selectedDeck?.image) return withVersion(selectedDeck.image);
  const firstDeck = Array.isArray(window.DECKS) && window.DECKS[0]?.image;
  return withVersion(firstDeck || `${getBasePath()}deck_starry.jpg`);
}

function getTarotCards() {
  return Array.isArray(window.TAROT_CARDS)
    ? window.TAROT_CARDS
    : (typeof TAROT_CARDS !== "undefined" && Array.isArray(TAROT_CARDS) ? TAROT_CARDS : []);
}

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function switchStep(fromId, toId) {
  document.getElementById(fromId)?.classList.remove("is-active");
  document.getElementById(toId)?.classList.add("is-active");
}

function setReaderPose(isActive) {
  if (!selectedReader) return;
  const img = document.getElementById("readerPortrait");
  if (!img) return;
  const nextSrc = isActive ? (selectedReader.activeImage || selectedReader.normalImage) : (selectedReader.normalImage || selectedReader.activeImage);
  if (nextSrc) img.src = withVersion(nextSrc);
}

function getCardArtworkUrl(card) {
  if (typeof getCardImagePath === "function") {
    const mapped = getCardImagePath(card);
    if (mapped) return withVersion(mapped);
  }
  return getFallbackImage();
}

function attachImgFallback(img, candidates) {
  const queue = candidates.filter(Boolean).map(withVersion);
  let idx = 0;
  img.addEventListener("error", () => {
    if (idx >= queue.length) return;
    img.src = queue[idx++];
  });
}

function renderReaders() {
  const container = document.getElementById("readerList");
  if (!container) return;
  container.innerHTML = "";
  const readers = Array.isArray(window.READERS) ? window.READERS : [];
  readers.forEach((reader) => {
    const el = document.createElement("div");
    el.className = "option-card";
    const normalSrc = reader.normalImage || reader.activeImage || "";
    el.innerHTML = `<img src="${withVersion(normalSrc)}" alt="${reader.name}" /><strong>${reader.name}</strong><div class="card-en">${reader.title}</div>`;
    attachImgFallback(el.querySelector("img"), [reader.activeImage, `${getBasePath()}chrisrain_normal.jpg`, `${getBasePath()}deck_starry.jpg`]);
    el.addEventListener("click", () => {
      selectedReader = reader;
      document.querySelectorAll("#readerList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      document.getElementById("readerName").textContent = reader.name;
      document.getElementById("readerTitle").textContent = reader.title;
      document.getElementById("readerBio").textContent = reader.bio;
      setReaderPose(false);
      document.getElementById("toStep2Btn").disabled = false;
    });
    container.appendChild(el);
  });
}

function renderDecks() {
  const container = document.getElementById("deckList");
  if (!container) return;
  container.innerHTML = "";
  const decks = Array.isArray(window.DECKS) ? window.DECKS : [];
  decks.forEach((deck) => {
    const el = document.createElement("div");
    el.className = "option-card";
    el.innerHTML = `<img src="${withVersion(deck.image)}" alt="${deck.name}" /><strong>${deck.name}</strong>`;
    attachImgFallback(el.querySelector("img"), [`${getBasePath()}deck_starry.jpg`]);
    el.addEventListener("click", () => {
      selectedDeck = deck;
      document.querySelectorAll("#deckList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      document.getElementById("toStep3Btn").disabled = false;
    });
    container.appendChild(el);
  });
}

function renderSpreads() {
  const container = document.getElementById("spreadList");
  if (!container) return;
  container.innerHTML = "";
  const spreads = Array.isArray(window.SPREADS) ? window.SPREADS : [];
  if (!spreads.length) return;
  const activeSpreadId = selectedSpread?.id || spreads[0].id;
  spreads.forEach((spread, idx) => {
    const isSelected = spread.id === activeSpreadId || (!selectedSpread && idx === 0);
    const el = document.createElement("div");
    el.className = `option-card ${isSelected ? "is-selected" : ""}`;
    el.innerHTML = `<strong>${spread.name}</strong><div class="card-en">${spread.positions.length} 張牌</div><p class="spread-desc">${spread.description || ""}</p>`;
    if (isSelected) selectedSpread = spread;
    el.addEventListener("click", () => {
      selectedSpread = spread;
      document.querySelectorAll("#spreadList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
    });
    container.appendChild(el);
  });
}

function updateDeckStackArtwork() {
  const backUrl = escapeCssUrl(getFallbackImage());
  document.querySelectorAll("#deckStack .stack-card").forEach((el) => {
    el.style.backgroundImage = `url('${backUrl}')`;
  });
}

function renderCutPiles() {
  const box = document.getElementById("cutPiles");
  if (!box) return;
  const backUrl = escapeCssUrl(getFallbackImage());
  if (!cutPiles.length) {
    box.innerHTML = "";
    return;
  }
  box.innerHTML = cutPiles.map((pile, i) => `
    <div class="cut-pile">
      <div class="cut-pile-thumb" style="background-image:url('${backUrl}')"></div>
      <span>第 ${i + 1} 疊（${pile.length}）</span>
    </div>
  `).join("");
}

function updatePickStatus() {
  const need = selectedSpread?.positions?.length || 0;
  const done = pickedCards.length;
  const badge = document.getElementById("cutCountBadge");
  const statusEl = document.getElementById("pickStatus");
  const mergeBtn = document.getElementById("mergeBtn");
  const revealBtn = document.getElementById("revealBtn");
  const board = document.getElementById("fanBoard");

  if (badge) badge.textContent = `已切 ${cutCount} 刀`;
  if (mergeBtn) mergeBtn.disabled = isAnimatingRitual || isMerged;
  if (board) board.classList.toggle("is-locked", !isMerged || isAnimatingRitual);

  if (statusEl) {
    if (!isMerged) {
      statusEl.textContent = cutCount > 0
        ? "可繼續切刀，或按「合牌並展開選牌」"
        : "請按「切一刀」決定切幾刀，再按「合牌並展開選牌」";
    } else {
      statusEl.textContent = `牌庫 ${deckPool.length} 張・已選 ${done} / ${need} 張${done >= need ? "（可翻牌解讀）" : ""}`;
    }
  }
  if (revealBtn) revealBtn.disabled = !isMerged || done < need;

  const summary = document.getElementById("pickedSummary");
  if (summary) {
    summary.innerHTML = pickedCards.map((item, idx) => `<span class="pos-tag">${idx + 1}. ${item.position.name}（已選）</span>`).join("");
  }
}

function renderFanBoard() {
  const board = document.getElementById("fanBoard");
  if (!board) return;
  board.innerHTML = "";
  const backUrl = escapeCssUrl(getFallbackImage());
  const need = selectedSpread?.positions?.length || 0;

  deckPool.forEach((card, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pick-card";
    btn.style.backgroundImage = `url('${backUrl}')`;
    btn.addEventListener("click", () => {
      if (!isMerged || isAnimatingRitual || btn.classList.contains("is-picked") || pickedCards.length >= need) return;
      const position = selectedSpread.positions[pickedCards.length];
      pickedCards.push({ position, card: { ...card, isReversed: Math.random() < 0.35 } });
      btn.classList.add("is-picked");
      const badge = document.createElement("span");
      badge.className = "pick-badge";
      badge.textContent = String(pickedCards.length);
      btn.appendChild(badge);
      updatePickStatus();
    });
    board.appendChild(btn);
  });
}

function enterRitualStep() {
  const cardsPool = getTarotCards();
  if (!selectedSpread || !cardsPool.length) return;
  userQuestion = (document.getElementById("questionInput")?.value || "").trim() || "請為我指引當下最重要的課題";
  document.getElementById("questionPreview").textContent = `問題：${userQuestion}`;
  deckPool = shuffleArray(cardsPool);
  cutPiles = [deckPool];
  cutCount = 0;
  isMerged = false;
  pickedCards = [];
  updateDeckStackArtwork();
  renderCutPiles();
  renderFanBoard();
  updatePickStatus();
  switchStep("step3", "step4");
}

function handleShuffle() {
  if (isAnimatingRitual) return;
  const cardsPool = getTarotCards();
  if (!cardsPool.length) return;

  isAnimatingRitual = true;
  const stack = document.getElementById("deckStack");
  stack?.classList.remove("is-merging");
  stack?.classList.add("is-shuffling");
  cutPiles = [];
  renderCutPiles();
  updatePickStatus();

  setTimeout(() => {
    stack?.classList.remove("is-shuffling");
    deckPool = shuffleArray(cardsPool);
    cutPiles = [deckPool];
    cutCount = 0;
    isMerged = false;
    pickedCards = [];
    renderCutPiles();
    renderFanBoard();
    updatePickStatus();
    isAnimatingRitual = false;
  }, 1100);
}

function handleCut() {
  if (isAnimatingRitual || isMerged) return;
  if (!cutPiles.length) cutPiles = [shuffleArray(getTarotCards())];

  // 挑目前最大的一疊切成兩疊，讓使用者每次按「切一刀」都多一疊
  let targetIdx = 0;
  for (let i = 1; i < cutPiles.length; i++) {
    if (cutPiles[i].length > cutPiles[targetIdx].length) targetIdx = i;
  }
  const target = cutPiles[targetIdx];
  if (target.length < 2) return;

  const splitAt = Math.max(1, Math.min(target.length - 1, Math.floor(target.length * (0.35 + Math.random() * 0.3))));
  const left = target.slice(0, splitAt);
  const right = target.slice(splitAt);
  cutPiles.splice(targetIdx, 1, left, right);
  cutCount += 1;
  renderCutPiles();
  updatePickStatus();
}

function handleMerge() {
  if (isAnimatingRitual || isMerged) return;
  isAnimatingRitual = true;
  const stack = document.getElementById("deckStack");
  stack?.classList.add("is-merging");

  // 依切牌順序反向合牌
  deckPool = cutPiles.slice().reverse().flat();
  cutPiles = [];
  renderCutPiles();

  setTimeout(() => {
    stack?.classList.remove("is-merging");
    isMerged = true;
    pickedCards = [];
    renderFanBoard();
    updatePickStatus();
    isAnimatingRitual = false;
  }, 380);
}

async function callGemini(systemPrompt, userPrompt) {
  const res = await fetch(WORKER_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt, userPrompt })
  });
  if (res.status === 429 || res.status === 402) return "今日占卜量已到上限";
  const data = await res.json().catch(() => ({}));
  const rawError = String(data.error || data.message || "").toLowerCase();
  if (["quota", "rate_limit", "rate limit", "resource_exhausted", "too many requests", "tokens per day", "requests per day"].some((k) => rawError.includes(k))) {
    return "今日占卜量已到上限";
  }
  if (!res.ok) throw new Error(data.message || `請求失敗 (${res.status})`);
  return data.text || "解牌內容為空";
}

async function revealAndInterpret() {
  if (!selectedReader || pickedCards.length < (selectedSpread?.positions?.length || 0)) return;
  switchStep("step4", "step5");
  setReaderPose(true);

  const displayDiv = document.getElementById("drawnCardsDisplay");
  displayDiv.innerHTML = "";
  const activeMask = DECK_MASK_MAP[selectedDeck?.themeClass] || DECK_MASK_MAP["theme-starry"];
  const deckBackUrl = getFallbackImage();
  const safeBackUrl = escapeCssUrl(deckBackUrl);

  const flipElements = pickedCards.map((item, idx) => {
    const isRev = Boolean(item.card.isReversed);
    const cardWrap = document.createElement("div");
    cardWrap.className = `flip-card ${isRev ? "is-reversed" : ""}`;
    cardWrap.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-face flip-card-back" style="background-image:url('${safeBackUrl}')"></div>
        <div class="flip-card-face flip-card-front">
          <div class="card-artwork-wrap ${isRev ? "is-reversed" : ""}" style="--deck-mask:${activeMask};">
            <img src="${getCardArtworkUrl(item.card)}" alt="${item.card.name_zh}" class="card-artwork" />
          </div>
          <div class="card-meta">
            <div><span class="pos-tag">${item.position.name}</span></div>
            <h3>${item.card.name_zh}</h3>
            <p class="card-en">${item.card.name_en || ""}</p>
            <p class="${isRev ? "orientation-rev" : "orientation-up"}">${isRev ? "逆位 (Reversed)" : "正位 (Upright)"}</p>
          </div>
        </div>
      </div>
    `;
    attachImgFallback(cardWrap.querySelector(".card-artwork"), [deckBackUrl]);
    cardWrap.addEventListener("click", () => cardWrap.classList.toggle("is-flipped"));
    displayDiv.appendChild(cardWrap);
    return { cardWrap, idx };
  });

  flipElements.forEach(({ cardWrap, idx }) => setTimeout(() => cardWrap.classList.add("is-flipped"), 260 + idx * 320));

  const cardsDetailText = pickedCards.map((item, idx) => {
    const state = item.card.isReversed ? "逆位" : "正位";
    const keywords = item.card.isReversed ? item.card.reversed : item.card.upright;
    return `${idx + 1}. 牌位【${item.position.name}】（${item.position.meaning}）：抽到《${item.card.name_zh}》(${state})，核心牌義關鍵字：${keywords}`;
  }).join("\n");

  const userPrompt = `占卜問題：「${userQuestion}」\n使用牌陣：${selectedSpread.name}\n切牌刀數：${cutCount} 刀\n抽牌結果：\n${cardsDetailText}`;
  const resultEl = document.getElementById("aiReadingResult");
  resultEl.textContent = "正在為您連結牌義與問題，請稍候...";

  try {
    resultEl.textContent = await callGemini(selectedReader.systemPrompt || "", userPrompt);
  } catch (err) {
    resultEl.textContent = "解牌過程發生錯誤：" + err.message;
  }
}

function resetApp() {
  selectedReader = null;
  selectedDeck = null;
  selectedSpread = Array.isArray(window.SPREADS) ? window.SPREADS[0] || null : null;
  userQuestion = "";
  deckPool = [];
  cutPiles = [];
  cutCount = 0;
  isMerged = false;
  pickedCards = [];
  isAnimatingRitual = false;
  document.getElementById("questionInput").value = "";
  document.getElementById("toStep2Btn").disabled = true;
  document.getElementById("toStep3Btn").disabled = true;
  document.getElementById("revealBtn").disabled = true;
  document.getElementById("readerName").textContent = "尚未選擇占卜師";
  document.getElementById("readerTitle").textContent = "";
  document.getElementById("readerBio").textContent = "";
  document.getElementById("readerPortrait").src = withVersion(`${getBasePath()}chrisrain_normal.jpg`);
  document.getElementById("aiReadingResult").textContent = "";
  renderCutPiles();
  document.querySelectorAll(".step-box").forEach((box) => box.classList.remove("is-active"));
  document.getElementById("step1")?.classList.add("is-active");
  renderReaders();
  renderDecks();
  renderSpreads();
}

function initApp() {
  document.getElementById("toStep2Btn")?.addEventListener("click", () => switchStep("step1", "step2"));
  document.getElementById("backToStep1Btn")?.addEventListener("click", () => switchStep("step2", "step1"));
  document.getElementById("toStep3Btn")?.addEventListener("click", () => switchStep("step2", "step3"));
  document.getElementById("backToStep2Btn")?.addEventListener("click", () => switchStep("step3", "step2"));
  document.getElementById("drawCardsBtn")?.addEventListener("click", enterRitualStep);
  document.getElementById("shuffleBtn")?.addEventListener("click", handleShuffle);
  document.getElementById("cutBtn")?.addEventListener("click", handleCut);
  document.getElementById("mergeBtn")?.addEventListener("click", handleMerge);
  document.getElementById("backToStep3Btn")?.addEventListener("click", () => switchStep("step4", "step3"));
  document.getElementById("revealBtn")?.addEventListener("click", revealAndInterpret);
  document.getElementById("resetBtn")?.addEventListener("click", resetApp);
  renderReaders();
  renderDecks();
  renderSpreads();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
