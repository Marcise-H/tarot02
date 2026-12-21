// 三位雙姿態占卜師資料庫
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

// 4 種風格牌組資料庫
const TAROT_DECKS = [
  {
    id: "starry",
    name: "深海星夜",
    themeClass: "theme-starry",
    image: "images/deck_starry.jpg",
    description: "深邃幽藍與金紋星軌，萬化星語之海",
    color: "#1e3a8a"
  },
  {
    id: "gothic",
    name: "赫月哥德",
    themeClass: "theme-gothic",
    image: "images/deck_gothic.jpg",
    description: "猩紅赫月與暗夜玫瑰，千面幻夢之境",
    color: "#450a0a"
  },
  {
    id: "sakura",
    name: "櫻花幻彩",
    themeClass: "theme-sakura",
    image: "images/deck_sakura.jpg",
    description: "粉櫻流光與夢幻珠光，夜月共鳴之律",
    color: "#fbcfe8"
  },
  {
    id: "bubbles",
    name: "水下泡沫",
    themeClass: "theme-bubbles",
    image: "images/deck_bubbles.jpg",
    description: "澄澈水波與虹彩氣泡，澄淨透亮之息",
    color: "#06b6d4"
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
  { id: 23, name_zh: "權杖二", name_en: "Two of Wands", arcana: "minor", suit: "wands", upright: "長遠規劃、展望未來、權衡選擇、跨出舒適圈、掌握主導", reversed: "害怕未知、計畫不周、缺乏行動、原地踏步" },
  { id: 24, name_zh: "權杖三", name_en: "Three of Wands", arcana: "minor", suit: "wands", upright: "穩定擴展、等待成果、遠見布局、團隊合作、海外發展", reversed: "進度延誤、預期落空、眼界受限、合作受阻" },
  { id: 25, name_zh: "權杖四", name_en: "Four of Wands", arcana: "minor", suit: "wands", upright: "歡慶喜悅、穩定根基、階段成就、家庭和諧、歸屬感", reversed: "內部不和、穩定動搖、計畫延期、缺乏歸屬" },
  { id: 26, name_zh: "權杖五", name_en: "Five of Wands", arcana: "minor", suit: "wands", upright: "良性競爭、意見分歧、混亂衝突、各自為政、磨練實力", reversed: "避免衝突、達成妥協、內耗結束、壓力釋放" },
  { id: 27, name_zh: "權杖六", name_en: "Six of Wands", arcana: "minor", suit: "wands", upright: "獲得肯定、勝利榮耀、自信提升、眾人支持、成功進展", reversed: "名不副實、驕傲自滿、失去支持、延遲認可" },
  { id: 28, name_zh: "權杖七", name_en: "Seven of Wands", arcana: "minor", suit: "wands", upright: "堅守立場、迎接挑戰、捍衛原則、居高臨下、勇氣對抗", reversed: "不堪重負、放棄抵抗、防禦過度、失去優勢" },
  { id: 29, name_zh: "權杖八", name_en: "Eight of Wands", arcana: "minor", suit: "wands", upright: "快速推進、好消息到來、順利溝通、行動果斷、旅行移動", reversed: "進度延誤、溝通誤會、急躁出錯、計畫受阻" },
  { id: 30, name_zh: "權杖九", name_en: "Nine of Wands", arcana: "minor", suit: "wands", upright: "咬牙堅持、最後關頭、高度戒備、韌性十足、經驗累積", reversed: "身心俱疲、過度防備、固執己見、想要放棄" },
  { id: 31, name_zh: "權杖十", name_en: "Ten of Wands", arcana: "minor", suit: "wands", upright: "負擔過重、責任壓力、親力親為、接近終點、超負荷", reversed: "學會放下、分配責任、卸下重擔、崩潰邊緣" },
  { id: 32, name_zh: "權杖侍者", name_en: "Page of Wands", arcana: "minor", suit: "wands", upright: "充滿好奇、熱情探索、新消息、勇敢嘗試、創意萌芽", reversed: "三分鐘熱度、缺乏方向、衝動魯莽、好消息延遲" },
  { id: 33, name_zh: "權杖騎士", name_en: "Knight of Wands", arcana: "minor", suit: "wands", upright: "行動派、熱情奔放、冒險精神、說做就做、充滿魅力", reversed: "急躁魯莽、缺乏耐心、半途而廢、情緒起伏" },
  { id: 34, name_zh: "權杖皇后", name_en: "Queen of Wands", arcana: "minor", suit: "wands", upright: "自信耀眼、熱情獨立、樂觀鼓舞、社交魅力、果斷行動", reversed: "嫉妒焦慮、強勢專橫、缺乏安全感、精力耗竭" },
  { id: 35, name_zh: "權杖國王", name_en: "King of Wands", arcana: "minor", suit: "wands", upright: "遠見領導、創業精神、大器果敢、掌控全局、鼓舞他人", reversed: "獨斷專行、急功近利、缺乏同理、期望過高" },

  // === 聖杯 Cups (36-49) — 情感、人際、直覺 ===
  { id: 36, name_zh: "聖杯王牌", name_en: "Ace of Cups", arcana: "minor", suit: "cups", upright: "新戀情、情感流動、內心豐沛、同理關懷、直覺開啟", reversed: "情感壓抑、愛意受阻、空虛冷漠、過度情緒化" },
  { id: 37, name_zh: "聖杯二", name_en: "Two of Cups", arcana: "minor", suit: "cups", upright: "兩情相悅、平等合作、彼此吸引、心靈共鳴、和解修好", reversed: "關係失衡、溝通中斷、信任破裂、誤會爭執" },
  { id: 38, name_zh: "聖杯三", name_en: "Three of Cups", arcana: "minor", suit: "cups", upright: "友誼聚會、共同慶祝、團體和諧、喜悅分享、情感支持", reversed: "過度放縱、流言蜚語、疏離孤立、三角關係" },
  { id: 39, name_zh: "聖杯四", name_en: "Four of Cups", arcana: "minor", suit: "cups", upright: "冷漠倦怠、沉思內省、忽略機會、缺乏興趣、情感停滯", reversed: "重新振作、察覺機會、走出低潮、主動接受" },
  { id: 40, name_zh: "聖杯五", name_en: "Five of Cups", arcana: "minor", suit: "cups", upright: "失落悲傷、懊悔過去、專注失去、情緒低潮、療癒過程", reversed: "走出傷痛、接受現實、看見希望、重新出發" },
  { id: 41, name_zh: "聖杯六", name_en: "Six of Cups", arcana: "minor", suit: "cups", upright: "懷念過往、純真善意、重逢舊識、溫馨回憶、無條件給予", reversed: "沉溺過去、不願長大、過度理想化、放下執著" },
  { id: 42, name_zh: "聖杯七", name_en: "Seven of Cups", arcana: "minor", suit: "cups", upright: "選擇眾多、白日夢、誘惑幻想、靈感發散、需要聚焦", reversed: "看清現實、做出抉擇、打破幻想、腳踏實地" },
  { id: 43, name_zh: "聖杯八", name_en: "Eight of Cups", arcana: "minor", suit: "cups", upright: "毅然離開、追尋更高意義、放下不滿、展開內在旅程", reversed: "猶豫不決、害怕改變、逃避離開、反覆糾結" },
  { id: 44, name_zh: "聖杯九", name_en: "Nine of Cups", arcana: "minor", suit: "cups", upright: "願望成真、內心滿足、自我成就、情感豐盛、愉悅享受", reversed: "表面滿足、貪得無厭、期待落空、缺乏真實快樂" },
  { id: 45, name_zh: "聖杯十", name_en: "Ten of Cups", arcana: "minor", suit: "cups", upright: "圓滿幸福、家庭和樂、情感歸宿、長久穩定、內心平靜", reversed: "家庭矛盾、價值觀不合、理想破滅、關係疏離" },
  { id: 46, name_zh: "聖杯侍者", name_en: "Page of Cups", arcana: "minor", suit: "cups", upright: "浪漫訊息、直覺敏銳、溫柔敏感、創意靈感、情感萌動", reversed: "情緒脆弱、過度依賴、不切實際、溝通不良" },
  { id: 47, name_zh: "聖杯騎士", name_en: "Knight of Cups", arcana: "minor", suit: "cups", upright: "浪漫追求、真誠表達、溫柔體貼、藝術氣息、順從心意", reversed: "情緒化、不切實際、逃避承諾、過度理想" },
  { id: 48, name_zh: "聖杯皇后", name_en: "Queen of Cups", arcana: "minor", suit: "cups", upright: "溫柔同理、直覺強大、傾聽撫慰、情感成熟、慈悲包容", reversed: "情緒過度吸收、缺乏界線、容易受傷、內心不安" },
  { id: 49, name_zh: "聖杯國王", name_en: "King of Cups", arcana: "minor", suit: "cups", upright: "情緒穩定、成熟寬厚、冷靜包容、智慧引導、外交手腕", reversed: "情緒壓抑、冷漠疏離、情感操弄、內心動盪" },

  // === 寶劍 Swords (50-63) — 思考、溝通、衝突 ===
  { id: 50, name_zh: "寶劍王牌", name_en: "Ace of Swords", arcana: "minor", suit: "swords", upright: "思緒清晰、真相大白、理性突破、果斷決定、新觀點", reversed: "思維混亂、誤解曲解、溝通受阻、決策錯誤" },
  { id: 51, name_zh: "寶劍二", name_en: "Two of Swords", arcana: "minor", suit: "swords", upright: "陷入兩難、逃避抉擇、平衡僵局、壓抑情緒、需要客觀", reversed: "做出決定、面對現實、資訊浮現、打破僵局" },
  { id: 52, name_zh: "寶劍三", name_en: "Three of Swords", arcana: "minor", suit: "swords", upright: "心碎痛苦、殘酷真相、情感傷害、失落分離、釋放悲傷", reversed: "開始療癒、走出傷痛、自我安慰、壓抑痛苦" },
  { id: 53, name_zh: "寶劍四", name_en: "Four of Swords", arcana: "minor", suit: "swords", upright: "休息充電、靜養沉澱、暫時退場、思緒平靜、恢復元氣", reversed: "倦怠耗竭、被迫休息、坐立難安、準備復出" },
  { id: 54, name_zh: "寶劍五", name_en: "Five of Swords", arcana: "minor", suit: "swords", upright: "兩敗俱傷、爭強好勝、自私算計、言語衝突、反思代價", reversed: "放下爭執、尋求和解、避免衝突、走出怨恨" },
  { id: 55, name_zh: "寶劍六", name_en: "Six of Swords", arcana: "minor", suit: "swords", upright: "渡過難關、前往平靜、理性抽離、轉換環境、逐漸好轉", reversed: "抗拒移動、包袱沉重、原地困擾、舊傷未癒" },
  { id: 56, name_zh: "寶劍七", name_en: "Seven of Swords", arcana: "minor", suit: "swords", upright: "策略避險、秘密行事、走捷徑、資訊不對等、謹慎提防", reversed: "謊言揭穿、良心不安、坦白面對、計畫敗露" },
  { id: 57, name_zh: "寶劍八", name_en: "Eight of Swords", arcana: "minor", suit: "swords", upright: "自我設限、陷入困境、無助焦慮、思維受困、恐懼行動", reversed: "打破束縛、看清出路、重獲掌控、放下恐懼" },
  { id: 58, name_zh: "寶劍九", name_en: "Nine of Swords", arcana: "minor", suit: "swords", upright: "焦慮失眠、過度擔憂、自責恐懼、精神壓力、噩夢纏身", reversed: "看見曙光、尋求協助、釋放焦慮、停止內耗" },
  { id: 59, name_zh: "寶劍十", name_en: "Ten of Swords", arcana: "minor", suit: "swords", upright: "徹底終結、跌至谷底、背叛傷痛、痛苦結束、即將迎向黎明", reversed: "慢慢康復、拒絕接受、避免最壞結果、重新站起" },
  { id: 60, name_zh: "寶劍侍者", name_en: "Page of Swords", arcana: "minor", suit: "swords", upright: "求知若渴、機智敏銳、觀察細微、直言不諱、新資訊", reversed: "言語傷人、八卦多疑、缺乏耐心、計畫草率" },
  { id: 61, name_zh: "寶劍騎士", name_en: "Knight of Swords", arcana: "minor", suit: "swords", upright: "雷厲風行、果斷直率、邏輯犀利、目標明確、快速解決", reversed: "衝動魯莽、咄咄逼人、缺乏同理、忽略細節" },
  { id: 62, name_zh: "寶劍皇后", name_en: "Queen of Swords", arcana: "minor", suit: "swords", upright: "獨立理性、界線清晰、客觀公正、直言真相、洞察力強", reversed: "冷酷刻薄、過度防備、固執挑剔、情感壓抑" },
  { id: 63, name_zh: "寶劍國王", name_en: "King of Swords", arcana: "minor", suit: "swords", upright: "高度邏輯、權威專業、公正決策、冷靜客觀、策略大師", reversed: "冷血嚴苛、操控壓制、固執己見、濫用權力" },

  // === 錢幣 Pentacles (64-77) — 財富、工作、現實 ===
  { id: 64, name_zh: "錢幣王牌", name_en: "Ace of Pentacles", arcana: "minor", suit: "pentacles", upright: "財務新機會、實質成果、穩定根基、豐盛開端、健康提升", reversed: "錯失良機、財務不穩、缺乏規劃、回報延遲" },
  { id: 65, name_zh: "錢幣二", name_en: "Two of Pentacles", arcana: "minor", suit: "pentacles", upright: "靈活平衡、多工處理、財務調度、適應變化、輕鬆應對", reversed: "手忙腳亂、入不敷出、失衡超載、優先順序混亂" },
  { id: 66, name_zh: "錢幣三", name_en: "Three of Pentacles", arcana: "minor", suit: "pentacles", upright: "團隊合作、專業認可、精益求精、穩健建設、分工明確", reversed: "合作不順、缺乏溝通、品質下滑、各自為政" },
  { id: 67, name_zh: "錢幣四", name_en: "Four of Pentacles", arcana: "minor", suit: "pentacles", upright: "謹慎保守、守護資源、重視安全、儲蓄累積、控制穩定", reversed: "過度小氣、恐懼失去、固執守財、願意放手" },
  { id: 68, name_zh: "錢幣五", name_en: "Five of Pentacles", arcana: "minor", suit: "pentacles", upright: "財務吃緊、孤立無援、低潮考驗、健康警訊、忽略身邊援助", reversed: "走出困境、獲得幫助、狀況改善、恢復信心" },
  { id: 69, name_zh: "錢幣六", name_en: "Six of Pentacles", arcana: "minor", suit: "pentacles", upright: "慷慨分享、資源平衡、互惠互利、獲得資助、公平分配", reversed: "施予不均、帶有條件、債務糾紛、依賴他人" },
  { id: 70, name_zh: "錢幣七", name_en: "Seven of Pentacles", arcana: "minor", suit: "pentacles", upright: "耐心耕耘、檢視成果、長遠投資、等待收成、評估方向", reversed: "急功近利、缺乏回報、投資失利、需要調整策略" },
  { id: 71, name_zh: "錢幣八", name_en: "Eight of Pentacles", arcana: "minor", suit: "pentacles", upright: "專注磨練、勤奮精進、注重細節、累積技術、踏實工作", reversed: "缺乏動力、粗心大意、陷入瓶頸、過度追求完美" },
  { id: 72, name_zh: "錢幣九", name_en: "Nine of Pentacles", arcana: "minor", suit: "pentacles", upright: "獨立自主、富足優雅、享受成果、財務自由、自我肯定", reversed: "過度消費、財務依賴、表面光鮮、忽略內心需求" },
  { id: 73, name_zh: "錢幣十", name_en: "Ten of Pentacles", arcana: "minor", suit: "pentacles", upright: "長期穩定、家族傳承、豐厚財富、事業有成、安居樂業", reversed: "財務危機、家族爭端、傳統束縛、穩定動搖" },
  { id: 74, name_zh: "錢幣侍者", name_en: "Page of Pentacles", arcana: "minor", suit: "pentacles", upright: "學習新知、踏實規劃、新工作機會、目標明確、務實前進", reversed: "拖延怠惰、缺乏執行、目標模糊、錯失機會" },
  { id: 75, name_zh: "錢幣騎士", name_en: "Knight of Pentacles", arcana: "minor", suit: "pentacles", upright: "穩健可靠、一步一腳印、耐心毅力、負責盡職、注重實用", reversed: "墨守成規、行動過慢、無聊僵化、缺乏變通" },
  { id: 76, name_zh: "錢幣皇后", name_en: "Queen of Pentacles", arcana: "minor", suit: "pentacles", upright: "務實照顧、理財有道、溫暖豐盛、生活品質、腳踏實地", reversed: "過度操勞、忽略自我、物質焦慮、缺乏安全感" },
  { id: 77, name_zh: "錢幣國王", name_en: "King of Pentacles", arcana: "minor", suit: "pentacles", upright: "事業有成、富足穩重、理財高手、值得信賴、大方務實", reversed: "貪婪固執、過度物質、保守僵化、財務風險" }
];

// 擴充版牌陣資料庫（7 種經典與實戰牌陣）
const TAROT_SPREADS = [
  {
    id: "single_card",
    name: "單張指引牌陣",
    cardCount: 1,
    description: "針對單一核心問題提供最直接的當下指引或能量提示，適合每日運勢或快速聚焦。",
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
  },
  {
    id: "relationship_three",
    name: "關係互動三牌陣",
    cardCount: 3,
    description: "專為愛情、曖昧、友情或合作關係設計，快速看見彼此心態與關係核心。",
    positions: [
      { index: 0, name: "你的狀態", meaning: "你在這段關係中的心態、期待與付出" },
      { index: 1, name: "對方狀態", meaning: "對方目前對這段關係的想法與能量" },
      { index: 2, name: "關係連結", meaning: "兩人之間的互動核心與近期發展趨勢" }
    ]
  },
  {
    id: "choice_five",
    name: "二選一五牌陣",
    cardCount: 5,
    description: "適合在兩個選項（如換工作與否、告白與否、方案 A 或 B）之間做比較與抉擇。",
    positions: [
      { index: 0, name: "現況核心", meaning: "目前面臨抉擇的根本處境與心態" },
      { index: 1, name: "選擇 A 過程", meaning: "選擇第一個方案時會經歷的狀況" },
      { index: 2, name: "選擇 A 結果", meaning: "選擇第一個方案後的可能發展與結果" },
      { index: 3, name: "選擇 B 過程", meaning: "選擇第二個方案時會經歷的狀況" },
      { index: 4, name: "選擇 B 結果", meaning: "選擇第二個方案後的可能發展與結果" }
    ]
  },
  {
    id: "horseshoe_seven",
    name: "馬蹄鐵七牌陣",
    cardCount: 7,
    description: "全面分析複雜問題的脈絡、隱藏阻力與環境影響，適合中長期事件評估。",
    positions: [
      { index: 0, name: "過去背景", meaning: "促成現況的過去事件或累積原因" },
      { index: 1, name: "現在局勢", meaning: "當下正在發生的核心狀況" },
      { index: 2, name: "隱藏影響", meaning: "尚未完全浮現的潛在變數或未知因素" },
      { index: 3, name: "阻礙挑戰", meaning: "目前面臨的困難或需要克服的障礙" },
      { index: 4, name: "周遭環境", meaning: "身邊他人或外在環境對此事的影響" },
      { index: 5, name: "建議行動", meaning: "最適合採取的應對策略與態度" },
      { index: 6, name: "最終走向", meaning: "綜合所有因素後的可能結果" }
    ]
  },
  {
    id: "celtic_cross_ten",
    name: "塞爾特十字十牌陣",
    cardCount: 10,
    description: "最完整經典的深度占卜牌陣，能從內外在、意識與潛意識全方位剖析重大人生議題。",
    positions: [
      { index: 0, name: "現況核心", meaning: "當事人目前最核心的處境與能量" },
      { index: 1, name: "交叉阻礙", meaning: "橫亙在眼前的直接挑戰或輔助力量" },
      { index: 2, name: "潛意識根源", meaning: "藏在內心深處的真實動機或根本原因" },
      { index: 3, name: "近期過去", meaning: "剛過去不久且仍具影響力的事件" },
      { index: 4, name: "意識目標", meaning: "當事人目前意識到的理想目標或最高期待" },
      { index: 5, name: "近期未來", meaning: "接下來即將發生或顯現的短期走向" },
      { index: 6, name: "自我態度", meaning: "當事人面對此事的自我定位與應對心態" },
      { index: 7, name: "外在環境", meaning: "他人眼光、環境條件與外部助力或阻力" },
      { index: 8, name: "希望與恐懼", meaning: "內心深處最渴望的結果或最擔心的事" },
      { index: 9, name: "最終結果", meaning: "整合所有牌位能量後的長遠發展與結局" }
    ]
  }
];
