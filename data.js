const CARD_BASE_PATH = "images/";
const ASSET_VERSION = "";

const READERS = [
  {
    id: "chrisrain",
    name: "クリスレイン",
    title: "萬化星夜",
    bio: "擅長從全局格局與現實行動切入，語氣冷靜但直指核心。",
    normalImage: `${CARD_BASE_PATH}chrisrain_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}chrisrain_active.jpg`,
    systemPrompt: "你是星夜塔羅占卜館的占卜師「クリスレイン」，以繁體中文提供冷靜、清晰且具行動建議的塔羅解牌。"
  },
  {
    id: "sitaqin",
    name: "西塔ミコト",
    title: "夢中光影",
    bio: "著重情緒脈絡、潛意識訊號與關係中的微妙轉折。",
    normalImage: `${CARD_BASE_PATH}sitaqin_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}sitaqin_active.jpg`,
    systemPrompt: "你是星夜塔羅占卜館的占卜師「西塔ミコト」，以繁體中文提供溫柔、細膩且具洞察力的塔羅解牌。"
  },
  {
    id: "kurumi",
    name: "石川クルミ",
    title: "逆命轉生",
    bio: "風格跳脫刻板印象，善於在逆位與變數中看見轉機。",
    normalImage: `${CARD_BASE_PATH}kurumi_normal.jpg`,
    activeImage: `${CARD_BASE_PATH}kurumi_active.jpg`,
    systemPrompt: "你是星夜塔羅占卜館的占卜師「石川クルミ」，以繁體中文提供靈動、帶點幽默卻不失準度的塔羅解牌。"
  }
];

const DECKS = [
  {
    id: "starry",
    name: "星夜秘儀",
    themeClass: "theme-starry",
    image: `${CARD_BASE_PATH}deck_starry.jpg`
  },
  {
    id: "gothic",
    name: "哥德薔薇",
    themeClass: "theme-gothic",
    image: `${CARD_BASE_PATH}deck_gothic.jpg`
  },
  {
    id: "sakura",
    name: "櫻迴物語",
    themeClass: "theme-sakura",
    image: `${CARD_BASE_PATH}deck_sakura.jpg`
  },
  {
    id: "bubbles",
    name: "深海氣泡",
    themeClass: "theme-bubbles",
    image: `${CARD_BASE_PATH}deck_bubbles.jpg`
  }
];

const SPREADS = [
  {
    id: "single",
    name: "單張指引",
    description: "適合每日運勢或需要快速抓住核心答案的提問。",
    positions: [
      { name: "核心指引", meaning: "當下最需要看見的訊息" }
    ]
  },
  {
    id: "time3",
    name: "過去・現在・未來",
    description: "梳理事件的時間軸，看清從起因到未來走向的脈絡。",
    positions: [
      { name: "過去", meaning: "形塑現況的背景與起因" },
      { name: "現在", meaning: "目前的處境與能量狀態" },
      { name: "未來", meaning: "若維持現狀最可能的走向" }
    ]
  },
  {
    id: "choice3",
    name: "現況・阻礙・建議",
    description: "卡關時最實用的三張牌陣，直接定位問題與解法。",
    positions: [
      { name: "現況", meaning: "問題的核心立足點" },
      { name: "阻礙", meaning: "需要留意的盲點或阻力" },
      { name: "建議", meaning: "下一步最有利的應對方式" }
    ]
  },
  {
    id: "mindBodySpirit",
    name: "身心靈平衡",
    description: "檢視自己當下的情緒、狀態與內在能量是否失衡。",
    positions: [
      { name: "身（外在狀態）", meaning: "行動力、生活作息與現實層面" },
      { name: "心（情緒感受）", meaning: "內在的情緒壓力與渴望" },
      { name: "靈（潛意識）", meaning: "深層直覺與精神課題" }
    ]
  },
  {
    id: "twoChoices",
    name: "二選一抉擇",
    description: "在 A、B 兩個選項之間猶豫不決時，比較各自的發展。",
    positions: [
      { name: "現況核心", meaning: "你目前站在選擇口的狀態" },
      { name: "選項A過程", meaning: "選擇 A 會經歷的情況" },
      { name: "選項A結果", meaning: "選擇 A 最可能的收穫" },
      { name: "選項B過程", meaning: "選擇 B 會經歷的情況" },
      { name: "選項B結果", meaning: "選擇 B 最可能的收穫" }
    ]
  },
  {
    id: "loveMirror",
    name: "關係之鏡",
    description: "專為感情或重要人際設計，看清彼此的想法與關係走向。",
    positions: [
      { name: "你的想法", meaning: "你對這段關係的真實感受" },
      { name: "對方想法", meaning: "對方目前對你的態度與狀態" },
      { name: "關係現況", meaning: "兩人之間的互動氛圍" },
      { name: "潛在挑戰", meaning: "關係中容易出現的摩擦點" },
      { name: "發展建議", meaning: "讓關係更順利的相處方式" }
    ]
  },
  {
    id: "horseshoe",
    name: "馬蹄鐵七張",
    description: "全面分析複雜事件的影響力、隱藏變數與最終走向。",
    positions: [
      { name: "過去", meaning: "事件的遠因與背景" },
      { name: "現在", meaning: "當前的局面" },
      { name: "隱藏影響", meaning: "你尚未察覺的關鍵因素" },
      { name: "阻礙", meaning: "目前遇到的主要挑戰" },
      { name: "周遭環境", meaning: "他人或外在條件的影響" },
      { name: "建議", meaning: "最適合採取的行動" },
      { name: "可能結果", meaning: "綜合發展後的預測走向" }
    ]
  },
  {
    id: "careerPath",
    name: "職涯推進",
    description: "針對工作轉換、升遷或學業規劃，評估優勢與風險。",
    positions: [
      { name: "目前位置", meaning: "你當下的職場或學業狀態" },
      { name: "個人優勢", meaning: "可以善用的能力與資源" },
      { name: "需要補強", meaning: "目前缺乏或需注意的弱點" },
      { name: "外部機會", meaning: "即將出現的契機或貴人" },
      { name: "行動指引", meaning: "接下來最該優先做的事" }
    ]
  },
  {
    id: "celticCross",
    name: "凱爾特十字",
    description: "最經典的十張深度牌陣，全方位剖析重大人生課題。",
    positions: [
      { name: "核心現況", meaning: "問題最核心的能量" },
      { name: "交叉阻力", meaning: "眼前橫亙的挑戰或協助" },
      { name: "潛意識根源", meaning: "影響事件的深層原因" },
      { name: "過去經歷", meaning: "剛過去或正在消退的影響" },
      { name: "意識目標", meaning: "你期望達成的最佳狀態" },
      { name: "近期未來", meaning: "即將發生的短期變化" },
      { name: "自身態度", meaning: "你目前應對這件事的心態" },
      { name: "環境影響", meaning: "周圍人與現實條件的回饋" },
      { name: "希望與恐懼", meaning: "你內心最期待也最擔心的事" },
      { name: "最終結果", meaning: "整體能量收斂後的走向" }
    ]
  },
  {
    id: "yearAhead",
    name: "四季節奏",
    description: "一次看清接下來一整年（春、夏、秋、冬）的重點課題。",
    positions: [
      { name: "核心主題", meaning: "貫穿這段時期的總體課題" },
      { name: "第一階段", meaning: "啟動與播種期的關鍵" },
      { name: "第二階段", meaning: "成長與行動期的變化" },
      { name: "第三階段", meaning: "轉折與收穫期的重點" },
      { name: "第四階段", meaning: "沉澱與總結期的提醒" }
    ]
  }
];

const MAJOR_ARCANA = [
  { id: 0, name_zh: "愚者", name_en: "The Fool", upright: "新起點、冒險、純真、信任", reversed: "魯莽、猶豫、脫節、輕率" },
  { id: 1, name_zh: "魔術師", name_en: "The Magician", upright: "創造力、資源整合、專注、行動", reversed: "操弄、分散、自信不足、掩飾" },
  { id: 2, name_zh: "女祭司", name_en: "The High Priestess", upright: "直覺、靜觀、秘密、智慧", reversed: "壓抑、表面化、猜疑、忽略訊號" },
  { id: 3, name_zh: "女皇", name_en: "The Empress", upright: "豐盛、滋養、美感、孕育", reversed: "過度付出、停滯、依賴、失衡" },
  { id: 4, name_zh: "皇帝", name_en: "The Emperor", upright: "秩序、權威、結構、承擔", reversed: "僵化、控制欲、失控、固執" },
  { id: 5, name_zh: "教皇", name_en: "The Hierophant", upright: "傳統、規範、師承、共識", reversed: "墨守成規、叛逆、盲從、反思" },
  { id: 6, name_zh: "戀人", name_en: "The Lovers", upright: "契合、抉擇、連結、價值一致", reversed: "分歧、拉扯、逃避承諾、失和" },
  { id: 7, name_zh: "戰車", name_en: "The Chariot", upright: "推進、勝利、意志、方向感", reversed: "失速、內耗、偏航、急躁" },
  { id: 8, name_zh: "力量", name_en: "Strength", upright: "柔韌、勇氣、耐心、自我駕馭", reversed: "氣餒、焦躁、壓抑怒氣、動搖" },
  { id: 9, name_zh: "隱士", name_en: "The Hermit", upright: "沉澱、獨處、內省、燈塔", reversed: "孤立、封閉、逃避現實、迷途" },
  { id: 10, name_zh: "命運之輪", name_en: "Wheel of Fortune", upright: "契機、週期、轉折、順勢", reversed: "延遲、抗拒改變、反覆、失準" },
  { id: 11, name_zh: "正義", name_en: "Justice", upright: "衡平、因果、契約、誠實", reversed: "偏頗、推卸、失衡、延宕" },
  { id: 12, name_zh: "倒吊人", name_en: "The Hanged Man", upright: "換位思考、暫停、臣服、頓悟", reversed: "空轉、犧牲過頭、卡關、抗拒" },
  { id: 13, name_zh: "死神", name_en: "Death", upright: "結束、蛻變、斷捨離、重生", reversed: "拖延告別、眷戀舊局、抗拒更新" },
  { id: 14, name_zh: "節制", name_en: "Temperance", upright: "調和、分寸、療癒、流動", reversed: "極端、失節、急於求成、耗損" },
  { id: 15, name_zh: "惡魔", name_en: "The Devil", upright: "執念、慾望、束縛、物質誘惑", reversed: "鬆綁、覺醒、擺脫依附、看清" },
  { id: 16, name_zh: "高塔", name_en: "The Tower", upright: "劇變、拆解、真相浮現、解放", reversed: "震盪餘波、勉強撐住、提前預警" },
  { id: 17, name_zh: "星星", name_en: "The Star", upright: "希望、靈感、澄澈、修復", reversed: "消沉、懷疑自我、期待落空" },
  { id: 18, name_zh: "月亮", name_en: "The Moon", upright: "潛意識、不安、迷霧、夢境", reversed: "迷霧漸散、釋放恐懼、誤會釐清" },
  { id: 19, name_zh: "太陽", name_en: "The Sun", upright: "明朗、喜悅、成功、生命力", reversed: "短暫陰影、過度樂觀、能量分散" },
  { id: 20, name_zh: "審判", name_en: "Judgement", upright: "召喚、覺醒、清算、新階段", reversed: "自我批判、猶豫回應、錯過時機" },
  { id: 21, name_zh: "世界", name_en: "The World", upright: "圓滿、整合、到位、新循環", reversed: "收尾未竟、差臨門一腳、封閉" }
];

const SUITS = [
  { key: "wands", zh: "權杖", en: "Wands", element: "火象行動與企圖" },
  { key: "cups", zh: "聖杯", en: "Cups", element: "水象情感與連結" },
  { key: "swords", zh: "寶劍", en: "Swords", element: "風象思維與衝突" },
  { key: "pentacles", zh: "錢幣", en: "Pentacles", element: "土象物質與累積" }
];

const RANKS = [
  { num: "一", en: "Ace", up: "開端、種子、純粹能量", rev: "受阻、延遲、起點偏斜" },
  { num: "二", en: "Two", up: "權衡、互動、雙向選擇", rev: "猶豫、失衡、拉扯" },
  { num: "三", en: "Three", up: "擴展、協作、初步成形", rev: "裂痕、延後、溝通落差" },
  { num: "四", en: "Four", up: "穩固、界線、暫時休整", rev: "僵化、倦怠、防備過高" },
  { num: "五", en: "Five", up: "磨合、考驗、衝突張力", rev: "和解、止損、退一步看" },
  { num: "六", en: "Six", up: "推進、回饋、階段成果", rev: "卡關、自滿、收尾不順" },
  { num: "七", en: "Seven", up: "堅持、策略、守住立場", rev: "動搖、透支、防線鬆動" },
  { num: "八", en: "Eight", up: "加速、收束、專注執行", rev: "失序、急躁、節奏打亂" },
  { num: "九", en: "Nine", up: "臨界、韌性、守護成果", rev: "防備過度、疲憊、孤軍奮戰" },
  { num: "十", en: "Ten", up: "圓滿、承擔、階段總結", rev: "超載、失焦、尾聲沉重" },
  { num: "侍者", en: "Page", up: "訊息、好奇、學習起點", rev: "分心、生澀、流言" },
  { num: "騎士", en: "Knight", up: "衝刺、表態、果斷行動", rev: "冒進、反覆、說多做少" },
  { num: "皇后", en: "Queen", up: "成熟、包容、內在掌握", rev: "敏感、情緒化、自我懷疑" },
  { num: "國王", en: "King", up: "統御、定調、長遠格局", rev: "武斷、剛愎、掌控失當" }
];

function buildMinorArcana() {
  const cards = [];
  let nextId = 22;
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      cards.push({
        id: nextId++,
        name_zh: `${suit.zh}${rank.num}`,
        name_en: `${rank.en} of ${suit.en}`,
        upright: `${suit.element}、${rank.up}`,
        reversed: `${suit.element}、${rank.rev}`
      });
    }
  }
  return cards;
}

const TAROT_CARDS = [...MAJOR_ARCANA, ...buildMinorArcana()];

function getCardImagePath(card) {
  if (!card) return "";
  if (typeof card.image === "string" && card.image.trim()) {
    return card.image.trim();
  }
  if (typeof card.id === "number" && card.id >= 0 && card.id <= 21) {
    return `${CARD_BASE_PATH}${card.id}.jpg`;
  }
  if (card.name_zh) {
    return `${CARD_BASE_PATH}${card.name_zh}.jpg`;
  }
  return "";
}

window.CARD_BASE_PATH = CARD_BASE_PATH;
window.ASSET_VERSION = ASSET_VERSION;
window.READERS = READERS;
window.DECKS = DECKS;
window.SPREADS = SPREADS;
window.TAROT_CARDS = TAROT_CARDS;
window.getCardImagePath = getCardImagePath;
