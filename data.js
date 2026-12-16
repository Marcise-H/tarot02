// 初期驗證用：10 張代表性大阿爾克那牌組（驗證穩定後可直接擴充至 78 張）
const TAROT_CARDS = [
  { id: 0, name_zh: "愚者", name_en: "The Fool", upright: "新的開始、無畏冒險、純真、順從直覺、無限可能", reversed: "魯莽衝動、缺乏計畫、逃避責任、盲目樂觀" },
  { id: 1, name_zh: "魔術師", name_en: "The Magician", upright: "資源充足、創造力、主動掌控、溝通順暢、顯化目標", reversed: "能力受阻、欺瞞操弄、缺乏自信、計畫停滯" },
  { id: 2, name_zh: "女祭司", name_en: "The High Priestess", upright: "直覺敏銳、內在智慧、靜觀其變、神祕洞察、保持冷靜", reversed: "忽略直覺、情緒壓抑、表面膚淺、秘密曝光" },
  { id: 4, name_zh: "皇帝", name_en: "The Emperor", upright: "權威秩序、穩定架構、理性決策、領導力、自律承擔", reversed: "過度控制、固執專斷、缺乏彈性、權力失衡" },
  { id: 6, name_zh: "戀人", name_en: "The Lovers", upright: "和諧關係、重要抉擇、價值觀契合、真誠合作、心靈連結", reversed: "關係失和、猶豫不決、價值觀衝突、錯誤選擇" },
  { id: 10, name_zh: "命運之輪", name_en: "Wheel of Fortune", upright: "轉機降臨、順勢而為、好運循環、命運推進、關鍵契機", reversed: "運勢低迷、抗拒改變、意外波折、重複舊模式" },
  { id: 13, name_zh: "死神", name_en: "Death", upright: "徹底結束、破舊立新、重大轉型、放下過去、重生契機", reversed: "抗拒結束、停滯不前、沉溺過去、害怕改變" },
  { id: 16, name_zh: "高塔", name_en: "The Tower", upright: "突發劇變、打破假象、震撼覺醒、結構崩解、重建開端", reversed: "勉強維持現狀、延遲危機、內部動盪、恐懼災難" },
  { id: 17, name_zh: "星星", name_en: "The Star", upright: "希望療癒、靈感湧現、平靜信任、長遠願景、精神指引", reversed: "失去信心、感到迷惘、期望落空、自我懷疑" },
  { id: 19, name_zh: "太陽", name_en: "The Sun", upright: "成功喜悅、光明正向、清晰明朗、充滿活力、獲得認可", reversed: "短暫受挫、過度樂觀、缺乏熱情、延遲成功" }
];

// 牌陣資料庫
const TAROT_SPREADS = [
  {
    id: "single_card",
    name: "單張指引牌陣",
    cardCount: 1,
    description: "針對單一核心問題提供最直接的當下指引或能量提示。",
    positions: [
      { index: 0, name: "核心指引", meaning: "針對此問題最直接的關鍵訊息與建議" }
    ]
  },
  {
    id: "three_card_time",
    name: "時間之流三牌陣",
    cardCount: 3,
    description: "剖析事件的因果脈絡與發展趨勢，適合觀察事情如何演變。",
    positions: [
      { index: 0, name: "過去成因", meaning: "影響目前局勢的過去背景或根本原因" },
      { index: 1, name: "現在處境", meaning: "當前面臨的核心狀態、挑戰或能量" },
      { index: 2, name: "未來趨勢", meaning: "若維持現狀發展下去的可能結果與方向" }
    ]
  },
  {
    id: "three_card_action",
    name: "現況行動三牌陣",
    cardCount: 3,
    description: "聚焦於解決問題的策略，適合需要做決定或採取行動的情境。",
    positions: [
      { index: 0, name: "目前現況", meaning: "當事人所處的客觀環境與核心問題" },
      { index: 1, name: "建議行動", meaning: "面對現況最適合採取的態度或具體做法" },
      { index: 2, name: "預期結果", meaning: "採取建議行動後可望達成的轉變或結果" }
    ]
  }
];