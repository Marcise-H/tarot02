const WORKER_ENDPOINT = "https://tarot-api.game59667.workers.dev";

let selectedReader = null;
let selectedDeck = null;
let selectedSpread = null;
let userQuestion = "";
let deckPool = [];
let pickedCards = [];
let isAnimatingRitual = false;

const DECK_MASK_MAP = {
  "theme-starry": "linear-gradient(180deg, rgba(30, 58, 138, 0.12), rgba(10, 16, 36, 0.48))",
  "theme-gothic": "linear-gradient(180deg, rgba(69, 10, 10, 0.18), rgba(18, 10, 16, 0.52))",
  "theme-sakura": "linear-gradient(180deg, rgba(251, 207, 232, 0.10), rgba(42, 24, 38, 0.36))",
  "theme-bubbles": "linear-gradient(180deg, rgba(6, 182, 212, 0.10), rgba(12, 32, 48, 0.42))"
};

function getBasePath() {
  return typeof CARD_BASE_PATH === "string" ? CARD_BASE_PATH : "images/";
}

function withVersion(url) {
  if (!url) return "";
  const encoded = encodeURI(url);
  const ver = typeof ASSET_VERSION === "string" && ASSET_VERSION.trim() ? ASSET_VERSION.trim() : "";
  if (!ver) return encoded;
  const sep = encoded.includes("?") ? "&" : "?";
  return `${encoded}${sep}v=${encodeURIComponent(ver)}`;
}

function escapeCssUrl(url) {
  return String(url || "").replace(/'/g, "%27");
}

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
  const nextSrc = isActive
    ? (selectedReader.activeImage || selectedReader.normalImage)
    : (selectedReader.normalImage || selectedReader.activeImage);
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

  const readers = Array.isArray(window.READERS)
    ? window.READERS
    : (typeof READERS !== "undefined" && Array.isArray(READERS) ? READERS : []);

  if (!readers.length) {
    container.innerHTML = `<p class="card-en">尚未載入占卜師資料，請確認 data.js 載入順序。</p>`;
    return;
  }

  readers.forEach((reader) => {
    const el = document.createElement("div");
    el.className = "option-card";
    const normalSrc = reader.normalImage || reader.activeImage || "";
    el.innerHTML = `
      <img src="${withVersion(normalSrc)}" alt="${reader.name || ""}" />
      <strong>${reader.name || ""}</strong>
      <div class="card-en">${reader.title || ""}</div>
    `;

    const img = el.querySelector("img");
    attachImgFallback(img, [
      reader.activeImage,
      `${getBasePath()}chrisrain_normal.jpg`,
      `${getBasePath()}deck_starry.jpg`
    ]);

    el.addEventListener("click", () => {
      selectedReader = reader;
      document.querySelectorAll("#readerList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");

      const nameEl = document.getElementById("readerName");
      const titleEl = document.getElementById("readerTitle");
      const bioEl = document.getElementById("readerBio");
      if (nameEl) nameEl.textContent = reader.name || "";
      if (titleEl) titleEl.textContent = reader.title || "";
      if (bioEl) bioEl.textContent = reader.bio || "";

      setReaderPose(false);
      const nextBtn = document.getElementById("toStep2Btn");
      if (nextBtn) nextBtn.disabled = false;
    });

    container.appendChild(el);
  });
}

function renderDecks() {
  const container = document.getElementById("deckList");
  if (!container) return;
  container.innerHTML = "";

  const decks = Array.isArray(window.DECKS)
    ? window.DECKS
    : (typeof DECKS !== "undefined" && Array.isArray(DECKS) ? DECKS : []);

  if (!decks.length) {
    container.innerHTML = `<p class="card-en">尚未載入牌組資料。</p>`;
    return;
  }

  decks.forEach((deck) => {
    const el = document.createElement("div");
    el.className = "option-card";
    el.innerHTML = `
      <img src="${withVersion(deck.image || "")}" alt="${deck.name || ""}" />
      <strong>${deck.name || ""}</strong>
    `;

    const img = el.querySelector("img");
    attachImgFallback(img, [`${getBasePath()}deck_starry.jpg`]);

    el.addEventListener("click", () => {
      selectedDeck = deck;
      document.querySelectorAll("#deckList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      const nextBtn = document.getElementById("toStep3Btn");
      if (nextBtn) nextBtn.disabled = false;
    });

    container.appendChild(el);
  });
}

function renderSpreads() {
  const container = document.getElementById("spreadList");
  if (!container) return;
  container.innerHTML = "";

  const spreads = Array.isArray(window.SPREADS)
    ? window.SPREADS
    : (typeof SPREADS !== "undefined" && Array.isArray(SPREADS) ? SPREADS : []);

  if (!spreads.length) {
    container.innerHTML = `<p class="card-en">尚未載入牌陣資料。</p>`;
    return;
  }

  const activeSpreadId = selectedSpread?.id || spreads[0].id;

  spreads.forEach((spread, idx) => {
    const isSelected = spread.id === activeSpreadId || (!selectedSpread && idx === 0);
    const el = document.createElement("div");
    el.className = `option-card ${isSelected ? "is-selected" : ""}`;
    const count = Array.isArray(spread.positions) ? spread.positions.length : 0;
    const desc = spread.description ? `<p class="spread-desc">${spread.description}</p>` : "";
    el.innerHTML = `
      <strong>${spread.name}</strong>
      <div class="card-en">${count} 張牌</div>
      ${desc}
    `;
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

function updatePickStatus() {
  const need = selectedSpread?.positions?.length || 0;
  const done = pickedCards.length;
  const statusEl = document.getElementById("pickStatus");
  const revealBtn = document.getElementById("revealBtn");
  if (statusEl) {
    statusEl.textContent = done >= need
      ? `已選滿 ${done} / ${need} 張，請按「翻牌並解讀」`
      : `已選 ${done} / ${need} 張，請從下方牌背點選`;
  }
  if (revealBtn) revealBtn.disabled = done < need;

  const summary = document.getElementById("pickedSummary");
  if (summary) {
    summary.innerHTML = pickedCards
      .map((item, idx) => `<span class="pos-tag">${idx + 1}. ${item.position.name}（已選）</span>`)
      .join("");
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
    btn.setAttribute("aria-label", `第 ${idx + 1} 張牌背`);

    btn.addEventListener("click", () => {
      if (isAnimatingRitual) return;
      if (btn.classList.contains("is-picked")) return;
      if (pickedCards.length >= need) return;

      const position = selectedSpread.positions[pickedCards.length];
      pickedCards.push({
        position,
        card: {
          ...card,
          isReversed: Math.random() < 0.35
        }
      });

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
  if (!selectedSpread || !Array.isArray(selectedSpread.positions) || !selectedSpread.positions.length) {
    alert("請先選擇牌陣。");
    return;
  }
  if (!cardsPool.length) {
    alert("塔羅牌資料尚未載入。");
    return;
  }

  const inputEl = document.getElementById("questionInput");
  userQuestion = (inputEl?.value || "").trim() || "請為我指引當下最重要的課題";

  const qPreview = document.getElementById("questionPreview");
  if (qPreview) qPreview.textContent = `問題：${userQuestion}`;

  deckPool = shuffleArray(cardsPool);
  pickedCards = [];
  updateDeckStackArtwork();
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
  stack?.classList.remove("is-cutting", "is-merging");
  stack?.classList.add("is-shuffling");

  setTimeout(() => {
    stack?.classList.remove("is-shuffling");
    deckPool = shuffleArray(cardsPool);
    pickedCards = [];
    renderFanBoard();
    updatePickStatus();
    isAnimatingRitual = false;
  }, 1100);
}

function handleCut() {
  if (isAnimatingRitual) return;
  if (!deckPool.length) deckPool = shuffleArray(getTarotCards());

  isAnimatingRitual = true;
  const stack = document.getElementById("deckStack");
  stack?.classList.remove("is-shuffling", "is-merging");
  stack?.classList.add("is-cutting");

  setTimeout(() => {
    const cutPoint = Math.max(1, Math.min(deckPool.length - 1, Math.floor(deckPool.length * (0.3 + Math.random() * 0.4))));
    deckPool = [...deckPool.slice(cutPoint), ...deckPool.slice(0, cutPoint)];
    pickedCards = [];
    stack?.classList.remove("is-cutting");
    stack?.classList.add("is-merging");
    renderFanBoard();
    updatePickStatus();

    setTimeout(() => {
      stack?.classList.remove("is-merging");
      isAnimatingRitual = false;
    }, 380);
  }, 460);
}

async function callGemini(systemPrompt, userPrompt) {
  const res = await fetch(WORKER_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ systemPrompt, userPrompt })
  });

  if (res.status === 429 || res.status === 402) {
    return "今日占卜量已到上限";
  }

  const data = await res.json().catch(() => ({}));
  const rawError = String(data.error || data.message || "").toLowerCase();

  if (
    rawError.includes("quota") ||
    rawError.includes("rate_limit") ||
    rawError.includes("rate limit") ||
    rawError.includes("resource_exhausted") ||
    rawError.includes("too many requests") ||
    rawError.includes("tokens per day") ||
    rawError.includes("requests per day")
  ) {
    return "今日占卜量已到上限";
  }

  if (!res.ok) {
    throw new Error(data.message || `請求失敗 (${res.status})`);
  }

  return data.text || "解牌內容為空";
}

async function revealAndInterpret() {
  if (!selectedReader) {
    alert("請先選擇占卜師。");
    return;
  }
  const need = selectedSpread?.positions?.length || 0;
  if (pickedCards.length < need) {
    alert(`請先選滿 ${need} 張牌。`);
    return;
  }

  switchStep("step4", "step5");
  setReaderPose(true);

  const displayDiv = document.getElementById("drawnCardsDisplay");
  if (!displayDiv) return;
  displayDiv.innerHTML = "";

  const activeMask = DECK_MASK_MAP[selectedDeck?.themeClass] || DECK_MASK_MAP["theme-starry"];
  const deckBackUrl = getFallbackImage();
  const safeBackUrl = escapeCssUrl(deckBackUrl);

  const flipElements = pickedCards.map((item, idx) => {
    const isRev = Boolean(item.card.isReversed);
    const orientationText = isRev ? "逆位 (Reversed)" : "正位 (Upright)";
    const orientationClass = isRev ? "orientation-rev" : "orientation-up";
    const artworkSrc = getCardArtworkUrl(item.card);

    const cardWrap = document.createElement("div");
    cardWrap.className = `flip-card ${isRev ? "is-reversed" : ""}`;
    cardWrap.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-face flip-card-back" style="background-image:url('${safeBackUrl}')"></div>
        <div class="flip-card-face flip-card-front">
          <div class="card-artwork-wrap ${isRev ? "is-reversed" : ""}" style="--deck-mask:${activeMask};">
            <img src="${artworkSrc}" alt="${item.card.name_zh}" class="card-artwork" />
          </div>
          <div class="card-meta">
            <div><span class="pos-tag">${item.position.name}</span></div>
            <h3>${item.card.name_zh}</h3>
            <p class="card-en">${item.card.name_en || ""}</p>
            <p class="${orientationClass}">${orientationText}</p>
          </div>
        </div>
      </div>
    `;

    const imgEl = cardWrap.querySelector(".card-artwork");
    attachImgFallback(imgEl, [deckBackUrl]);

    cardWrap.addEventListener("click", () => cardWrap.classList.toggle("is-flipped"));
    displayDiv.appendChild(cardWrap);
    return { cardWrap, idx };
  });

  flipElements.forEach(({ cardWrap, idx }) => {
    setTimeout(() => cardWrap.classList.add("is-flipped"), 260 + idx * 320);
  });

  const cardsDetailText = pickedCards
    .map((item, idx) => {
      const state = item.card.isReversed ? "逆位" : "正位";
      const keywords = item.card.isReversed ? item.card.reversed : item.card.upright;
      return `${idx + 1}. 牌位【${item.position.name}】（${item.position.meaning}）：抽到《${item.card.name_zh}》(${state})，核心牌義關鍵字：${keywords}`;
    })
    .join("\n");

  const userPrompt = `占卜問題：「${userQuestion}」\n使用牌陣：${selectedSpread?.name || ""}\n抽牌結果：\n${cardsDetailText}`;
  const resultEl = document.getElementById("aiReadingResult");
  if (resultEl) resultEl.textContent = "正在為您連結牌義與問題，請稍候...";

  try {
    const readingText = await callGemini(selectedReader.systemPrompt || "", userPrompt);
    if (resultEl) resultEl.textContent = readingText;
  } catch (err) {
    if (resultEl) resultEl.textContent = "解牌過程發生錯誤：" + err.message;
  }
}

function resetApp() {
  const spreads = Array.isArray(window.SPREADS)
    ? window.SPREADS
    : (typeof SPREADS !== "undefined" && Array.isArray(SPREADS) ? SPREADS : []);

  selectedReader = null;
  selectedDeck = null;
  selectedSpread = spreads[0] || null;
  userQuestion = "";
  deckPool = [];
  pickedCards = [];
  isAnimatingRitual = false;

  const qInput = document.getElementById("questionInput");
  if (qInput) qInput.value = "";

  const btn2 = document.getElementById("toStep2Btn");
  const btn3 = document.getElementById("toStep3Btn");
  const revealBtn = document.getElementById("revealBtn");
  if (btn2) btn2.disabled = true;
  if (btn3) btn3.disabled = true;
  if (revealBtn) revealBtn.disabled = true;

  const nameEl = document.getElementById("readerName");
  const titleEl = document.getElementById("readerTitle");
  const bioEl = document.getElementById("readerBio");
  const portraitEl = document.getElementById("readerPortrait");
  const resultEl = document.getElementById("aiReadingResult");

  if (nameEl) nameEl.textContent = "尚未選擇占卜師";
  if (titleEl) titleEl.textContent = "";
  if (bioEl) bioEl.textContent = "";
  if (portraitEl) portraitEl.src = withVersion(`${getBasePath()}chrisrain_normal.jpg`);
  if (resultEl) resultEl.textContent = "";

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
