const WORKER_ENDPOINT = "https://tarot-api.game59667.workers.dev";

let selectedReader = null;
let selectedDeck = null;
let selectedSpread = null;
let userQuestion = "";
let pickedCards = [];

const DECK_MASK_MAP = {
  "theme-starry": "linear-gradient(180deg, rgba(30, 58, 138, 0.12), rgba(10, 16, 36, 0.48))",
  "theme-gothic": "linear-gradient(180deg, rgba(69, 10, 10, 0.18), rgba(18, 10, 16, 0.52))",
  "theme-sakura": "linear-gradient(180deg, rgba(251, 207, 232, 0.10), rgba(42, 24, 38, 0.36))",
  "theme-bubbles": "linear-gradient(180deg, rgba(6, 182, 212, 0.10), rgba(12, 32, 48, 0.42))"
};

function switchStep(fromId, toId) {
  document.getElementById(fromId)?.classList.remove("is-active");
  document.getElementById(toId)?.classList.add("is-active");
}

function setReaderPose(isActive) {
  if (!selectedReader) return;
  const img = document.getElementById("readerPortrait");
  img.src = isActive ? selectedReader.activeImage : selectedReader.normalImage;
}

function getCardArtworkUrl(card) {
  return getCardImagePath(card) || selectedDeck?.image || `${CARD_BASE_PATH}deck_starry.jpg`;
}

function renderReaders() {
  const container = document.getElementById("readerList");
  if (!container) return;
  container.innerHTML = "";

  READERS.forEach((reader) => {
    const el = document.createElement("div");
    el.className = "option-card";
    el.innerHTML = `
      <img src="${encodeURI(reader.normalImage)}" alt="${reader.name}" />
      <strong>${reader.name}</strong>
      <div class="card-en">${reader.title}</div>
    `;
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

  DECKS.forEach((deck) => {
    const el = document.createElement("div");
    el.className = "option-card";
    el.innerHTML = `
      <img src="${encodeURI(deck.image)}" alt="${deck.name}" />
      <strong>${deck.name}</strong>
    `;
    el.addEventListener("click", () => {
      selectedDeck = deck;
      document.querySelectorAll("#deckList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      document.getElementById("toStep3Btn").disabled = false;
    });
    container.appendChild(el);
  });
}

function renderSpreadDetail(spread) {
  const titleEl = document.getElementById("spreadDetailTitle");
  const metaEl = document.getElementById("spreadDetailMeta");
  const descEl = document.getElementById("spreadDetailDesc");
  const posListEl = document.getElementById("spreadPositionsList");
  if (!titleEl || !metaEl || !descEl || !posListEl || !spread) return;

  titleEl.textContent = spread.name;
  metaEl.textContent = [spread.category, `${spread.positions.length} 張牌`].filter(Boolean).join(" · ");
  descEl.textContent = spread.description || "依牌位脈絡整合解讀。";

  posListEl.innerHTML = spread.positions
    .map(
      (pos, i) => `
        <div class="spread-pos-chip">
          <strong>${i + 1}. ${pos.name}</strong>：${pos.meaning}
        </div>
      `
    )
    .join("");
}

function renderSpreads() {
  const container = document.getElementById("spreadList");
  if (!container) return;
  container.innerHTML = "";

  SPREADS.forEach((spread, idx) => {
    const el = document.createElement("div");
    el.className = `option-card ${idx === 0 ? "is-selected" : ""}`;
    const categoryTag = spread.category ? `<span class="pos-tag">${spread.category}</span> ` : "";
    const descHtml = spread.description
      ? `<p class="spread-card-desc">${spread.description}</p>`
      : "";

    el.innerHTML = `
      <div>${categoryTag}<strong>${spread.name}</strong></div>
      <div class="card-en" style="margin-top:4px;">${spread.positions.length} 張牌</div>
      ${descHtml}
    `;

    if (idx === 0) {
      selectedSpread = spread;
      renderSpreadDetail(spread);
    }

    el.addEventListener("click", () => {
      selectedSpread = spread;
      document.querySelectorAll("#spreadList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      renderSpreadDetail(spread);
    });
    container.appendChild(el);
  });
}

function drawCards() {
  if (!selectedSpread || !Array.isArray(selectedSpread.positions) || selectedSpread.positions.length === 0) {
    selectedSpread = SPREADS[0];
  }

  userQuestion = document.getElementById("questionInput").value.trim() || "請為我指引當下最重要的課題";
  const pool = [...TAROT_CARDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const drawCount = Math.min(selectedSpread.positions.length, pool.length);
  pickedCards = selectedSpread.positions.slice(0, drawCount).map((position, idx) => {
    const base = pool[idx];
    return {
      position,
      card: {
        ...base,
        isReversed: Math.random() < 0.35
      }
    };
  });

  document.getElementById("questionPreview").textContent =
    `問題：${userQuestion}（牌陣：${selectedSpread.name} · ${pickedCards.length} 張）`;
  const summary = document.getElementById("pickedSummary");
  summary.innerHTML = pickedCards
    .map((item) => `<span class="pos-tag">${item.position.name}：${item.card.name_zh}</span>`)
    .join("");

  switchStep("step3", "step4");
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
  switchStep("step4", "step5");
  setReaderPose(true);

  const displayDiv = document.getElementById("drawnCardsDisplay");
  displayDiv.innerHTML = "";
  const activeMask = DECK_MASK_MAP[selectedDeck?.themeClass] || DECK_MASK_MAP["theme-starry"];
  const deckBackUrl = encodeURI(selectedDeck?.image || `${CARD_BASE_PATH}deck_starry.jpg`);

  const flipElements = pickedCards.map((item, idx) => {
    const isRev = Boolean(item.card.isReversed);
    const orientationText = isRev ? "逆位 (Reversed)" : "正位 (Upright)";
    const orientationClass = isRev ? "orientation-rev" : "orientation-up";
    const artworkSrc = getCardArtworkUrl(item.card);

    const cardWrap = document.createElement("div");
    cardWrap.className = `flip-card ${isRev ? "is-reversed" : ""}`;
    cardWrap.innerHTML = `
      <div class="flip-card-inner">
        <div class="flip-card-face flip-card-back" style="background-image:url('${deckBackUrl}')"></div>
        <div class="flip-card-face flip-card-front">
          <div class="card-artwork-wrap ${isRev ? "is-reversed" : ""}" style="--deck-mask:${activeMask};">
            <img src="${artworkSrc}" alt="${item.card.name_zh}" class="card-artwork" />
          </div>
          <div class="card-meta">
            <div><span class="pos-tag">${item.position.name}</span></div>
            <h3>${item.card.name_zh}</h3>
            <p class="card-en">${item.card.name_en}</p>
            <p class="${orientationClass}">${orientationText}</p>
          </div>
        </div>
      </div>
    `;

    const imgEl = cardWrap.querySelector(".card-artwork");
    imgEl.addEventListener("error", () => {
      if (imgEl.dataset.fallbackApplied) return;
      imgEl.dataset.fallbackApplied = "1";
      imgEl.src = deckBackUrl;
    });

    cardWrap.addEventListener("click", () => cardWrap.classList.toggle("is-flipped"));
    displayDiv.appendChild(cardWrap);
    return { cardWrap, idx };
  });

  const stepDelay = pickedCards.length >= 8 ? 140 : 320;
  flipElements.forEach(({ cardWrap, idx }) => {
    setTimeout(() => cardWrap.classList.add("is-flipped"), 220 + idx * stepDelay);
  });

  const cardsDetailText = pickedCards
    .map((item, idx) => {
      const state = item.card.isReversed ? "逆位" : "正位";
      const keywords = item.card.isReversed ? item.card.reversed : item.card.upright;
      return `${idx + 1}. 牌位【${item.position.name}】（${item.position.meaning}）：抽到《${item.card.name_zh}》(${state})，核心牌義關鍵字：${keywords}`;
    })
    .join("\n");

  const spreadMeta = [
    selectedSpread.name,
    selectedSpread.category ? `分類：${selectedSpread.category}` : "",
    selectedSpread.description ? `說明：${selectedSpread.description}` : ""
  ]
    .filter(Boolean)
    .join("｜");

  const userPrompt = `占卜問題：「${userQuestion}」\n使用牌陣：${spreadMeta}\n抽牌結果：\n${cardsDetailText}`;
  document.getElementById("aiReadingResult").textContent = "正在為您連結牌義與問題，請稍候...";

  try {
    const readingText = await callGemini(selectedReader?.systemPrompt || "", userPrompt);
    document.getElementById("aiReadingResult").textContent = readingText;
  } catch (err) {
    document.getElementById("aiReadingResult").textContent = "解牌過程發生錯誤：" + err.message;
  }
}

function resetApp() {
  selectedReader = null;
  selectedDeck = null;
  selectedSpread = SPREADS[0] || null;
  userQuestion = "";
  pickedCards = [];
  document.getElementById("questionInput").value = "";
  document.getElementById("toStep2Btn").disabled = true;
  document.getElementById("toStep3Btn").disabled = true;
  document.getElementById("readerName").textContent = "尚未選擇占卜師";
  document.getElementById("readerTitle").textContent = "";
  document.getElementById("readerBio").textContent = "";
  document.getElementById("readerPortrait").src = `${CARD_BASE_PATH}chrisrain_normal.jpg`;
  document.querySelectorAll(".step-box").forEach((box) => box.classList.remove("is-active"));
  document.getElementById("step1").classList.add("is-active");
  renderReaders();
  renderDecks();
  renderSpreads();
}

document.getElementById("toStep2Btn").addEventListener("click", () => switchStep("step1", "step2"));
document.getElementById("backToStep1Btn").addEventListener("click", () => switchStep("step2", "step1"));
document.getElementById("toStep3Btn").addEventListener("click", () => switchStep("step2", "step3"));
document.getElementById("backToStep2Btn").addEventListener("click", () => switchStep("step3", "step2"));
document.getElementById("drawCardsBtn").addEventListener("click", drawCards);
document.getElementById("backToStep3Btn").addEventListener("click", () => switchStep("step4", "step3"));
document.getElementById("revealBtn").addEventListener("click", revealAndInterpret);
document.getElementById("resetBtn").addEventListener("click", resetApp);

renderReaders();
renderDecks();
renderSpreads();
