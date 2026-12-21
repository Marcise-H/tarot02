// 已綁定你的 Cloudflare Worker 安全代理網址
const WORKER_URL = "https://tarot-api.game59667.workers.dev";

// 狀態管理
let selectedReader = READERS[0];
let selectedDeck = TAROT_DECKS[0];
let userQuestion = "";
let selectedSpread = null;
let currentDeck = [];
let cutPiles = [];
let mergeOrder = [];
let pickedCards = [];

// 預載所有占卜師雙姿態圖片，切換時零延遲
function preloadReaderImages() {
  READERS.forEach(reader => {
    const imgNormal = new Image();
    imgNormal.src = reader.avatar;
    const imgActive = new Image();
    imgActive.src = reader.avatarActive;
  });
}

// 預載 4 套牌背圖片
function preloadDeckImages() {
  TAROT_DECKS.forEach(deck => {
    const img = new Image();
    img.src = deck.image;
  });
}

// 渲染「步驟 0」占卜師選擇卡片
function renderReaders() {
  const container = document.getElementById("reader-list");
  if (!container) return;

  container.innerHTML = READERS.map(reader => `
    <div 
      class="reader-card ${reader.id === selectedReader.id ? "selected" : ""}" 
      data-reader-id="${reader.id}"
    >
      <div class="reader-card-img-wrap">
        <img src="${reader.avatar}" alt="${reader.name}" />
      </div>
      <h3>${reader.name}</h3>
      <p class="reader-title">${reader.title}</p>
      <p class="reader-desc">${reader.description}</p>
    </div>
  `).join("");

  container.querySelectorAll(".reader-card").forEach(card => {
    card.addEventListener("click", () => {
      selectReader(card.dataset.readerId);
    });
  });
}

// 切換選擇的占卜師
function selectReader(readerId) {
  const found = READERS.find(r => r.id === readerId);
  if (!found) return;
  selectedReader = found;

  document.querySelectorAll(".reader-card").forEach(card => {
    card.classList.toggle("selected", card.dataset.readerId === readerId);
  });

  setReaderPose(false);
}

// 渲染「步驟 0」牌組選擇卡片
function renderDecks() {
  const container = document.getElementById("deck-list");
  if (!container) return;

  container.innerHTML = TAROT_DECKS.map(deck => `
    <div 
      class="deck-card ${deck.id === selectedDeck.id ? "selected" : ""}" 
      data-deck-id="${deck.id}"
    >
      <div class="deck-card-preview">
        <img src="${deck.image}" alt="${deck.name}" />
      </div>
      <h4>${deck.name}</h4>
      <p>${deck.description}</p>
    </div>
  `).join("");

  container.querySelectorAll(".deck-card").forEach(card => {
    card.addEventListener("click", () => {
      selectDeck(card.dataset.deckId);
    });
  });
}

// 切換選擇的牌組
function selectDeck(deckId) {
  const found = TAROT_DECKS.find(d => d.id === deckId);
  if (!found) return;
  selectedDeck = found;

  document.querySelectorAll(".deck-card").forEach(card => {
    card.classList.toggle("selected", card.dataset.deckId === deckId);
  });
}

// 雙姿態切換：isReading = true 切換成解牌姿態；false 恢復日常姿態
function setReaderPose(isReading = false) {
  const imgEl = document.getElementById("active-reader-img");
  const nameEl = document.getElementById("active-reader-name");
  const titleEl = document.getElementById("active-reader-title");
  if (!imgEl || !selectedReader) return;

  const targetSrc = isReading ? selectedReader.avatarActive : selectedReader.avatar;
  if (imgEl.getAttribute("src") !== targetSrc) {
    imgEl.classList.add("switching");
    setTimeout(() => {
      imgEl.src = targetSrc;
      imgEl.alt = `${selectedReader.name}（${isReading ? "解牌姿態" : "日常姿態"}）`;
      imgEl.classList.remove("switching");
    }, 180);
  }

  if (nameEl) nameEl.textContent = selectedReader.name;
  if (titleEl) titleEl.textContent = selectedReader.title;
}

// 頁面載入時初始化
document.addEventListener("DOMContentLoaded", () => {
  preloadReaderImages();
  preloadDeckImages();
  renderReaders();
  renderDecks();
  setReaderPose(false);
});

// 清理模型可能回傳的 Markdown 程式碼區塊標記
function cleanJsonText(rawText) {
  return rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
}

// 透過 Cloudflare Worker 呼叫 Gemini API（附帶 25 秒逾時中斷保護）
async function callGemini(systemPrompt, userPrompt, responseSchema = null) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 25000);

  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ systemPrompt, userPrompt, responseSchema }),
      signal: controller.signal
    });
    clearTimeout(timeoutId);

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `伺服器回傳錯誤 (${res.status})，請稍後再試。`);
    }
    return data.text;
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === "AbortError") {
      throw new Error("連線逾時（超過 25 秒未回應），請檢查網路或重新點擊按鈕。");
    }
    throw err;
  }
}

// 步驟 1 -> 步驟 2：AI 推薦牌陣
document.getElementById("recommendBtn").addEventListener("click", async () => {
  userQuestion = document.getElementById("questionInput").value.trim();
  if (!userQuestion) return alert("請先輸入你想占卜的問題！");

  const btn = document.getElementById("recommendBtn");
  btn.disabled = true;
  btn.textContent = "AI 正在分析問題並挑選牌陣...";

  const spreadListText = TAROT_SPREADS.map(
    s => `- ID: "${s.id}", 名稱: "${s.name}", 張數: ${s.cardCount}, 說明: ${s.description}`
  ).join("\n");

  const systemPrompt = `你是一位專業塔羅占卜顧問。請根據使用者的問題，從下方提供的牌陣清單中評估並推薦最適合的牌陣（全部列出並依適合度排序，最推薦的放第一個），同時分析每個牌陣針對此問題的優點與缺點。
只能使用清單內的 spread_id，並嚴格只輸出合法的 JSON 物件，不要加任何額外文字，格式如下：
{
  "overall_advice": "給使用者的簡短選陣建議",
  "recommendations": [
    {
      "spread_id": "清單內的ID",
      "pros": "此牌陣適合這個問題的優點",
      "cons": "此牌陣針對這個問題的限制或缺點"
    }
  ]
}`;

  const userPrompt = `使用者問題：「${userQuestion}」\n\n可用牌陣清單：\n${spreadListText}`;

  const schema = {
    type: "OBJECT",
    properties: {
      overall_advice: { type: "STRING", description: "給使用者的簡短選陣建議" },
      recommendations: {
        type: "ARRAY",
        items: {
          type: "OBJECT",
          properties: {
            spread_id: { type: "STRING" },
            pros: { type: "STRING", description: "此牌陣適合這個問題的優點" },
            cons: { type: "STRING", description: "此牌陣針對這個問題的限制或缺點" }
          },
          required: ["spread_id", "pros", "cons"]
        }
      }
    },
    required: ["overall_advice", "recommendations"]
  };

  try {
    const rawText = await callGemini(systemPrompt, userPrompt, schema);
    const result = JSON.parse(cleanJsonText(rawText));
    renderSpreadOptions(result);
    const stepReader = document.getElementById("step-reader");
    if (stepReader) stepReader.classList.add("hidden");
    switchStep("step1", "step2");
  } catch (err) {
    alert("推薦牌陣時發生錯誤：\n" + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "請 AI 推薦適合的牌陣";
  }
});

function renderSpreadOptions(aiResult) {
  document.getElementById("aiRecommendReason").textContent = "💡 AI 顧問建議：" + aiResult.overall_advice;
  const container = document.getElementById("spreadOptions");
  container.innerHTML = "";

  aiResult.recommendations.forEach((rec, idx) => {
    const spread = TAROT_SPREADS.find(s => s.id === rec.spread_id);
    if (!spread) return;

    const div = document.createElement("div");
    div.className = "spread-item";
    div.innerHTML = `
      <div>
        <h3>${idx === 0 ? "⭐ 首選推薦：" : ""}${spread.name}（抽 ${spread.cardCount} 張）</h3>
        <div class="pros-cons">
          <p><strong>✅ 優點：</strong>${rec.pros}</p>
          <p><strong>⚠️ 缺點：</strong>${rec.cons}</p>
        </div>
      </div>
      <button class="btn-primary" onclick="selectSpread('${spread.id}')">選擇此牌陣</button>
    `;
    container.appendChild(div);
  });
}

// 步驟 2 -> 步驟 3：選定牌陣並執行洗牌
function selectSpread(spreadId) {
  selectedSpread = TAROT_SPREADS.find(s => s.id === spreadId);
  shuffleDeck();
  switchStep("step2", "step3");
}

function shuffleDeck() {
  const deck = TAROT_CARDS.map(card => ({
    ...card,
    isReversed: Math.random() < 0.5
  }));
  // Fisher-Yates 洗牌演算法
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  currentDeck = deck;
}

// 切牌與牌疊排序邏輯
function cutDeck(cuts) {
  if (cuts === 0) {
    goToSpreadCards();
    return;
  }

  const total = currentDeck.length;
  const cutPoints = new Set();
  while (cutPoints.size < cuts) {
    const pt = Math.floor(Math.random() * (total - 1)) + 1;
    cutPoints.add(pt);
  }
  const sortedPoints = [0, ...Array.from(cutPoints).sort((a, b) => a - b), total];

  cutPiles = [];
  for (let i = 0; i < sortedPoints.length - 1; i++) {
    cutPiles.push(currentDeck.slice(sortedPoints[i], sortedPoints[i + 1]));
  }

  mergeOrder = [];
  renderPiles();
  document.getElementById("reorderArea").classList.remove("hidden");
}

function renderPiles() {
  const container = document.getElementById("pilesContainer");
  container.innerHTML = "";

  cutPiles.forEach((pile, index) => {
    const orderIdx = mergeOrder.indexOf(index);
    const isSelected = orderIdx !== -1;

    const div = document.createElement("div");
    div.className = `pile-card ${isSelected ? "selected" : ""}`;
    div.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.35), rgba(0,0,0,0.35)), url('${selectedDeck.image}')`;
    div.innerHTML = `
      ${isSelected ? `<span class="pile-badge">${orderIdx + 1}</span>` : ""}
      <strong>第 ${index + 1} 疊</strong>
      <span>(${pile.length} 張)</span>
    `;
    div.onclick = () => togglePileOrder(index);
    container.appendChild(div);
  });

  const confirmBtn = document.getElementById("confirmMergeBtn");
  confirmBtn.disabled = mergeOrder.length !== cutPiles.length;
}

function togglePileOrder(pileIndex) {
  const pos = mergeOrder.indexOf(pileIndex);
  if (pos !== -1) {
    mergeOrder.splice(pos, 1);
  } else {
    mergeOrder.push(pileIndex);
  }
  renderPiles();
}

document.getElementById("confirmMergeBtn").addEventListener("click", () => {
  let merged = [];
  mergeOrder.forEach(pileIdx => {
    merged = merged.concat(cutPiles[pileIdx]);
  });
  currentDeck = merged;
  goToSpreadCards();
});

// 步驟 3 -> 步驟 4：攤牌抽牌（動態套用選定的牌背圖）
function goToSpreadCards() {
  pickedCards = [];
  const needed = selectedSpread.cardCount;
  document.getElementById("neededCount").textContent = needed;
  document.getElementById("neededCountSub").textContent = needed;
  document.getElementById("pickedCount").textContent = 0;

  const spreadDiv = document.getElementById("deckSpread");
  spreadDiv.innerHTML = "";

  currentDeck.forEach((card, index) => {
    const cardEl = document.createElement("div");
    cardEl.className = "card-back";
    cardEl.style.backgroundImage = `url('${selectedDeck.image}')`;
    cardEl.onclick = () => pickCard(index, cardEl);
    spreadDiv.appendChild(cardEl);
  });

  switchStep("step3", "step4");
}

function pickCard(deckIndex, element) {
  if (element.classList.contains("picked")) return;
  if (pickedCards.length >= selectedSpread.cardCount) return;

  element.classList.add("picked");
  const positionInfo = selectedSpread.positions[pickedCards.length];
  pickedCards.push({
    position: positionInfo,
    card: currentDeck[deckIndex]
  });

  document.getElementById("pickedCount").textContent = pickedCards.length;

  if (pickedCards.length === selectedSpread.cardCount) {
    setTimeout(revealAndInterpret, 400);
  }
}

// 步驟 4 -> 步驟 5：翻牌、切換解牌姿態並呼叫 AI 解讀
async function revealAndInterpret() {
  switchStep("step4", "step5");
  setReaderPose(true);

  const displayDiv = document.getElementById("drawnCardsDisplay");
  displayDiv.innerHTML = "";

  pickedCards.forEach(item => {
    const orientationText = item.card.isReversed ? "逆位 (Reversed)" : "正位 (Upright)";
    const orientationClass = item.card.isReversed ? "orientation-rev" : "orientation-up";
    const div = document.createElement("div");
    div.className = "result-card";
    div.innerHTML = `
      <span class="pos-tag">${item.position.name}</span>
      <h3 style="margin:10px 0 4px;">${item.card.name_zh}</h3>
      <p style="margin:0;font-size:0.85rem;color:#a99ec9;">${item.card.name_en}</p>
      <p class="${orientationClass}" style="margin:8px 0;">${orientationText}</p>
    `;
    displayDiv.appendChild(div);
  });

  const cardsDetailText = pickedCards.map((item, idx) => {
    const state = item.card.isReversed ? "逆位" : "正位";
    const keywords = item.card.isReversed ? item.card.reversed : item.card.upright;
    return `${idx + 1}. 牌位【${item.position.name}】（${item.position.meaning}）：抽到《${item.card.name_zh}》(${state})，核心牌義關鍵字：${keywords}`;
  }).join("\n");

  const systemPrompt = selectedReader.systemPrompt;

  const userPrompt = `占卜問題：「${userQuestion}」
使用牌陣：${selectedSpread.name}
抽牌結果：
${cardsDetailText}`;

  try {
    const readingText = await callGemini(systemPrompt, userPrompt);
    document.getElementById("aiReadingResult").textContent = readingText;
  } catch (err) {
    document.getElementById("aiReadingResult").textContent = "解牌過程發生錯誤：" + err.message;
  }
}

function switchStep(hideId, showId) {
  document.getElementById(hideId).classList.add("hidden");
  document.getElementById(showId).classList.remove("hidden");
}
