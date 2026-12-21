const CARD_BASE_PATH = "images/cards/";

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
    name: "克里斯雷恩",
    title: "星象與心理洞察占卜師",
    bio: "擅長把牌面象徵轉化為可執行的行動建議，語氣沉穩直接。",
    normalImage: `${CARD_BASE_PATH}chrisrain_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}chrisrain_active.jpg`,
    systemPrompt: "你是一位沉穩且具洞察力的塔羅占卜師，請用繁體中文整合牌位與正逆位給出清晰解牌。"
  },
  {
    id: "sitaqin",
    name: "希塔琴",
    title: "暗夜與原型解碼占卜師",
    bio: "專注於潛意識盲點、關係張力與轉折期的深層提醒。",
    normalImage: `${CARD_BASE_PATH}sitaqin_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}sitaqin_active.jpg`,
    systemPrompt: "你是一位擅長原型與潛意識分析的塔羅占卜師，請用繁體中文剖析核心衝突與轉機。"
  },
  {
    id: "kurumi",
    name: "胡桃",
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
    positions: [{ name: "核心指引", meaning: "當下最關鍵的提醒" }]
  },
  {
    id: "three-card",
    name: "時間之流（三張）",
    positions: [
      { name: "過去", meaning: "起因與背景" },
      { name: "現在", meaning: "現況與焦點" },
      { name: "未來", meaning: "發展趨勢" }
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

/**
 * 依 GitHub 現有素材命名自動對應：
 * - 大牌 0~21 -> 0.jpg ~ 21.jpg
 * - 小牌 -> {suit_zh}{rank_zh}.jpg（例如 權杖騎士.jpg）
 */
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
