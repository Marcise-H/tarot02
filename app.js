const WORKER_ENDPOINT = "https://tarot-api.game59667.workers.dev";

let selectedReader = null;
let selectedDeck = null;
let selectedSpread = null;
let userQuestion = "";
let recommendedSpreads = [];
let deckPool = [];
let cutCount = 0;
let cutPiles = [];
let mergeOrder = [];
let pickedCards = [];
let isAnimatingRitual = false;
let revealTimers = [];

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

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineMarkdown(text) {
  let out = escapeHtml(text);
  out = out.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/&lt;br\s*\/?&gt;/gi, "<br>");
  return out;
}

function renderMarkdownReading(rawText) {
  const lines = String(rawText || "").replace(/\r\n/g, "\n").split("\n");
  const html = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      i++;
      continue;
    }

    if (/^-{3,}$/.test(line)) {
      html.push('<hr class="reading-hr" />');
      i++;
      continue;
    }

    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(lines[i + 1].trim())
    ) {
      const splitRow = (row) =>
        row
          .trim()
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((cell) => cell.trim());

      const headers = splitRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|")) {
        rows.push(splitRow(lines[i]));
        i++;
      }

      html.push('<div class="reading-table-wrap"><table class="reading-table"><thead><tr>');
      headers.forEach((h) => html.push(`<th>${formatInlineMarkdown(h)}</th>`));
      html.push("</tr></thead><tbody>");
      rows.forEach((r) => {
        html.push("<tr>");
        headers.forEach((_, idx) => html.push(`<td>${formatInlineMarkdown(r[idx] || "")}</td>`));
        html.push("</tr>");
      });
      html.push("</tbody></table></div>");
      continue;
    }

    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level = Math.min(4, headingMatch[1].length + 1);
      html.push(`<h${level} class="reading-heading">${formatInlineMarkdown(headingMatch[2])}</h${level}>`);
      i++;
      continue;
    }

    if (line.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      html.push(`<blockquote class="reading-quote">${quoteLines.map(formatInlineMarkdown).join("<br>")}</blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      html.push(`<ul class="reading-list">${items.map((it) => `<li>${formatInlineMarkdown(it)}</li>`).join("")}</ul>`);
      continue;
    }

    const paraLines = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^-{3,}$/.test(lines[i].trim()) &&
      !/^#{1,4}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith(">") &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !(
        lines[i].includes("|") &&
        i + 1 < lines.length &&
        /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/.test(lines[i + 1].trim())
      )
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    html.push(`<p class="reading-p">${paraLines.map(formatInlineMarkdown).join("<br>")}</p>`);
  }

  return html.join("");
}

function getFallbackImage() {
  if (selectedDeck?.image) return withVersion(selectedDeck.image);
  const firstDeck = Array.isArray(window.DECKS) && window.DECKS[0]?.image;
  return withVersion(firstDeck || `${getBasePath()}deck_starry.jpg`);
}

function getTarotCards() {
  return Array.isArray(window.TAROT_CARDS) ? window.TAROT_CARDS : [];
}

function getSpreads() {
  return Array.isArray(window.SPREADS) ? window.SPREADS : [];
}

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function clearRevealTimers() {
  revealTimers.forEach((id) => clearTimeout(id));
  revealTimers = [];
}

function goToStep(stepNum) {
  document.querySelectorAll(".step-box").forEach((box) => box.classList.remove("is-active"));
  document.getElementById(`step${stepNum}`)?.classList.add("is-active");
  document.querySelectorAll(".step-pill").forEach((pill) => {
    pill.classList.toggle("is-active", Number(pill.dataset.step) === stepNum);
  });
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

function syncStep0Button() {
  const btn = document.getElementById("toStep1Btn");
  if (btn) btn.disabled = !(selectedReader && selectedDeck);
}

function renderReaders() {
  const container = document.getElementById("readerList");
  if (!container) return;
  container.innerHTML = "";
  const readers = Array.isArray(window.READERS) ? window.READERS : [];
  readers.forEach((reader) => {
    const el = document.createElement("div");
    el.className = `option-card ${selectedReader?.id === reader.id ? "is-selected" : ""}`;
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
      syncStep0Button();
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
    el.className = `option-card ${selectedDeck?.id === deck.id ? "is-selected" : ""}`;
    el.innerHTML = `<img src="${withVersion(deck.image)}" alt="${deck.name}" /><strong>${deck.name}</strong>`;
    attachImgFallback(el.querySelector("img"), [`${getBasePath()}deck_starry.jpg`]);
    el.addEventListener("click", () => {
      selectedDeck = deck;
      document.querySelectorAll("#deckList .option-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      document.body.classList.remove("theme-starry", "theme-gothic", "theme-sakura", "theme-bubbles");
      if (deck.themeClass) document.body.classList.add(deck.themeClass);
      const badgeBox = document.getElementById("selectedDeckPreview");
      const badgeLabel = document.getElementById("selectedDeckLabel");
      if (badgeBox && badgeLabel) {
        badgeLabel.textContent = `牌組：${deck.name}`;
        badgeBox.hidden = false;
      }
      syncStep0Button();
    });
    container.appendChild(el);
  });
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
  return data.text || "";
}

function buildDefaultSpreadRanking() {
  return getSpreads().map((s, idx) => ({
    ...s,
    rank: idx + 1,
    reason: s.description
  }));
}

function renderRecommendedSpreads(list) {
  const container = document.getElementById("spreadList");
  const nextBtn = document.getElementById("toStep3Btn");
  if (!container) return;
  container.innerHTML = "";
  if (!list.length) return;

  const activeId = selectedSpread?.id || list[0].id;
  list.forEach((spread) => {
    const isSelected = spread.id === activeId;
    if (isSelected) selectedSpread = spread;
    const el = document.createElement("div");
    el.className = `spread-card ${isSelected ? "is-selected" : ""}`;
    el.innerHTML = `
      <div class="spread-card-head">
        <strong>${spread.name}</strong>
        <span class="rank-badge">推薦 #${spread.rank}・${spread.positions.length}張</span>
      </div>
      <p class="spread-desc">${spread.description}</p>
      <p class="spread-pros-cons">
        <strong>優點：</strong>${spread.pros}<br />
        <strong>限制：</strong>${spread.cons}
      </p>
      ${spread.reason ? `<p class="spread-reason">推薦理由：${spread.reason}</p>` : ""}
    `;
    el.addEventListener("click", () => {
      selectedSpread = spread;
      document.querySelectorAll("#spreadList .spread-card").forEach((c) => c.classList.remove("is-selected"));
      el.classList.add("is-selected");
      if (nextBtn) nextBtn.disabled = false;
    });
    container.appendChild(el);
  });
  if (nextBtn) nextBtn.disabled = !selectedSpread;
}

async function analyzeQuestionAndRecommend() {
  userQuestion = (document.getElementById("questionInput")?.value || "").trim() || "請為我指引當下最重要的課題";
  document.getElementById("questionPreviewStep2").textContent = `你的問題：「${userQuestion}」`;
  const statusBox = document.getElementById("spreadAiStatus");
  statusBox.textContent = "AI 正在分析問題並排序 7 種牌陣，請稍候...";
  selectedSpread = null;
  document.getElementById("toStep3Btn").disabled = true;
  document.getElementById("spreadList").innerHTML = "";
  goToStep(2);

  const spreadsMeta = getSpreads().map((s) => `${s.id}｜${s.name}（${s.positions.length}張）：${s.description}`).join("\n");
  const systemPrompt = "你是專業塔羅占卜顧問。請依使用者問題，從 7 種牌陣中由最適合到最次要完整排序，僅回傳 JSON 陣列：[{\"id\":\"...\",\"reason\":\"簡短一句推薦理由\"}]，不要輸出其他文字。";
  const userPrompt = `問題：「${userQuestion}」\n可選牌陣：\n${spreadsMeta}`;

  try {
    const raw = await callGemini(systemPrompt, userPrompt);
    if (raw === "今日占卜量已到上限") {
      statusBox.textContent = "今日占卜量已到上限，以下顯示預設牌陣順序供你選擇。";
      recommendedSpreads = buildDefaultSpreadRanking();
      renderRecommendedSpreads(recommendedSpreads);
      return;
    }

    const match = raw.match(/\[[\s\S]*\]/);
    const parsed = match ? JSON.parse(match[0]) : null;
    if (!Array.isArray(parsed) || !parsed.length) throw new Error("格式無法解析");

    const map = new Map(getSpreads().map((s) => [s.id, s]));
    const seen = new Set();
    const ordered = [];
    parsed.forEach((item) => {
      if (item && map.has(item.id) && !seen.has(item.id)) {
        seen.add(item.id);
        const base = map.get(item.id);
        ordered.push({ ...base, rank: ordered.length + 1, reason: item.reason || base.description });
      }
    });
    getSpreads().forEach((s) => {
      if (!seen.has(s.id)) ordered.push({ ...s, rank: ordered.length + 1, reason: s.description });
    });

    statusBox.textContent = "已依你的問題完成 7 種牌陣推薦排序，請選擇最適合的牌陣。";
    recommendedSpreads = ordered;
    renderRecommendedSpreads(recommendedSpreads);
  } catch (err) {
    statusBox.textContent = "目前改以預設順序顯示 7 種牌陣（可直接選擇繼續）。";
    recommendedSpreads = buildDefaultSpreadRanking();
    renderRecommendedSpreads(recommendedSpreads);
  }
}

function updateDeckStackArtwork() {
  const backUrl = escapeCssUrl(getFallbackImage());
  document.querySelectorAll("#deckStack .stack-card").forEach((el) => {
    el.style.backgroundImage = `url('${backUrl}')`;
  });
}

function splitDeckIntoPiles(cards, cuts) {
  if (cuts <= 0) return [];
  const pilesCount = cuts + 1;
  const baseSize = Math.floor(cards.length / pilesCount);
  const remainder = cards.length % pilesCount;
  const result = [];
  let cursor = 0;
  for (let i = 0; i < pilesCount; i++) {
    const size = baseSize + (i < remainder ? 1 : 0);
    result.push(cards.slice(cursor, cursor + size));
    cursor += size;
  }
  return result;
}

function renderCutPiles() {
  const box = document.getElementById("cutPiles");
  const orderBar = document.getElementById("mergeOrderBar");
  const resetOrderBtn = document.getElementById("resetOrderBtn");
  const mergeBtn = document.getElementById("mergeAndProceedBtn");
  const badge = document.getElementById("cutCountBadge");
  if (!box || !orderBar || !resetOrderBtn || !mergeBtn || !badge) return;

  badge.textContent = cutCount === 0 ? "目前：不切牌" : `已切 ${cutCount} 刀（${cutPiles.length} 疊）`;
  const backUrl = escapeCssUrl(getFallbackImage());

  if (!cutPiles.length) {
    box.innerHTML = "";
    orderBar.textContent = "目前設定為不切牌，直接按「合牌並前往抽牌」即可。";
    resetOrderBtn.hidden = true;
    mergeBtn.disabled = isAnimatingRitual;
    return;
  }

  box.innerHTML = "";
  cutPiles.forEach((pile, idx) => {
    const orderIdx = mergeOrder.indexOf(idx);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `cut-pile-btn ${orderIdx !== -1 ? "is-ordered" : ""}`;
    btn.innerHTML = `
      <div class="cut-pile-thumb" style="background-image:url('${backUrl}')"></div>
      <span>第 ${idx + 1} 疊（${pile.length}）</span>
      <span>${orderIdx !== -1 ? `合併順位 #${orderIdx + 1}` : "點選加入順序"}</span>
    `;
    btn.addEventListener("click", () => {
      if (isAnimatingRitual || mergeOrder.includes(idx)) return;
      mergeOrder.push(idx);
      renderCutPiles();
    });
    box.appendChild(btn);
  });

  if (mergeOrder.length === 0) {
    orderBar.textContent = "請依序點擊上方各牌疊來決定合併順序（由上而下）。";
  } else if (mergeOrder.length < cutPiles.length) {
    orderBar.textContent = `目前順序：${mergeOrder.map((i) => `第${i + 1}疊`).join(" → ")}（尚餘 ${cutPiles.length - mergeOrder.length} 疊）`;
  } else {
    orderBar.textContent = `合併順序已完成：${mergeOrder.map((i) => `第${i + 1}疊`).join(" → ")}`;
  }

  resetOrderBtn.hidden = mergeOrder.length === 0;
  mergeBtn.disabled = isAnimatingRitual || mergeOrder.length !== cutPiles.length;
}

function enterStep3() {
  if (!selectedSpread) return;
  deckPool = shuffleArray(getTarotCards());
  cutCount = 0;
  cutPiles = [];
  mergeOrder = [];
  isAnimatingRitual = false;
  updateDeckStackArtwork();
  renderCutPiles();
  goToStep(3);
  playShuffleAnimation();
}

function playShuffleAnimation() {
  if (isAnimatingRitual) return;
  isAnimatingRitual = true;
  const stack = document.getElementById("deckStack");
  stack?.classList.remove("is-merging");
  stack?.classList.add("is-shuffling");
  document.getElementById("mergeAndProceedBtn").disabled = true;

  setTimeout(() => {
    stack?.classList.remove("is-shuffling");
    deckPool = shuffleArray(getTarotCards());
    if (cutCount > 0) {
      cutPiles = splitDeckIntoPiles(deckPool, cutCount);
      mergeOrder = [];
    }
    isAnimatingRitual = false;
    renderCutPiles();
  }, 1100);
}

function setCutMode(cuts) {
  if (isAnimatingRitual) return;
  cutCount = cuts;
  mergeOrder = [];
  cutPiles = cuts === 0 ? [] : splitDeckIntoPiles(deckPool, cuts);
  renderCutPiles();
}

function handleMergeAndProceed() {
  if (isAnimatingRitual) return;
  if (cutCount > 0 && mergeOrder.length !== cutPiles.length) return;

  isAnimatingRitual = true;
  document.getElementById("mergeAndProceedBtn").disabled = true;

  if (cutCount > 0) {
    deckPool = mergeOrder.flatMap((idx) => cutPiles[idx]);
  }
  deckPool = deckPool.map((card) => ({ ...card, isReversed: Math.random() < 0.35 }));
  cutPiles = [];
  renderCutPiles();

  const stage = document.getElementById("ritualStage");
  const stack = document.getElementById("deckStack");
  stage?.classList.add("is-converging");
  stack?.classList.add("is-merging");

  setTimeout(() => {
    stage?.classList.remove("is-converging");
    stack?.classList.remove("is-merging");
    isAnimatingRitual = false;
    pickedCards = [];
    renderFanBoard();
    updatePickStatus();
    goToStep(4);
  }, 900);
}

function updatePickStatus() {
  const need = selectedSpread?.positions?.length || 0;
  const done = pickedCards.length;
  const statusEl = document.getElementById("pickStatus");
  const revealBtn = document.getElementById("revealBtn");
  if (statusEl) {
    statusEl.textContent = `牌庫共 ${deckPool.length} 張・已憑直覺選取 ${done} / ${need} 張${done >= need ? "（可按下「翻牌並解讀」）" : ""}`;
  }
  if (revealBtn) revealBtn.disabled = done < need;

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
    btn.setAttribute("aria-label", `第 ${idx + 1} 張牌背`);
    btn.addEventListener("click", () => {
      if (btn.classList.contains("is-picked") || pickedCards.length >= need) return;
      const position = selectedSpread.positions[pickedCards.length];
      pickedCards.push({ position, card });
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

async function revealAndInterpret() {
  const need = selectedSpread?.positions?.length || 0;
  if (!selectedReader || pickedCards.length < need) return;
  clearRevealTimers();
  goToStep(5);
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

    cardWrap.addEventListener("click", () => {
      if (cardWrap.classList.contains("is-replaying")) return;
      cardWrap.classList.add("is-replaying");
      cardWrap.classList.remove("is-flipped");
      setTimeout(() => {
        cardWrap.classList.add("is-flipped");
        cardWrap.classList.remove("is-replaying");
      }, 420);
    });

    displayDiv.appendChild(cardWrap);
    return { cardWrap, idx };
  });

  flipElements.forEach(({ cardWrap, idx }) => {
    revealTimers.push(setTimeout(() => cardWrap.classList.add("is-flipped"), 260 + idx * 320));
  });

  const cardsDetailText = pickedCards.map((item, idx) => {
    const state = item.card.isReversed ? "逆位" : "正位";
    const keywords = item.card.isReversed ? item.card.reversed : item.card.upright;
    return `${idx + 1}. 牌位【${item.position.name}】（${item.position.meaning}）：抽到《${item.card.name_zh}》(${state})，核心牌義關鍵字：${keywords}`;
  }).join("\n");

  const cutInfo = cutCount === 0 ? "不切牌" : `切 ${cutCount} 刀`;
  const userPrompt = `占卜問題：「${userQuestion}」\n使用牌陣：${selectedSpread.name}\n切牌方式：${cutInfo}\n抽牌結果：\n${cardsDetailText}`;
  const resultEl = document.getElementById("aiReadingResult");
  resultEl.innerHTML = renderMarkdownReading("正在為您連結牌義與問題，請稍候...");

  try {
    resultEl.innerHTML = renderMarkdownReading(await callGemini(selectedReader.systemPrompt || "", userPrompt));
  } catch (err) {
    resultEl.innerHTML = renderMarkdownReading("解牌過程發生錯誤：" + err.message);
  }
}

function resetApp() {
  clearRevealTimers();
  selectedReader = null;
  selectedDeck = null;
  selectedSpread = null;
  userQuestion = "";
  recommendedSpreads = [];
  deckPool = [];
  cutCount = 0;
  cutPiles = [];
  mergeOrder = [];
  pickedCards = [];
  isAnimatingRitual = false;

  document.body.classList.remove("theme-starry", "theme-gothic", "theme-sakura", "theme-bubbles");
  document.getElementById("questionInput").value = "";
  document.getElementById("readerName").textContent = "尚未選擇占卜師";
  document.getElementById("readerTitle").textContent = "";
  document.getElementById("readerBio").textContent = "";
  document.getElementById("readerPortrait").src = withVersion(`${getBasePath()}chrisrain_normal.jpg`);
  document.getElementById("selectedDeckPreview").hidden = true;
  document.getElementById("toStep1Btn").disabled = true;
  document.getElementById("toStep3Btn").disabled = true;
  document.getElementById("revealBtn").disabled = true;
  document.getElementById("aiReadingResult").innerHTML = "";
  document.getElementById("spreadList").innerHTML = "";
  document.getElementById("fanBoard").innerHTML = "";
  document.getElementById("pickedSummary").innerHTML = "";

  renderReaders();
  renderDecks();
  goToStep(0);
}

function initApp() {
  document.getElementById("toStep1Btn")?.addEventListener("click", () => goToStep(1));
  document.getElementById("backToStep0Btn")?.addEventListener("click", () => goToStep(0));
  document.getElementById("toStep2Btn")?.addEventListener("click", analyzeQuestionAndRecommend);
  document.getElementById("backToStep1Btn")?.addEventListener("click", () => goToStep(1));
  document.getElementById("toStep3Btn")?.addEventListener("click", enterStep3);
  document.getElementById("backToStep2Btn")?.addEventListener("click", () => goToStep(2));

  document.getElementById("shuffleBtn")?.addEventListener("click", playShuffleAnimation);
  document.querySelectorAll("[data-cuts]").forEach((btn) => {
    btn.addEventListener("click", () => setCutMode(Number(btn.dataset.cuts)));
  });
  document.getElementById("resetOrderBtn")?.addEventListener("click", () => {
    mergeOrder = [];
    renderCutPiles();
  });
  document.getElementById("mergeAndProceedBtn")?.addEventListener("click", handleMergeAndProceed);

  document.getElementById("backToStep3Btn")?.addEventListener("click", () => {
    clearRevealTimers();
    goToStep(3);
  });
  document.getElementById("revealBtn")?.addEventListener("click", revealAndInterpret);
  document.getElementById("resetBtn")?.addEventListener("click", resetApp);

  renderReaders();
  renderDecks();
  goToStep(0);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
