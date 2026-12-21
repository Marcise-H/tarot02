const CARD_BASE_PATH = "images/";

const RANK_LABELS = {
  1: "王牌",
  2: "二",
  3: "三",
  4: "四",
  5: "五",
  6: "六",
  7: "七",
  8: "八",
  9: "九",
  10: "十",
  page: "侍從",
  knight: "騎士",
  queen: "王后",
  king: "國王"
};

const READERS = [
  {
    id: "chrisrain",
    name: "クリスレイン",
    title: "星象與心理洞察占卜師",
    bio: "擅長把牌面象徵轉化為可執行的行動建議，語氣沉穩直接。",
    normalImage: `${CARD_BASE_PATH}chrisrain_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}chrisrain_active.jpg`,
    systemPrompt: "你是一位沉穩且具洞察力的塔羅占卜師，請用繁體中文整合牌位與正逆位給出清晰解牌。"
  },
  {
    id: "sitaqin",
    name: "西塔ミコト",
    title: "暗夜與原型解碼占卜師",
    bio: "專注於潛意識盲點、關係張力與轉折期的深層提醒。",
    normalImage: `${CARD_BASE_PATH}sitaqin_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}sitaqin_active.jpg`,
    systemPrompt: "你是一位擅長原型與潛意識分析的塔羅占卜師，請用繁體中文剖析核心衝突與轉機。"
  },
  {
    id: "kurumi",
    name: "石川クルミ",
    title: "溫柔儀式感占卜師",
    bio: "以柔和節奏陪伴提問者梳理情緒，適合迷惘與自我對話。",
    normalImage: `${CARD_BASE_PATH}kurumi_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}kurumi_active.jpg`,
    systemPrompt: "你是一位溫暖細膩的塔羅占卜師，請用繁體中文給出溫和且有方向的解讀。"
  }
];

const DECKS = [
  {
    id: "starry",
    name: "星夜秘儀牌組",
    themeClass: "theme-starry",
    image: `${CARD_BASE_PATH}deck_starry.jpg`
  },
  {
    id: "gothic",
    name: "哥德暗影牌組",
    themeClass: "theme-gothic",
    image: `${CARD_BASE_PATH}deck_gothic.jpg`
  },
  {
    id: "sakura",
    name: "櫻霧夢境牌組",
    themeClass: "theme-sakura",
    image: `${CARD_BASE_PATH}deck_sakura.jpg`
  },
  {
    id: "bubbles",
    name: "深海泡影牌組",
    themeClass: "theme-bubbles",
    image: `${CARD_BASE_PATH}deck_bubbles.jpg`
  }
];

const SPREADS = [
  {
    id: "single",
    name: "單張指引",
    category: "日常",
    description: "快速聚焦當下最核心的提醒與能量。",
    positions: [
      { name: "核心指引", meaning: "當下最關鍵的提醒" }
    ]
  },
  {
    id: "three-card",
    name: "時間之流（三張）",
    category: "時間軸",
    description: "檢視事件起因、現況焦點與發展趨勢。",
    positions: [
      { name: "過去", meaning: "起因與背景" },
      { name: "現在", meaning: "現況與焦點" },
      { name: "未來", meaning: "發展趨勢" }
    ]
  },
  {
    id: "mind-body-spirit",
    name: "身心靈牌陣（三張）",
    category: "自我",
    description: "同步盤點思考邏輯、情緒狀態與實際行動。",
    positions: [
      { name: "心智", meaning: "想法與判斷" },
      { name: "情感", meaning: "狀態與感受" },
      { name: "行動", meaning: "下一步方向" }
    ]
  },
  {
    id: "relationship",
    name: "關係現況（三張）",
    category: "感情",
    description: "釐清雙方立場與互動張力的核心。",
    positions: [
      { name: "你的立場", meaning: "你目前的態度與期待" },
      { name: "對方立場", meaning: "對方的狀態與反應" },
      { name: "互動核心", meaning: "兩人之間的關鍵課題" }
    ]
  },
  {
    id: "four-elements",
    name: "四象局勢拆解（四張）",
    category: "綜合",
    description: "從外在環境、內在狀態、盲點與行動四個維度切入。",
    positions: [
      { name: "外在環境", meaning: "客觀條件與周圍局勢" },
      { name: "內在狀態", meaning: "當事人的心理與能量" },
      { name: "阻礙或盲點", meaning: "容易忽略的卡點" },
      { name: "建議行動", meaning: "最務實的切入做法" }
    ]
  },
  {
    id: "choice-five",
    name: "二擇一牌陣（五張）",
    category: "抉擇",
    description: "比較兩條路線的發展過程與潛在結果。",
    positions: [
      { name: "現況", meaning: "做決定前的起點" },
      { name: "選項 A 發展", meaning: "走第一條路的過程與變數" },
      { name: "選項 A 結果", meaning: "第一條路帶來的收穫或代價" },
      { name: "選項 B 發展", meaning: "走第二條路的過程與變數" },
      { name: "選項 B 結果", meaning: "第二條路帶來的收穫或代價" }
    ]
  },
  {
    id: "love-dynamics",
    name: "感情發展觀察（五張）",
    category: "感情",
    description: "適合曖昧、伴侶磨合或關係停滯期的深度檢視。",
    positions: [
      { name: "我的心態", meaning: "你真正渴望與害怕的事" },
      { name: "對方心態", meaning: "對方目前的投入與保留" },
      { name: "現況連結", meaning: "關係目前的真實溫度" },
      { name: "潛在阻礙", meaning: "溝通落差或外在干擾" },
      { name: "未來走向", meaning: "顺應現況後的演變方向" }
    ]
  },
  {
    id: "career-roadmap",
    name: "事業與專案推進（五張）",
    category: "事業",
    description: "評估計畫可行性、優勢、風險與階段成果。",
    positions: [
      { name: "目標定位", meaning: "核心價值與切入點" },
      { name: "目前優勢", meaning: "可放大的能力或資源" },
      { name: "瓶頸風險", meaning: "需要提前控管的隱憂" },
      { name: "關鍵助力", meaning: "可借力的人事物或工具" },
      { name: "階段成果", meaning: "近期可預期的產出" }
    ]
  },
  {
    id: "blindspot-six",
    name: "決策盲點與轉機（六張）",
    category: "抉擇",
    description: "拆解表象與動機，找出翻盤或破局的切口。",
    positions: [
      { name: "表面問題", meaning: "目前最顯眼的困擾" },
      { name: "深層動機", meaning: "驅動選擇的真實渴望" },
      { name: "隱藏變數", meaning: "尚未浮現的條件" },
      { name: "過去影響", meaning: "歷史慣性帶來的牽制" },
      { name: "可行策略", meaning: "調整節奏的具體方案" },
      { name: "最終收穫", meaning: "走完流程後的核心轉化" }
    ]
  },
  {
    id: "celtic-cross-10",
    name: "凱爾特十字（十張）",
    category: "深度",
    description: "全面剖析事件結構、內外張力與長線結果。",
    positions: [
      { name: "核心現況", meaning: "事件當下的主軸" },
      { name: "衝突與挑戰", meaning: "交叉施壓的阻力或助力" },
      { name: "潛意識根基", meaning: "尚未意識到的底層邏輯" },
      { name: "近期過去", meaning: "剛結束或仍在發酵的因" },
      { name: "可能頂點", meaning: "最理想或最顯著的目標" },
      { name: "近期未來", meaning: "接下來即將發生的推進" },
      { name: "自我態度", meaning: "提問者面對局勢的姿態" },
      { name: "環境影響", meaning: "他人、制度或大環境作用" },
      { name: "希望與恐懼", meaning: "期待與擔憂的交織" },
      { name: "總結結果", meaning: "綜合所有牌位後的收束" }
    ]
  }
];

const MAJOR_NAMES = [
  ["愚者", "The Fool"],
  ["魔術師", "The Magician"],
  ["女祭司", "The High Priestess"],
  ["皇后", "The Empress"],
  ["皇帝", "The Emperor"],
  ["教皇", "The Hierophant"],
  ["戀人", "The Lovers"],
  ["戰車", "The Chariot"],
  ["力量", "Strength"],
  ["隱者", "The Hermit"],
  ["命運之輪", "Wheel of Fortune"],
  ["正義", "Justice"],
  ["倒吊人", "The Hanged Man"],
  ["死神", "Death"],
  ["節制", "Temperance"],
  ["惡魔", "The Devil"],
  ["高塔", "The Tower"],
  ["星星", "The Star"],
  ["月亮", "The Moon"],
  ["太陽", "The Sun"],
  ["審判", "Judgement"],
  ["世界", "The World"]
];

const SUITS = [
  { key: "wands", zh: "權杖", en: "Wands" },
  { key: "cups", zh: "聖杯", en: "Cups" },
  { key: "swords", zh: "寶劍", en: "Swords" },
  { key: "pentacles", zh: "錢幣", en: "Pentacles" }
];

const RANKS = [
  { key: "1", zh: "王牌", en: "Ace" },
  { key: "2", zh: "二", en: "Two" },
  { key: "3", zh: "三", en: "Three" },
  { key: "4", zh: "四", en: "Four" },
  { key: "5", zh: "五", en: "Five" },
  { key: "6", zh: "六", en: "Six" },
  { key: "7", zh: "七", en: "Seven" },
  { key: "8", zh: "八", en: "Eight" },
  { key: "9", zh: "九", en: "Nine" },
  { key: "10", zh: "十", en: "Ten" },
  { key: "page", zh: "侍從", en: "Page" },
  { key: "knight", zh: "騎士", en: "Knight" },
  { key: "queen", zh: "王后", en: "Queen" },
  { key: "king", zh: "國王", en: "King" }
];

function buildTarotDeck() {
  const cards = MAJOR_NAMES.map(([name_zh, name_en], id) => ({
    id,
    arcana: "major",
    name_zh,
    name_en,
    upright: `${name_zh}核心能量、開展與覺察`,
    reversed: `${name_zh}受阻、內耗或需重新校準`
  }));

  let nextId = cards.length;
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      const name_zh = `${suit.zh}${rank.zh}`;
      const name_en = `${rank.en} of ${suit.en}`;
      cards.push({
        id: nextId++,
        arcana: "minor",
        suit: suit.key,
        suit_zh: suit.zh,
        rank: rank.key,
        rank_zh: rank.zh,
        name_zh,
        name_en,
        upright: `${name_zh}順行、推進與資源到位`,
        reversed: `${name_zh}逆行、延遲或過度執著`
      });
    }
  }
  return cards;
}

const TAROT_CARDS = buildTarotDeck();

function getCardImagePath(card) {
  if (!card) return encodeURI(`${CARD_BASE_PATH}deck_starry.jpg`);

  if (card.arcana === "major" && typeof card.id === "number" && card.id >= 0 && card.id <= 21) {
    return encodeURI(`${CARD_BASE_PATH}${card.id}.jpg`);
  }

  const rankLabel = RANK_LABELS[String(card.rank ?? "").toLowerCase()] || card.rank_zh || "";
  if (card.suit_zh && rankLabel) {
    return encodeURI(`${CARD_BASE_PATH}${card.suit_zh}${rankLabel}.jpg`);
  }

  return encodeURI(`${CARD_BASE_PATH}deck_starry.jpg`);
}
