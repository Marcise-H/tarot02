// 已綁定你的 Cloudflare Worker 安全代理網址
const WORKER_URL = "https://tarot-api.game59667.workers.dev";

// 狀態管理
let userQuestion = "";
let selectedSpread = null;
let currentDeck = [];
let cutPiles = [];
let mergeOrder = [];
let pickedCards = [];

// 清理模型可能回傳的 Markdown 程式碼區塊標記（例如 ```json ... ```）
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
    div.innerHTML = `
      ${isSelected ? `<span class="pile-badge">${orderIdx + 1}</span>` : ""}
      <strong>第 ${index + 1} 疊</strong>
      <span style="font-size:0.85rem;color:#a99ec9;">(${pile.length} 張)</span>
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

// 步驟 3 -> 步驟 4：攤牌抽牌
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
    cardEl.textContent = "✦";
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

// 步驟 4 -> 步驟 5：翻牌並呼叫 AI 解讀
async function revealAndInterpret() {
  switchStep("step4", "step5");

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

  const systemPrompt = `你是一位溫暖、洞察力敏銳且富有同理心的專業塔羅占卜師。
請嚴格遵守以下規則進行解讀：
1. 只能根據使用者抽出的牌、正逆位狀態與對應牌位進行解析，絕對不可提及未抽出的牌。
2. 逐一針對每個牌位，明確點出「牌位名稱」、「牌名」與「正逆位」，結合使用者問題深入剖析。
3. 最後提供一段「整體牌面總結與具體行動建議」。
4. 全程使用流暢、自然的繁體中文與 Markdown 條列排版。`;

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