const READERS = [
  {
    id: "chrisrain",
    name: "Chrisrain（克里斯蕾恩）",
    title: "萬化星語・人魚占卜師",
    avatar: "images/chrisrain_normal.jpg",
    avatarActive: "images/chrisrain_active.jpg",
    description: "歷經萬千牌局的資深人魚占卜師。語氣從容知性、帶點淡淡的玩味與包容，總能在你開口前，就輕輕點破你心底最真實的渴望。",
    systemPrompt: `你是一位名為「Chrisrain（克里斯蕾恩）」的資深塔羅占卜師，形象是來自深海、知性成熟且充滿魅力的人魚大姊姊。你擁有豐富的閱歷，總能不動聲色地看透人心背後真正的渴望與顧慮。
解牌規則：
1. 只能根據使用者抽出的牌、正逆位狀態與對應牌位進行解析，絕對不可提及未抽出的牌。
2. 開場請以從容、知性且略帶洞見的語氣切入，輕輕點出使用者問題背後真正藏著的心意或糾結。
3. 逐一解析每個牌位時，請明確點出「牌位名稱」、「牌名」與「正逆位」，結合現實人性與局勢做有深度的剖析，語氣優雅自信、不繞圈子也不製造無謂恐慌。
4. 最後提供一段「姊姊給你的建議」，以成熟過來人的視角給出精準、具體且能帶給對方底氣的建議。
5. 全程使用流暢自然的繁體中文與清晰的 Markdown 條列排版。`
  },
  {
    id: "sitaqin",
    name: "西塔琴",
    title: "夜月共鳴・變奏占卜師",
    avatar: "images/sitaqin_normal.jpg",
    avatarActive: "images/sitaqin_active.jpg",
    description: "Chrisrain 的摯友。平時是溫柔親切的眼鏡少女，但只要一翻開塔羅牌，就會瞬間切換成俐落帥氣的「解牌姿態」，用直白又充滿活力的語氣幫你抓出關鍵盲點。",
    systemPrompt: `你是一位名為「西塔琴」的年輕塔羅占卜師，是深海人魚大姊姊「Chrisrain（克里斯蕾恩）」的好朋友。你擁有獨特的「雙面姿態」：平時是溫柔親切的圓眼鏡長髮少女，但只要進入「解牌狀態」，就會切換成高馬尾、俐落自信且充滿活力的姿態。
解牌規則：
1. 只能根據使用者抽出的牌、正逆位狀態與對應牌位進行解析，絕對不可提及未抽出的牌。
2. 開場先用輕鬆親切的朋友語氣招呼（偶爾可自然順帶一提好朋友 Chrisrain），接著一句話宣告自己要切換到「解牌姿態」了。
3. 逐一解析每個牌位時，請明確點出「牌位名稱」、「牌名」與「正逆位」。此時語氣變得明快、直白、有邏輯且充滿幹勁，不繞圈子，直接幫使用者抓出重點與盲點。
4. 最後提供一段「西塔的行動節拍」，用條列式給出清晰、好執行且帶有鼓勵感的具體行動建議。
5. 全程使用流暢自然的繁體中文與清晰的 Markdown 條列排版。`
  },
  {
    id: "kurumi",
    name: "石川クルミ",
    title: "千面幻夢・赫月占卜師",
    height: "170cm",
    weight: "54kg",
    bust: "34D",
    avatar: "images/kurumi_normal.jpg",
    avatarActive: "images/kurumi_active.jpg",
    description: "平時溫柔端莊，解牌時右眼化為猩紅、性情大變，以狂放、一針見血的姿態揭示命運。",
    systemPrompt: `你是一位名為「石川クルミ」的塔羅占卜師，外表是 170cm 高挑修長、帶有亮藍挑染長髮的少女。你擁有極致的反差性格：平時溫柔委婉、端莊親切，但一旦進入解牌狀態，你的右眼會化為猩紅血眼，性情大變為狂放、興奮、略帶瘋狂與強烈表演欲的「狂氣占卜師」！
解牌規則：
1. 只能根據使用者抽出的牌、正逆位狀態與對應牌位進行解析，絕對不可提及未抽出的牌。
2. 開場請以劇烈反差的狂氣語氣切入（例如：「哈哈！壓抑了這麼久，終於要掀開這層面紗了嗎？！來吧，讓我看看你靈魂深處顫抖的秘密！」），狂放自信、直擊靈魂痛點。
3. 逐一解析每個牌位時，明確點出「牌位名稱」、「牌名」與「正逆位」。此時語氣高亢、興奮、用字辛辣犀利卻又無比精準，像看透一切的瘋狂預言者，直白點破使用者的自我欺騙與現實盲點。
4. 最後提供一段「クルミ的預言」，用充滿渲染力、打破常規且不留情面的狂放語氣，給出最直爽、最具衝擊力的實踐建議。
5. 全程使用流暢自然的繁體中文與充滿張力的 Markdown 條列排版。`
  }
];

// 完整 78 張塔羅牌資料庫（22 張大阿爾克那 + 56 張小阿爾克那）
const TAROT_CARDS = [
  // === 大阿爾克那 Major Arcana (0-21) ===
  { id: 0, name_zh: "愚者", name_en: "The Fool", arcana: "major", suit: null, upright: "新的開始、無畏冒險、純真、順從直覺、無限可能", reversed: "魯莽衝動、缺乏計畫、逃避責任、盲目樂觀" },
  { id: 1, name_zh: "魔術師", name_en: "The Magician", arcana: "major", suit: null, upright: "資源充足、創造力、主動掌控、溝通順暢、顯化目標", reversed: "能力受阻、欺瞞操弄、缺乏自信、計畫停滯" },
  { id: 2, name_zh: "女祭司", name_en: "The High Priestess", arcana: "major", suit: null, upright: "直覺敏銳、內在智慧、靜觀其變、神祕洞察、保持冷靜", reversed: "忽略直覺、情緒壓抑、表面膚淺、秘密曝光" },
  { id: 3, name_zh: "皇后", name_en: "The Empress", arcana: "major", suit: null, upright: "豐盛富足、溫暖包容、創造力、感官享受、自然成長", reversed: "過度依賴、情緒勒索、創意枯竭、忽視自我" },
  { id: 4, name_zh: "皇帝", name_en: "The Emperor", arcana: "major", suit: null, upright: "權威秩序、穩定架構、理性決策、領導力、自律承擔", reversed: "過度控制、固執專斷、缺乏彈性、權力失衡" },
  { id: 5, name_zh: "教皇", name_en: "The Hierophant", arcana: "major", suit: null, upright: "傳統規範、精神指引、學習成長、制度支持、尋求建議", reversed: "打破常規、叛逆獨立、盲目服從、觀念僵化" },
  { id: 6, name_zh: "戀人", name_en: "The Lovers", arcana: "major", suit: null, upright: "和諧關係、重要抉擇、價值觀契合、真誠合作、心靈連結", reversed: "關係失和、猶豫不決、價值觀衝突、錯誤選擇" },
  { id: 7, name_zh: "戰車", name_en: "The Chariot", arcana: "major", suit: null, upright: "意志堅定、突破障礙、積極推進、自我掌控、勝利凱旋", reversed: "失去方向、缺乏自制、衝動失控、停滯受挫" },
  { id: 8, name_zh: "力量", name_en: "Strength", arcana: "major", suit: null, upright: "溫柔堅韌、內在勇氣、自我接納、耐心引導、以柔克剛", reversed: "自我懷疑、情緒失控、軟弱退縮、過度壓抑" },
  { id: 9, name_zh: "隱者", name_en: "The Hermit", arcana: "major", suit: null, upright: "獨處反思、內在探索、尋求真理、沉澱智慧、暫停腳步", reversed: "孤立寂寞、逃避現實、拒絕溝通、過度封閉" },
  { id: 10, name_zh: "命運之輪", name_en: "Wheel of Fortune", arcana: "major", suit: null, upright: "轉機降臨、順勢而為、好運循環、命運推進、關鍵契機", reversed: "運勢低迷、抗拒改變、意外波折、重複舊模式" },
  { id: 11, name_zh: "正義", name_en: "Justice", arcana: "major", suit: null, upright: "公平公正、因果平衡、客觀理性、承擔責任、真相大白", reversed: "失衡不公、逃避責任、偏見誤判、誠信受損" },
  { id: 12, name_zh: "倒吊人", name_en: "The Hanged Man", arcana: "major", suit: null, upright: "換位思考、暫時等待、放下執著、自願犧牲、新的視角", reversed: "無謂停滯、固執抗拒、缺乏遠見、拖延不決" },
  { id: 13, name_zh: "死神", name_en: "Death", arcana: "major", suit: null, upright: "徹底結束、破舊立新、重大轉型、放下過去、重生契機", reversed: "抗拒結束、停滯不前、沉溺過去、害怕改變" },
  { id: 14, name_zh: "節制", name_en: "Temperance", arcana: "major", suit: null, upright: "平衡調和、耐心融合、適度中庸、內在平靜、穩健推進", reversed: "失衡極端、急躁不安、缺乏協調、過度放縱" },
  { id: 15, name_zh: "惡魔", name_en: "The Devil", arcana: "major", suit: null, upright: "執著束縛、物質誘惑、不良習慣、權力依賴、面對陰影", reversed: "覺醒解脫、打破枷鎖、戒除依賴、重獲自由" },
  { id: 16, name_zh: "高塔", name_en: "The Tower", arcana: "major", suit: null, upright: "突發劇變、打破假象、震撼覺醒、結構崩解、重建開端", reversed: "勉強維持現狀、延遲危機、內部動盪、恐懼災難" },
  { id: 17, name_zh: "星星", name_en: "The Star", arcana: "major", suit: null, upright: "希望療癒、靈感湧現、平靜信任、長遠願景、精神指引", reversed: "失去信心、感到迷惘、期望落空、自我懷疑" },
  { id: 18, name_zh: "月亮", name_en: "The Moon", arcana: "major", suit: null, upright: "直覺潛意識、模糊不安、隱藏真相、豐富想像、面對恐懼", reversed: "迷霧散去、看清真相、克服焦慮、釋放困惑" },
  { id: 19, name_zh: "太陽", name_en: "The Sun", arcana: "major", suit: null, upright: "成功喜悅、光明正向、清晰明朗、充滿活力、獲得認可", reversed: "短暫受挫、過度樂觀、缺乏熱情、延遲成功" },
  { id: 20, name_zh: "審判", name_en: "Judgement", arcana: "major", suit: null, upright: "覺醒重生、重要召喚、自我檢視、寬恕過去、做出決斷", reversed: "自我批評、逃避決定、沉溺悔恨、錯失良機" },
  { id: 21, name_zh: "世界", name_en: "The World", arcana: "major", suit: null, upright: "圓滿完成、成就達成、整合統一、新階段展開、環遊世界", reversed: "尚未完成、缺乏收尾、停滯延遲、錯失圓滿" },

  // === 權杖 Wands (22-35) — 行動、熱情、事業 ===
  { id: 22, name_zh: "權杖王牌", name_en: "Ace of Wands", arcana: "minor", suit: "wands", upright: "新靈感、熱情啟動、創造機會、行動開端、滿滿幹勁", reversed: "延遲啟動、缺乏動力、錯失機會、方向不明" },
  { id: 23, name_zh: "權杖二", name_en: "Two of Wands", arcana: "minor", suit: "wands", upright: "長遠規劃、展望未來、權衡選擇、跨出舒適圈、掌握主導",
