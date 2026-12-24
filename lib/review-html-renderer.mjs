// Melete 统一离线交互复盘 HTML 渲染器（纯 ESM、零外部依赖、零脚本、零外链资源、100% 通过 isStaticHtml 校验）。
// 四端单一来源：由 tools/sync-lens.mjs 分发至 DSH、Antigravity、Magpie 与独立 Skill。
import { freeReviewLabels, normalizeFreeReview, promoFooterHtml, renderFreeReviewSectionHtml } from './free-review.mjs';

const escapeHtml = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const HTML_CIV_STYLES = {
  greek: { name: '古希腊', mark: 'Μ', wax: 'Ψ', endonym: 'Hellas · Ἑλλάς', sky: ['linear-gradient(180deg, #dde9f5 0%, #f1ede2 52%, #f6f1e6 100%)', 'linear-gradient(180deg, #070b15 0%, #0d1424 55%, #141923 100%)'], light: { paper: '#f6f1e6', card: '#fffdfa', ac: '#2f5f8f', ac2: '#b0683e' }, dark: { paper: '#10141d', card: '#181e2b', ac: '#9dc0e6', ac2: '#e0a27c' } },
  chinese: { name: '中国古代', mark: '复盘', wax: '信', endonym: 'Huáxià · 华夏', sky: ['linear-gradient(180deg, #efe3cf 0%, #f6efe0 55%, #f5ecdb 100%)', 'linear-gradient(180deg, #0b0a09 0%, #14110e 55%, #1c1713 100%)'], light: { paper: '#f5ecdb', card: '#fffdf7', ac: '#b4392a', ac2: '#2d6f7e' }, dark: { paper: '#14110e', card: '#1e1915', ac: '#e8a294', ac2: '#93c7cf' } },
  babylonian: { name: '古巴比伦', mark: '✶', wax: '✶', endonym: 'Bābili', sky: ['linear-gradient(180deg, #dce3f2 0%, #efe7d5 55%, #f4ecda 100%)', 'linear-gradient(180deg, #080b1c 0%, #10152b 55%, #171a26 100%)'], light: { paper: '#f4ecda', card: '#fdf9f0', ac: '#2b4a94', ac2: '#b8862b' }, dark: { paper: '#0c0f1d', card: '#14192d', ac: '#a8bff0', ac2: '#e6c27a' } },
  indian: { name: '古印度', mark: '❁', wax: '❁', endonym: 'Bhārata · भारत', sky: ['linear-gradient(180deg, #f3e2d3 0%, #f7ece0 55%, #f6ece1 100%)', 'linear-gradient(180deg, #110a14 0%, #1a1020 55%, #20161c 100%)'], light: { paper: '#f6ece1', card: '#fffaf4', ac: '#b0501a', ac2: '#2c7a63' }, dark: { paper: '#140d14', card: '#1f1520', ac: '#f3ad7e', ac2: '#86d1ba' } },
  egyptian: { name: '古埃及', mark: '☥', wax: '☥', endonym: 'Kemet', sky: ['linear-gradient(180deg, #f2e4c7 0%, #f6edd9 55%, #f6eedb 100%)', 'linear-gradient(180deg, #0d0b07 0%, #16120b 55%, #1d1810 100%)'], light: { paper: '#f6eedb', card: '#fffbf1', ac: '#8a5d0e', ac2: '#1f7f79' }, dark: { paper: '#100d08', card: '#1b160e', ac: '#ecc56f', ac2: '#7bd3ca' } },
  roman: { name: '古罗马', mark: 'M', wax: 'M', endonym: 'Rōma', sky: ['linear-gradient(180deg, #f0e1de 0%, #f5ece8 55%, #f6efe9 100%)', 'linear-gradient(180deg, #100a0c 0%, #1a1013 55%, #1e1618 100%)'], light: { paper: '#f6efe9', card: '#fffbf7', ac: '#8b2135', ac2: '#8a6a2a' }, dark: { paper: '#130c0e', card: '#1e1417', ac: '#ee98a6', ac2: '#dcc084' } },
  maya: { name: '玛雅', mark: '◈', wax: '✦', endonym: "Mayab · Maaya'", sky: ['linear-gradient(180deg, #dcebe2 0%, #eef2e7 55%, #f5f0e6 100%)', 'linear-gradient(180deg, #050d09 0%, #0b1712 55%, #111e18 100%)'], light: { paper: '#f5f0e6', card: '#fdfbf6', ac: '#1b7a5a', ac2: '#c68a2c' }, dark: { paper: '#0b1410', card: '#12201a', ac: '#62cba3', ac2: '#e5b35c' } },
  inca: { name: '印加', mark: '☀', wax: '☼', endonym: 'Inka · Tawantinsuyu', sky: ['linear-gradient(180deg, #f2e1d5 0%, #f6ece2 55%, #f7efe6 100%)', 'linear-gradient(180deg, #100605 0%, #170c0a 55%, #1f1210 100%)'], light: { paper: '#f7efe6', card: '#fffaf4', ac: '#9c2e28', ac2: '#c89628' }, dark: { paper: '#140c0b', card: '#201412', ac: '#f2857e', ac2: '#ecc468' } },
};

const ORB_LORE = {
  zh: {
    chinese: { sun: ['三足金乌', '日中有踆乌，展翅负日凌空，象征上古光明与生命的生生不息。', '《淮南子·精神训》· 马王堆一号汉墓帛画'], moon: ['玉兔捣药', '月中仙兽，手持玉杵长跪捣药，守望千百年来夜空的静谧与期盼。', '《楚辞·天问》· 汉代画像石'] },
    greek: { sun: ['韦尔吉纳太阳', '十六道芒线交替舒展的神圣日轮，阿吉德王室与光明之神阿波罗的光芒象征。', '古希腊韦尔吉纳王家墓金棺 · 希腊瓶画'], moon: ['塞勒涅新月', '月女神塞勒涅头戴的侧向新月神冠，乘着清晖夜车在星空中漫游。', '赫西俄德《神谱》· 古希腊红绘陶瓶'] },
    babylonian: { sun: ['沙玛什太阳盘', '四角芒星交织四道水波纹光芒，代表光辉普照与公正昭彰。', '大英博物馆《沙玛什石板》（西帕尔出土）'], moon: ['月神辛之天舟', '低纬度夜空下宛若金舟横卧的新月，被称为载运清辉巡游穹苍的“天之光舟”。', '苏美尔《辛赞歌》· 乌尔第三王朝滚筒印章'] },
    indian: { sun: ['科纳克太阳轮', '太阳神苏利耶战车的二十四辐巨轮，象征宇宙运转的时间节律与生命循环。', '印度科纳克太阳神庙（世界遗产）· 《梨俱吠陀》'], moon: ['湿婆发间新月', '微仰的新月佩戴于湿婆发髻，象征时间流转中的宁静、超脱与再生。', '《往世书》湿婆“佩戴新月者”造像 · 《梨俱吠陀》'] },
    egyptian: { sun: ['阿顿神日轮', '日轮光芒如瀑倾泻，道道光线末端皆为抚慰与赐福人间的温暖手掌。', '阿肯那顿法老浮雕 · 埃赫那吞《阿顿赞歌》'], moon: ['孔苏月神冠', '两角仰起的新月托着一轮完整的满月圆盘，象征夜空庇佑与圆满无缺。', '卡纳克神庙孔苏雕像 · 大英博物馆 EA107 像'] },
    roman: { sun: ['索尔·无敌者辐射冠', '太阳神索尔头戴的十二道放射金冠，象征一年十二月与不息的坚韧光明。', '罗马帝国索尔·无敌者钱币 · 祭坛浮雕'], moon: ['露娜与晨星', '月女神露娜的新月怀抱璀璨晨星（维纳斯），守望黑夜与破晓的安宁。', '罗马哈德良至塞维鲁王朝钱币 · 普林尼《自然史》'] },
    maya: { sun: ['基尼奇·阿豪日轮', '玛雅太阳神基尼奇·阿豪的四瓣花金轮，象征照耀丛林万物的神圣天火与生命节律。', '奇琴伊察美洲豹神殿雕刻 · 《德累斯顿手抄本》'], moon: ['伊希切尔之玉兔新月', '月亮与织造女神伊希切尔守护的新月，怀抱长耳玉兔，守望着夜幕下的河流与梦境。', '玛雅古典期陶绘“抱兔月神” · 《德累斯顿手抄本》'] },
    inca: { sun: ['因蒂金辉日轮', '印加太阳神因蒂的面庞与直曲相交的十六道神光，象征安第斯大地的丰饶、温暖与生命源泉。', '库斯科太阳神庙金盘 · 秘鲁国家博物馆藏品'], moon: ['玛玛·基利亚银辉之月', '银色月神玛玛·基利亚的清辉，如银箔般洒向安第斯雪山与梯田，守望耕作的时间节序与宁静安详。', '库斯科月亮神殿浮雕 · 《印加王室述评》'] },
  },
  en: {
    chinese: { sun: ['Three-Legged Golden Crow', 'The celestial bird inhabiting the sun, carrying the dawn and undying light across the sky.', 'Huainanzi · Mawangdui Silk Banner'], moon: ['Jade Rabbit', 'The divine hare in the moon, tirelessly pounding the elixir of longevity beneath the quiet night.', 'Songs of Chu · Han Dynasty Reliefs'] },
    greek: { sun: ['Vergina Sun', 'A sixteen-rayed royal solar emblem, radiating the divine light of Apollo and the Argead kings.', 'Vergina Royal Tombs Larnax · Attic Art'], moon: ["Selene's Crescent", 'The crescent crown of moon goddess Selene, gliding across the starry vault on her silver chariot.', "Hesiod's Theogony · Greek Red-figure Vases"] },
    babylonian: { sun: ['Shamash Sun Disk', 'A four-pointed solar star entwined with undulating streams of radiant light and universal justice.', 'Tablet of Shamash (British Museum, Sippar)'], moon: ['Boat of Sin', 'The horizontal crescent moon resembling a golden skiff sailing through ancient Mesopotamian skies.', 'Sumerian Hymns to Sin · Ur Cylinder Seals'] },
    indian: { sun: ['Konark Surya Wheel', 'The twenty-four spoke chariot wheel of the sun god Surya, turning the eternal cycles of cosmic time.', 'Konark Sun Temple · Rigveda'], moon: ["Shiva's Crescent", "The slender crescent adorning Shiva's matted locks, signifying tranquility, renewal, and timelessness.", 'Puranic Iconography · Rigveda'] },
    egyptian: { sun: ['Aten Solar Disk', 'A cascade of divine light descending from the solar orb, each ray ending in a gentle hand blessing the earth.', 'Amarna Reliefs · Great Hymn to the Aten'], moon: ['Khonsu Lunar Crown', 'An upturned crescent horn cradling the full lunar disk, embodying celestial protection and wholeness.', 'Karnak Temple Khonsu Statues · British Museum EA107'] },
    roman: { sun: ['Radiant Crown of Sol Invictus', 'Twelve radiant rays crowning the Invincible Sun, symbol of the twelve months and enduring fortitude.', 'Sol Invictus Coinage · Roman Altar Reliefs'], moon: ['Luna and the Morning Star', 'The crescent of goddess Luna embracing the brilliant morning star, keeping vigil until dawn.', "Hadrianic & Severan Coinage · Pliny's Natural History"] },
    maya: { sun: ['Kinich Ahau Solar Disc', 'The four-petaled solar flower glyph of the sun lord Kinich Ahau, bringing celestial warmth to the rainforest.', 'Temple of the Jaguars, Chichen Itza · Dresden Codex'], moon: ['Ixchel and the Lunar Rabbit', 'The crescent moon cradled by lunar goddess Ixchel, holding her sacred rabbit while watching over nocturnal rivers.', 'Classic Maya Vase · Dresden Codex'] },
    inca: { sun: ['Inti Solar Emblem', 'The golden visage of Inca sun god Inti with alternating straight and flaming rays across the Andes.', 'Qorikancha Golden Disc, Cusco · National Museum of Peru'], moon: ['Mama Killa Silver Moon', 'The silvery light of moon goddess Mama Killa gracing Andean peaks and terraces while guarding time.', 'Temple of the Moon, Cusco · Royal Commentaries of the Incas'] },
  },
  ko: {
    chinese: { sun: ['삼족오', '해 속에 깃들어 날개를 펴고 해를 짊어지고 날아오르는 신새로, 태고의 빛과 끊이지 않는 생명을 상징합니다.', '《회남자·정신훈》 · 마왕퇴 1호 한묘 백화'], moon: ['옥토끼 방아', '달 속에서 옥절구를 찧으며 수천 년 밤하늘의 고요와 바람을 지켜온 신수입니다.', '《초사·천문》 · 한대 화상석'] },
    greek: { sun: ['베르기나의 태양', '열여섯 줄기 빛살이 번갈아 뻗어 나가는 성스러운 태양륜으로, 아르게아스 왕조와 광명의 신 아폴론의 빛을 상징합니다.', '고대 그리스 베르기나 왕릉 황금관 · 그리스 도기화'], moon: ['셀레네의 초승달', '달의 여신 셀레네가 머리에 쓴 초승달 왕관으로, 맑은 달빛 마차를 타고 별하늘을 거닙니다.', '헤시오도스 《신통기》 · 고대 그리스 적회식 도기'] },
    babylonian: { sun: ['샤마쉬 태양 원반', '네 갈래 별빛과 네 줄기 물결 빛살이 어우러져, 온 누리를 비추는 광명과 공정을 상징합니다.', '대영박물관 《샤마쉬 석판》(시파르 출토)'], moon: ['달의 신 신(Sin)의 천주', '저위도 밤하늘에 황금 배처럼 가로누운 초승달로, 맑은 빛을 싣고 창공을 순항하는 ‘하늘의 빛배’로 불렸습니다.', '수메르 《신 찬가》 · 우르 제3왕조 원통 인장'] },
    indian: { sun: ['코나르크 태양 수레바퀴', '태양신 수리야 전차의 스물네 살 거대한 수레바퀴로, 우주가 운행하는 시간의 리듬과 생명의 순환을 상징합니다.', '인도 코나르크 태양 사원(세계유산) · 《리그베다》'], moon: ['시바 머리 위의 초승달', '시바의 상투에 살짝 얹힌 초승달로, 흐르는 시간 속의 고요와 초탈, 재생을 상징합니다.', '《푸라나》 시바 ‘초승달을 인 자’ 조상 · 《리그베다》'] },
    egyptian: { sun: ['아텐 신의 태양 원반', '폭포처럼 쏟아지는 태양 빛살 끝마다 인간을 어루만지고 축복하는 따뜻한 손이 달려 있습니다.', '아케나텐 파라오 부조 · 《아텐 대찬가》'], moon: ['콘수 달의 왕관', '두 끝이 위로 솟은 초승달이 둥근 보름달 원반을 받치고 있어, 밤하늘의 가호와 원만함을 상징합니다.', '카르나크 신전 콘수 조각상 · 대영박물관 EA107'] },
    roman: { sun: ['솔 인빅투스 광휘관', '태양신 솔이 쓴 열두 줄기 방사형 황금관으로, 한 해 열두 달과 꺼지지 않는 강인한 빛을 상징합니다.', '로마 제국 솔 인빅투스 주화 · 제단 부조'], moon: ['루나와 샛별', '달의 여신 루나의 초승달이 찬란한 샛별(금성)을 품에 안아, 밤과 새벽의 평안을 지킵니다.', '로마 하드리아누스~세베루스 왕조 주화 · 플리니우스 《박물지》'] },
    maya: { sun: ['키니치 아하우 태양륜', '마야 태양신 키니치 아하우의 네 잎 꽃 황금륜으로, 밀림 만물을 비추는 성스러운 불빛과 생명의 리듬을 상징합니다.', '치첸이트사 재규어 신전 조각 · 《드레스덴 코덱스》'], moon: ['익셸과 달토끼 초승달', '달과 직조의 여신 익셸이 지키는 초승달로, 긴 귀 옥토끼를 안고 밤의 강물과 꿈을 지켜봅니다.', '마야 고전기 채색 도기 ‘토끼를 안은 달의 여신’ · 《드레스덴 코덱스》'] },
    inca: { sun: ['인티 황금 태양륜', '잉카 태양신 인티의 얼굴과 직선·곡선이 교차하는 열여섯 줄기 신광으로, 안데스 대지의 풍요와 온기, 생명의 원천을 상징합니다.', '쿠스코 태양 신전 황금 원반 · 페루 국립박물관 소장'], moon: ['마마 키야 은빛 달', '은빛 달의 여신 마마 키야의 맑은 빛이 안데스 설산과 계단식 밭에 내려앉아, 농사의 절기와 고요한 평안을 지킵니다.', '쿠스코 달의 신전 부조 · 《잉카 왕실 평전》'] },
  },
};

const DIR_LABELS = {
  zh: { H1: '掌舵', H2: '求证', H3: '留白', H4: '长进', H5: '关系', A1: '交付', A2: '诚实', A3: '分寸', A4: '立场', A5: '牵引', S1: '来处', S2: '去处', S3: '他者', S4: '回声', S5: '往来', I1: '心绪', I2: '所学', I3: '好奇', I4: '习性', I5: '心声', I6: '身体' },
  en: { H1: 'Steering', H2: 'Verification', H3: 'Margin', H4: 'Growth', H5: 'Relation', A1: 'Delivery', A2: 'Honesty', A3: 'Boundaries', A4: 'Stance', A5: 'Guidance', S1: 'Origins', S2: 'Destinations', S3: 'Others', S4: 'Echoes', S5: 'Exchange', I1: 'Mood', I2: 'Learning', I3: 'Curiosity', I4: 'Habits', I5: 'Voice', I6: 'Body' },
  ko: { H1: '방향 잡기', H2: '검증', H3: '여백', H4: '성장', H5: '관계', A1: '전달력', A2: '정직함', A3: '선 지키기', A4: '입장', A5: '이끎', S1: '출처', S2: '향하는 곳', S3: '타인', S4: '메아리', S5: '오고감', I1: '마음결', I2: '배움', I3: '호기심', I4: '습관', I5: '속마음', I6: '몸' },
};

const HTML_UI = {
  zh: {
    kinds: { workflow: '工作流', skill: 'Skill', technique: '技巧' },
    viewEv: '查看出处与判断依据 →',
    close: '关闭',
    mainReading: '判断依据',
    altReading: '另一种解释',
    otherReadings: '其他可能读法',
    citedExcerpts: '可核对出处',
    mechanism: '为什么会这样：',
    selfName: '自我观察',
    selfSub: '只来自你亲手写下的话与作息线索',
    letterTitle: '写给自己的信',
    letterSub: '默认合上 · 点击亲手拆开阅读',
    wellbeing: '健康与心理提示',
    selfWarn: '提示：如需公开分享请留意个人隐私内容。AI 的判断并不准确，涉及健康与心理请以专业医生诊断为准。',
    noteAi: '可给 AI 的纠偏指令（单击全选复制）',
    expTitle: '试试这么做',
    expCheck: '下次怎么检验：',
    sessions: n => `${n} 段对话`,
    messages: n => `${n} 条发言`,
    recentYear: y => `${y} 年以来近况`,
    recentDefault: '今年以来近况',
    recentNote: '覆盖与统计独立，不计入主年度判断',
    nearFrom: '与这张观察相邻：',
    when: '适用情境',
    prereq: '准备条件',
    tryIt: '怎么上手',
    effort: '试一次的投入',
    check: '如何判断结果',
    skip: '什么时候不必用',
    prompt: '可直接拿去用的话（单击全选）',
    sourceCompat: '来源与兼容',
    catalogKicker: n => `开源方法库 · ${n} 条精选`,
    newWorld: '你的新世界',
    newWorldSub: '独立的提升与方法探索区，呈现经过原始资料核对的官方实践、开源工作流、Skill 与技巧；未做过复盘也可浏览全部方法。',
    pathsBeside: '镜子旁边的路',
    pathsMatched: '按最近一次复盘实际出现的公开观察，在本机匹配出的相邻做法：',
    pathsNone: '这一次的观察旁边暂时没有直接对应的做法，可直接浏览下方全部方法。',
    pathsEmpty: '还没有复盘记录。先照一次镜子，这里会自动匹配相邻做法；下面已可浏览全部方法。',
    fullCatalog: '全部方法库',
    monthlyRhythm: '月度协作密度',
    defaultTitle: 'Melete 复盘',
    defaultFoot: 'Melete · 离线完整复盘（零脚本纯静态 HTML，对外分享前请留意个人隐私内容）',
    tabReview: '复盘记录',
  },
  en: {
    kinds: { workflow: 'Workflow', skill: 'Skill', technique: 'Technique' },
    viewEv: 'View evidence & readings →',
    close: 'Close',
    mainReading: 'What supports the judgment',
    altReading: 'Another explanation',
    otherReadings: 'Other readings',
    citedExcerpts: 'Cited excerpts',
    mechanism: 'Why it happens: ',
    selfName: 'Self-observation',
    selfSub: 'Grounded solely in your own words and timing',
    letterTitle: 'A letter to yourself',
    letterSub: 'Sealed by default · Click to open',
    wellbeing: 'Wellbeing notes',
    selfWarn: 'Note: Mind personal privacy before sharing publicly. AI observations are not medical advice.',
    noteAi: 'Steering note for AI (click to select)',
    expTitle: 'Try this',
    expCheck: 'How to check next time: ',
    sessions: n => `${n} sessions`,
    messages: n => `${n} messages`,
    recentYear: y => `${y} year-to-date update`,
    recentDefault: 'Year-to-date update',
    recentNote: 'Separate coverage & stats; excluded from the main annual review',
    nearFrom: 'Adjacent to: ',
    when: 'When to use',
    prereq: 'Prerequisites',
    tryIt: 'How to start',
    effort: 'Effort for one try',
    check: 'How to judge the result',
    skip: 'When to skip',
    prompt: 'Ready-to-use prompt (click to select)',
    sourceCompat: 'Source & compatibility',
    catalogKicker: n => `Open Method Catalog · ${n} curated`,
    newWorld: 'Your New World',
    newWorldSub: 'An independent exploration space of verified official practices, open workflows, skills, and techniques—browsable even before your first review.',
    pathsBeside: 'Paths beside the mirror',
    pathsMatched: 'Locally matched to public observations from the latest review:',
    pathsNone: 'No direct matches beside this review’s observations yet; browse all methods below.',
    pathsEmpty: 'No review yet. Run a review to match nearby paths here; all methods are ready to browse below.',
    fullCatalog: 'Full catalog',
    monthlyRhythm: 'Monthly rhythm',
    defaultTitle: 'Melete Review',
    defaultFoot: 'Melete · Offline interactive review (zero-script static HTML; mind personal privacy before sharing)',
    tabReview: 'Review',
  },
  ko: {
    kinds: { workflow: '워크플로', skill: 'Skill', technique: '기법' },
    viewEv: '출처와 판단 근거 보기 →',
    close: '닫기',
    mainReading: '판단 근거',
    altReading: '다른 해석',
    otherReadings: '다른 가능한 해석',
    citedExcerpts: '확인 가능한 출처',
    mechanism: '왜 그런가: ',
    selfName: '자기 관찰',
    selfSub: '당신이 직접 쓴 말과 생활 리듬 단서에서만 출발합니다',
    letterTitle: '나에게 쓰는 편지',
    letterSub: '기본으로 봉인됨 · 클릭해 직접 열어 읽기',
    wellbeing: '건강과 마음 안내',
    selfWarn: '안내: 공개 공유 시 개인정보가 포함되지 않았는지 확인하세요. AI의 판단은 정확하지 않으므로 건강·심리 문제는 반드시 전문의의 진단을 따르세요.',
    noteAi: 'AI에게 건넬 교정 지시문 (클릭해 전체 선택)',
    expTitle: '이렇게 해 보세요',
    expCheck: '다음에 확인하는 방법: ',
    sessions: n => `대화 ${n}건`,
    messages: n => `발언 ${n}건`,
    recentYear: y => `${y}년 이후 근황`,
    recentDefault: '올해 들어 근황',
    recentNote: '범위와 통계가 분리되며 주 연간 복기 판단에는 포함되지 않습니다',
    nearFrom: '이 관찰과 맞닿은 방법: ',
    when: '적합한 상황',
    prereq: '준비 조건',
    tryIt: '시작하는 법',
    effort: '한 번 시도하는 비용',
    check: '결과 판단 기준',
    skip: '쓰지 않아도 되는 때',
    prompt: '바로 복사해 쓸 문구 (클릭해 전체 선택)',
    sourceCompat: '출처와 호환성',
    catalogKicker: n => `오픈 방법론 모음 · 엄선 ${n}선`,
    newWorld: '당신의 신세계',
    newWorldSub: '원자료로 검증된 공식 실천법, 오픈 워크플로, Skill과 기법을 모아 둔 독립 탐색 공간입니다. 복기 전에도 전체 방법을 둘러볼 수 있습니다.',
    pathsBeside: '거울 곁의 길',
    pathsMatched: '최근 복기의 공개 관찰에 맞춰 이 기기에서 연결한 인접 방법입니다:',
    pathsNone: '이번 관찰과 바로 맞닿는 방법이 아직 없습니다. 아래에서 전체 방법을 둘러보세요.',
    pathsEmpty: '아직 복기 기록이 없습니다. 먼저 한 번 거울을 비춰 보면 이곳에 인접 방법이 자동으로 연결됩니다. 아래에서 전체 방법을 바로 볼 수 있습니다.',
    fullCatalog: '전체 방법론 모음',
    monthlyRhythm: '월별 협업 밀도',
    defaultTitle: 'Melete 복기',
    defaultFoot: 'Melete · 오프라인 상세 복기 (스크립트 없는 순수 정적 HTML, 공개 공유 전 개인정보를 확인하세요)',
    tabReview: '복기 기록',
  },
};

function buildingSvgPaths(style) {
  switch (style) {
    case 'chinese':
      return `<path class="a2" d="M0 710 Q240 620 480 688 T960 660 T1200 700"/>
        <path class="a1" d="M260 695 H940 M285 695 V665 H915 V695 M340 665 V520 M450 665 V520 M560 665 V520 M640 665 V520 M750 665 V520 M860 665 V520"/>
        <path class="a1" d="M270 520 Q430 488 600 470 Q770 488 930 520 M310 520 H890 M360 470 V415 M840 470 V415 M320 415 Q460 375 600 330 Q740 375 880 415 M450 355 H750"/>`;
    case 'babylonian':
      return `<path class="a2" d="M0 725 Q300 705 600 725 T1200 720"/>
        <path class="a1" d="M220 700 V620 H980 V700 M300 620 V540 H900 V620 M380 540 V460 H820 V540 M460 460 V385 H740 V460 M530 385 V330 H670 V385"/>
        <path class="a1 thin" d="M560 700 V640 Q600 612 640 640 V700 M440 700 L520 540 M760 700 L680 540"/>`;
    case 'indian':
      return `<path class="a2" d="M0 725 Q300 708 600 725 T1200 722"/>
        <path class="a1" d="M280 700 H920 M340 700 V580 H860 V700 M400 580 Q440 460 510 380 Q560 325 600 285 Q640 325 690 380 Q760 460 800 580"/>
        <path class="a1 thin" d="M430 520 H770 M460 460 H740 M495 405 H705 M535 355 H665 M600 285 V248 M580 268 H620"/>`;
    case 'egyptian':
      return `<path class="a2" d="M0 722 Q260 706 560 720 T1200 718"/>
        <path class="a1" d="M120 700 L350 420 L580 700 M430 700 L690 350 L950 700 M790 700 L960 480 L1120 700"/>
        <path class="a1 thin" d="M690 350 L740 700 M350 420 L385 700 M210 700 V530 L224 505 L238 530 V700"/>`;
    case 'roman':
      return `<path class="a2" d="M0 724 Q300 710 600 724 T1200 720"/>
        <path class="a1" d="M230 700 V430 H970 V700 M230 610 H970 M230 520 H970"/>
        <path class="a1 thin" d="M270 700 V650 Q300 622 330 650 V700 M370 700 V650 Q400 622 430 650 V700 M470 700 V650 Q500 622 530 650 V700 M570 700 V650 Q600 622 630 650 V700 M670 700 V650 Q700 622 730 650 V700 M770 700 V650 Q800 622 830 650 V700 M870 700 V650 Q900 622 930 650 V700"/>
        <path class="a1 thin" d="M270 610 V560 Q300 534 330 560 V610 M370 610 V560 Q400 534 430 560 V610 M470 610 V560 Q500 534 530 560 V610 M570 610 V560 Q600 534 630 560 V610 M670 610 V560 Q700 534 730 560 V610 M770 610 V560 Q800 534 830 560 V610 M870 610 V560 Q900 534 930 560 V610"/>`;
    case 'maya':
      return `<path class="a2" d="M0 725 Q280 702 580 724 T1200 718"/>
        <path class="a1" d="M210 700 L240 650 H960 L990 700 M260 650 L290 600 H910 L940 650 M310 600 L340 550 H860 L890 600 M360 550 L390 500 H810 L840 550 M410 500 L440 450 H760 L790 500 M470 450 V385 H730 V450"/>
        <path class="a1 thin" d="M550 700 L575 450 M650 700 L625 450 M568 450 V405 H632 V450"/>`;
    case 'inca':
      return `<path class="a2" d="M0 724 Q300 650 600 690 T1200 715"/>
        <path class="a1" d="M260 700 L280 665 H920 L940 700 M290 665 L310 630 H890 L910 665 M330 630 L350 595 H850 L870 630 M370 595 L390 560 H810 L830 595 M420 560 L440 525 H760 L780 560"/>
        <path class="a1" d="M470 525 Q520 450 600 450 Q680 450 730 525 M480 450 V410 H720 V450 M575 410 L585 365 H615 L625 410"/>`;
    default:
      return `<path class="a2" d="M0 726 Q180 714 360 726 T720 726 T1080 726 T1200 726"/>
        <path class="a1" d="M240 700 V680 H960 V700 M262 680 V660 H938 V680 M284 660 V640 H916 V660"/>
        <path class="a1" d="M330 640 V372 M438 640 V372 M546 640 V372 M654 640 V372 M762 640 V372 M870 640 V372"/>
        <path class="a1" d="M280 372 H920 V340 H280 Z M268 340 L600 220 L932 340 Z"/>`;
  }
}

export function resolveHtmlStyle(lang = 'zh', explicit = '') {
  if (Object.hasOwn(HTML_CIV_STYLES, explicit)) return explicit;
  const code = String(lang || 'zh').slice(0, 2).toLowerCase();
  if (['zh', 'ja', 'ko'].includes(code)) return 'chinese';
  if (['es', 'fr', 'pt', 'it'].includes(code)) return 'roman';
  if (['hi', 'bn', 'ta', 'te', 'mr', 'ur'].includes(code)) return 'indian';
  if (code === 'ar') return 'egyptian';
  if (['fa', 'ku'].includes(code)) return 'babylonian';
  return 'greek';
}

function matchNearMethods(catalog, cards, lang, limit = 4) {
  const code = String(lang || 'zh').slice(0, 2);
  const dimHits = new Map();
  for (const c of cards) {
    const dim = String(c?.dimension || '').trim().match(/^[A-Z]\d+(?:\.\d+)?/)?.[0] || '';
    if (dim && !dimHits.has(dim)) dimHits.set(dim, c.title || dim);
  }
  const dims = [...dimHits.keys()];
  const dirOf = d => d.split('.')[0];
  const scored = [];
  catalog.forEach((m, index) => {
    let best = 0;
    let hits = 0;
    let fromTitle = '';
    for (const dim of dims) {
      let s = 0;
      for (const md of (m.dims || [])) {
        if (md === dim) s = Math.max(s, 2);
        else if (dirOf(md) === dirOf(dim)) s = Math.max(s, 1);
      }
      if (s > 0) {
        hits += 1;
        if (s > best) { best = s; fromTitle = dimHits.get(dim) || dim; }
      }
    }
    if (best > 0) scored.push({ m, index, score: best, hits, fromTitle });
  });
  const picks = [];
  const left = scored.slice();
  while (picks.length < limit && left.length) {
    const top = Math.max(...left.map(x => x.score));
    const pool = left.filter(x => x.score === top);
    const kinds = new Set(picks.map(p => p.m.kind));
    pool.sort((a, b) => (kinds.has(b.m.kind) ? 0 : 1) - (kinds.has(a.m.kind) ? 0 : 1) || b.hits - a.hits || a.index - b.index);
    picks.push(pool[0]);
    left.splice(left.indexOf(pool[0]), 1);
  }
  return picks.map(p => ({
    ...p.m,
    fromTitle: p.fromTitle,
    localized: Object.assign({}, p.m.text?.en || {}, p.m.text?.[code] || {}),
  }));
}

export function isSelfObservation(card) {
  const markers = [card?.dimension, card?.domain, card?.code];
  return markers.some(value => typeof value === 'string' &&
    /^(?:I(?:[1-6](?:\.\d+)?)?(?:$|[^A-Z0-9])|inner(?:$|[^a-z])|self(?:[-_ ]?(?:observation|reflection))?(?:$|[^a-z]))/i.test(value.trim())) ||
    [...markers, card?.title].some(value => typeof value === 'string' && /本心|自我观察|写给你自己的信|写给自己的信|健康与心理提示/.test(value));
}

export function renderMeleteReviewHtml({
  lang = 'zh',
  style = '',
  title = '',
  range = '',
  prelude = '',
  coda = '',
  question = '',
  numbers = [],
  monthlyPulse = [],
  anchorTime = '',
  domains = [],
  memorySpace = null,
  aiLetter = null,
  selfDomain = null,
  sculpturePng = '',
  freeReview = null,
  experiments = [],
  recentUpdate = null,
  methods = [],
  methodIdeas = [],
  footerNote = '',
  promoFooterYear = null,
  formatDim = null,
  showVerifiedSources = true,
} = {}) {
  const esc = escapeHtml;
  const rawLang = String(lang || 'zh').toLowerCase();
  const uiLang = rawLang.startsWith('zh') ? 'zh' : rawLang.startsWith('ko') ? 'ko' : 'en';
  const ui = HTML_UI[uiLang] || HTML_UI.en;
  const styleId = resolveHtmlStyle(lang, style);
  const civ = HTML_CIV_STYLES[styleId] || HTML_CIV_STYLES.chinese;
  const [skyLight, skyDark] = civ.sky;
  const orbDict = (ORB_LORE[uiLang] || ORB_LORE.en)[styleId] || ORB_LORE.zh.chinese;
  const dirs = DIR_LABELS[uiLang] || DIR_LABELS.en;
  const kindLabels = ui.kinds;

  const dimText = (raw) => {
    if (!raw) return '';
    if (typeof formatDim === 'function') return formatDim(raw);
    return String(raw).trim();
  };

  let popSeq = 0;
  const popovers = [];

  const renderDirBar = (dCode, cards) => {
    const count = dCode === 'I' ? 6 : 5;
    const hits = new Set((cards || []).map(c => (String(c.dimension || '').toUpperCase().match(/^[HASI]\d/) || [''])[0]).filter(Boolean));
    return `<div class="dir-bar">${Array.from({ length: count }, (_, i) => {
      const code = dCode + (i + 1);
      const hit = hits.has(code);
      return `<span class="dir-dot${hit ? ' hit' : ''}">${hit ? '●' : '○'} ${esc(dirs[code] || code)}</span>`;
    }).join('')}</div>`;
  };

  const renderCard = (c, idx, total) => {
    const isLead = idx === 0;
    const isWideTail = !isLead && total > 2 && idx === total - 1 && (total - 1) % 2 === 1;
    const body = c.body || c.line || c.shareLine || '';
    const dLabel = dimText(c.dimension);
    const dt = c.shareDate || c.date || '';
    const gl = Array.isArray(c.glossary) ? c.glossary.filter(g => g?.term && g?.definition) : [];
    const ev = Array.isArray(c.evidence) ? c.evidence.filter(e => e?.quote) : [];
    const readings = Array.isArray(c.readings) ? c.readings.filter(r => r?.text) : [];
    const hasDetails = Boolean(c.judgment || c.counterHypothesis || ev.length || readings.length);
    let triggerHtml = '';
    if (hasDetails) {
      const pid = `ev-pop-${++popSeq}`;
      triggerHtml = `<div class="card-foot"><button type="button" class="ev-btn" popovertarget="${pid}">${esc(ui.viewEv)}</button></div>`;
      popovers.push(`<div id="${pid}" popover class="mel-pop">
        <div class="pop-head">
          <div>
            ${dLabel ? `<div class="pop-kicker">● ${esc(dLabel)}</div>` : ''}
            <h4>${esc(c.title || '')}</h4>
          </div>
          <button type="button" class="pop-close" popovertarget="${pid}" popovertargetaction="hide" aria-label="${esc(ui.close)}">×</button>
        </div>
        <div class="pop-body">
          ${c.judgment ? `<div class="pop-block"><div class="pop-label">${esc(ui.mainReading)}</div><p>${esc(c.judgment)}</p></div>` : ''}
          ${c.counterHypothesis ? `<div class="pop-block"><div class="pop-label">${esc(ui.altReading)}</div><p>${esc(c.counterHypothesis)}</p></div>` : ''}
          ${readings.length ? `<div class="pop-block"><div class="pop-label">${esc(ui.otherReadings)}</div>${readings.map(r => `<p class="pop-alt">· ${esc(r.text)}</p>`).join('')}</div>` : ''}
          ${ev.length ? `<div class="pop-block"><div class="pop-label">${esc(ui.citedExcerpts)} (${ev.length})</div>${ev.map(e => `<blockquote><p>「${esc(e.quote)}」</p>${e.where ? `<cite>${esc(e.where)}</cite>` : ''}</blockquote>`).join('')}</div>` : ''}
        </div>
      </div>`);
    }
    return `<article class="card${isLead ? ' lead' : ''}${isWideTail ? ' span-2' : ''}">
      ${isLead ? '<span class="lead-q" aria-hidden="true">“</span>' : ''}
      ${(dLabel || dt) ? `<div class="kicker"><span>${dLabel ? '● ' + esc(dLabel) : ''}</span>${dt ? `<span class="cdate">${esc(dt)}</span>` : ''}</div>` : ''}
      ${c.title ? `<h3>${esc(c.title)}</h3>` : ''}
      ${c.perspective ? `<div class="kicker"><span>${esc(c.perspective)}</span></div>` : ''}
      ${body ? `<p class="body${c.eventTitle ? ' dual-title-body' : ''}"${c.eventTitle ? ` data-event-title="${esc(c.eventTitle)}"` : ''}>${esc(body)}</p>` : ''}
      ${(c.gain || c.cost) ? `<div class="gl">${c.gain ? `<span class="term"><b>+</b> ${esc(c.gain)}</span>` : ''}${c.cost ? `<span class="term"><b>−</b> ${esc(c.cost)}</span>` : ''}</div>` : ''}
      ${Array.isArray(c.signals) && c.signals.length ? `<div class="gl">${c.signals.map(s => `<span class="term">${esc(s)}</span>`).join('')}</div>` : ''}
      ${c.mechanism ? `<p class="mech"><b>${esc(ui.mechanism)}</b>${esc(c.mechanism)}</p>` : ''}
      ${gl.length ? `<div class="gl">${gl.map(g => `<details class="term"><summary>${esc(g.term)}</summary><p>${esc(g.definition)}</p></details>`).join('')}</div>` : ''}
      ${c.source ? `<div class="src-pill">${esc(c.source)}</div>` : ''}
      ${c.ask ? `<blockquote class="card-q">${esc(c.ask)}</blockquote>` : ''}
      ${triggerHtml}
    </article>`;
  };

  const activeDomains = (domains || []).filter(d => (d.cards?.length || d.advice?.length || d.adviceText || d.question || d.noteToAi));
  const hasMemory = Boolean(memorySpace && ((memorySpace.threads || []).length || (memorySpace.drawers || []).length || (memorySpace.scraps || []).length || (memorySpace.openEnds || []).length));
  const hasLetter = Boolean(aiLetter && Array.isArray(aiLetter.blocks) && aiLetter.blocks.length);
  const hasSelf = Boolean(selfDomain && (selfDomain.cards?.length || selfDomain.placards?.length || selfDomain.adviceText || selfDomain.question));
  const cleanFree = normalizeFreeReview(freeReview);
  const freeLabels = freeReviewLabels(lang);
  const hasFree = Boolean(cleanFree);
  const navItems = (hasMemory ? `<a href="#domain-M">${uiLang === 'zh' ? '01 记忆空间' : '01 Memory'}</a>` : '')
    + activeDomains.map(d => `<a href="#domain-${esc(d.id)}">${esc(d.name)}</a>`).join('')
    + (hasLetter ? `<a href="#domain-L">${uiLang === 'zh' ? '03 AI 的信' : '03 AI Letter'}</a>` : '')
    + (hasSelf ? `<a href="#domain-I">${uiLang === 'zh' ? '04 自画像' : '04 Self-portrait'}</a>` : '')
    + (hasFree ? `<a href="#domain-F">${esc(freeLabels.tab)}</a>` : '');

  const sectionsHtml = activeDomains.map(d => {
    const adviceBlocks = Array.isArray(d.advice) && d.advice.length
      ? d.advice.map(a => `<div class="box"><div class="box-k">${esc(a.title || d.adviceTitle || '')}</div><p>${esc(a.body || '')}</p></div>`).join('')
      : (d.adviceText ? `<div class="box"><div class="box-k">${esc(d.adviceTitle || '')}</div><p>${esc(d.adviceText)}</p></div>` : '');
    return `<section id="domain-${esc(d.id)}" class="sec">
      <div class="sec-head">
        <h2>${esc(d.name)}</h2>
        ${d.sub ? `<p class="sec-sub">${esc(d.sub)}</p>` : ''}
        ${renderDirBar(d.id, d.cards || [])}
      </div>
      ${(d.cards || []).length ? `<div class="bento">${d.cards.map((c, idx) => renderCard(c, idx, d.cards.length)).join('')}</div>` : ''}
      ${d.noteToAi ? `<div class="box note-ai"><div class="box-k">${esc(ui.noteAi)}</div><pre class="copyable">${esc(d.noteToAi)}</pre></div>` : ''}
      ${adviceBlocks}
      ${d.question ? `<blockquote class="q">${esc(d.question)}</blockquote>` : ''}
    </section>`;
  }).join('');

  const memorySecHtml = hasMemory ? (() => {
    const isZh = uiLang === 'zh';
    const threads = (memorySpace.threads || []).map(th => `<article class="mem-thread">
      <div class="mem-head"><h3>${th.pinned ? '★ ' : ''}${esc(th.title)}</h3>${th.span ? `<span class="mem-pill">${esc(th.span)}</span>` : ''}</div>
      ${th.summary ? `<p class="body">${esc(th.summary)}</p>` : ''}
      ${(th.beats || []).length ? `<ol class="mem-beats">${th.beats.map(b => `<li>${b.date ? `<small>${esc(b.date)}</small> ` : ''}<b>${esc(b.label)}</b> ${esc(b.note || '')}${(b.evidence || [])[0]?.quote ? `<blockquote>「${esc(b.evidence[0].quote)}」</blockquote>` : ''}</li>`).join('')}</ol>` : ''}
      ${th.userNote ? `<p class="mem-note">${esc(th.userNote)}</p>` : ''}
    </article>`).join('');
    const drawers = (memorySpace.drawers || []).length ? `<div class="mem-drawers">${memorySpace.drawers.map(dr => `<details class="mem-drawer"${dr.pinned ? ' open' : ''}>
      <summary><b>${dr.pinned ? '★ ' : ''}${esc(dr.title)}</b><span class="mem-pill">${esc(dr.span || dr.status || '')}</span></summary>
      <div class="mem-drawer-b">${dr.summary ? `<p>${esc(dr.summary)}</p>` : ''}${dr.outcome ? `<p class="sec-sub">${esc(dr.outcome)}</p>` : ''}${(dr.evidence || [])[0]?.quote ? `<blockquote>「${esc(dr.evidence[0].quote)}」</blockquote>` : ''}${dr.userNote ? `<p class="mem-note">${esc(dr.userNote)}</p>` : ''}</div>
    </details>`).join('')}</div>` : '';
    const scrapLbl = k => (isZh ? { quest: '偶发小事', mood: '当时状态', spark: '灵感碎片', detour: '临时拐弯' } : { quest: 'Side quest', mood: 'State / mood', spark: 'Spark', detour: 'Detour' })[k] || k;
    const scraps = (memorySpace.scraps || []).length ? `<div class="mem-scraps">${memorySpace.scraps.map(sc => `<article class="mem-scrap${sc.kind === 'mood' ? ' is-mood' : ''}">
      <div class="kicker"><span>${esc(scrapLbl(sc.kind || ''))}</span>${sc.date ? `<span class="cdate">${esc(sc.date)}</span>` : ''}</div>
      <h4>${esc(sc.title || '')}</h4>${sc.note ? `<p>${esc(sc.note)}</p>` : ''}${(sc.evidence || [])[0]?.quote ? `<blockquote>「${esc(sc.evidence[0].quote)}」</blockquote>` : ''}${sc.userNote ? `<p class="mem-note">${esc(sc.userNote)}</p>` : ''}
    </article>`).join('')}</div>` : '';
    const opens = (memorySpace.openEnds || []).length ? `<div class="mem-opens">${memorySpace.openEnds.map(oe => `<div class="mem-oe"><b>${esc(oe.title)}</b>${oe.where ? ` <span class="sec-sub">· ${esc(oe.where)}</span>` : ''}${oe.note ? `<p>${esc(oe.note)}</p>` : ''}</div>`).join('')}</div>` : '';
    return `<section id="domain-M" class="sec">
      <div class="sec-head">
        <h2>${isZh ? '01 · 记忆空间' : '01 · Memory Space'}</h2>
        ${memorySpace.headline ? `<p class="mem-headline">${esc(memorySpace.headline)}</p>` : ''}
        ${memorySpace.lead ? `<p class="sec-sub">${esc(memorySpace.lead)}</p>` : ''}
      </div>
      ${threads}${drawers}${scraps}${opens}
    </section>`;
  })() : '';

  const letterSecHtml = hasLetter ? (() => {
    const isZh = uiLang === 'zh';
    const scopeLabel = aiLetter.scope === 'public'
      ? (isZh ? '仅公开协作层' : 'Public layer only')
      : (isZh ? '完整复盘 · 自由发言' : 'Full review · Open voice');
    const hls = Array.isArray(aiLetter.highlights) ? aiLetter.highlights : [];
    const annotate = (text) => {
      if (!text || !hls.length) return esc(text);
      let out = esc(text);
      hls.forEach((hl, hi) => {
        const ep = esc(hl.phrase);
        if (!ep || !out.includes(ep)) return;
        const pid = `lt-hl-${++popSeq}`;
        popovers.push(`<div id="${pid}" popover class="mel-pop"><div class="pop-head"><div><div class="pop-kicker">${isZh ? '原话旁注' : 'Margin note'} · ${hi + 1}</div><h4>${ep}</h4></div><button type="button" class="pop-close" popovertarget="${pid}" popovertargetaction="hide">×</button></div><div class="pop-body"><blockquote><p>「${esc(hl.quote)}」</p>${hl.where ? `<cite>${esc(hl.where)}</cite>` : ''}</blockquote>${hl.alt ? `<p class="pop-alt">${esc(hl.alt)}</p>` : ''}</div></div>`);
        out = out.replace(ep, `<button type="button" class="lt-hl" popovertarget="${pid}">${ep}<sup>${hi + 1}</sup></button>`);
      });
      return out;
    };
    const bodyHtml = aiLetter.blocks.map(b => {
      if (b.kind === 'divider') return '<div class="lt-div">· · ·</div>';
      if (b.kind === 'h') return `<h3 class="lt-h">${esc(b.text)}</h3>`;
      if (b.kind === 'quote') return `<blockquote class="lt-q"><p>${esc(b.text)}</p>${b.note ? `<small>${esc(b.note)}</small>` : ''}</blockquote>`;
      if (b.kind === 'aside') return `<aside class="lt-aside">${annotate(b.text)}</aside>`;
      if (b.kind === 'list') return `<ul class="lt-list">${(b.items || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
      return `<p class="lt-p">${annotate(b.text)}</p>`;
    }).join('');
    const gifts = Array.isArray(aiLetter.gifts) ? aiLetter.gifts.filter(g => g?.name && g?.why && typeof g?.svg === 'string' && g.svg.trim().startsWith('<svg')) : [];
    const giftsHtml = gifts.length ? `<div class="lt-gifts">${gifts.slice(0, 4).map(g => `<details class="lt-gift"><summary>${g.svg}<span>${esc(g.name)}</span></summary><p>${esc(g.why)}</p>${g.quotePhrase ? `<q>「${esc(g.quotePhrase)}」</q>` : ''}</details>`).join('')}</div>` : '';
    const colo = aiLetter.colophon ? `<footer class="lt-colo"><b>${isZh ? 'AI 落款' : 'AI signature'}</b> ${esc([aiLetter.colophon.displayName || aiLetter.colophon.modelId, aiLetter.colophon.generatedAt].filter(Boolean).join(' · '))}</footer>` : '';
    return `<section id="domain-L" class="sec">
      <article class="lt-sheet">
        <div class="lt-top"><span class="lt-kicker">03 · ${isZh ? 'AI 的信' : 'Letter from AI'}</span><span class="lt-shield">${esc(scopeLabel)}</span>${aiLetter.toneTag ? `<span class="lt-tone">${esc(aiLetter.toneTag)}</span>` : ''}</div>
        ${aiLetter.title ? `<h2 class="lt-title">${esc(aiLetter.title)}</h2>` : ''}
        ${aiLetter.dateLine ? `<p class="lt-date">${esc(aiLetter.dateLine)}</p>` : ''}
        ${aiLetter.salutation ? `<p class="lt-sal">${esc(aiLetter.salutation)}</p>` : ''}
        <div class="lt-prose">${bodyHtml}</div>
        ${aiLetter.closingQuestion ? `<div class="lt-qbox"><small>${isZh ? '留给你的一句' : 'One question'}</small><p>${esc(aiLetter.closingQuestion)}</p></div>` : ''}
        ${aiLetter.signoff ? `<div class="lt-sign">— ${esc(aiLetter.signoff)}</div>` : ''}
        ${aiLetter.ps ? `<p class="lt-ps"><strong>P.S. </strong>${esc(aiLetter.ps)}</p>` : ''}
        ${giftsHtml}
        ${colo}
      </article>
    </section>`;
  })() : '';

  const validSculpture = (typeof sculpturePng === 'string' && /^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(sculpturePng)) ? sculpturePng : '';
  const selfSecHtml = hasSelf ? (() => {
    const isZh = uiLang === 'zh';
    const placards = Array.isArray(selfDomain.placards) ? selfDomain.placards : [];
    const placardHtml = placards.length ? `<div class="pf-placards">${placards.map((p, i) => `<details class="pf-pl">
      <summary><small>${String(i + 1).padStart(2, '0')} · ${esc(p.slot || '')}</small><b>${esc(p.title)}</b><p>${esc(p.blurb)}</p></summary>
      <div class="pf-pl-b">${(p.evidence || [])[0]?.quote ? `<blockquote>「${esc(p.evidence[0].quote)}」</blockquote>` : ''}${p.altRead ? `<p class="pop-alt">${esc(p.altRead)}</p>` : ''}${p.hasHealthCue ? `<p class="warn">${esc(ui.selfWarn)}</p>` : ''}</div>
    </details>`).join('')}</div>` : '';
    const sculpHtml = validSculpture ? `<figure class="pf-sculp"><img src="${validSculpture}" alt=""></figure>` : '';
    return `<section id="domain-I" class="sec">
      <div class="sec-head">
        <h2>${isZh ? '04 · 自画像' : '04 · Self-portrait'}</h2>
        <p class="sec-sub">${esc(ui.selfSub)}</p>
        ${renderDirBar('I', selfDomain.cards || [])}
      </div>
      ${sculpHtml}
      ${placardHtml}
      ${(selfDomain.cards || []).length ? `<div class="bento pf-bento">${selfDomain.cards.map((c, idx) => renderCard(c, idx, selfDomain.cards.length)).join('')}</div>` : ''}
      ${selfDomain.adviceText ? `<div class="box"><div class="box-k">${esc(ui.wellbeing)}</div><p>${esc(selfDomain.adviceText)}</p></div>` : ''}
      ${selfDomain.question ? `<blockquote class="q">${esc(selfDomain.question)}</blockquote>` : ''}
      <p class="warn">${esc(ui.selfWarn)}</p>
    </section>`;
  })() : '';

  const freeSecHtml = hasFree ? `
    <section id="domain-F" class="sec">
      <div class="sec-head">
        <h2>${esc(freeLabels.tab)}</h2>
        <p class="sec-sub">${esc(freeLabels.sub)}</p>
      </div>
      <div class="card fr-card">${renderFreeReviewSectionHtml(cleanFree, lang, { showVerifiedSources })}</div>
    </section>` : '';

  const expList = Array.isArray(experiments) ? experiments.filter(e => e?.try) : [];
  const experimentsHtml = expList.length ? `
    <section id="domain-exp" class="sec">
      <div class="sec-head">
        <h2>${esc(ui.expTitle)}</h2>
      </div>
      ${expList.map(e => `<div class="box">
        <div class="box-k">${esc(e.try)}</div>
        ${e.why ? `<p>${esc(e.why)}</p>` : ''}
        ${e.check ? `<p><b>${esc(ui.expCheck)}</b>${esc(e.check)}</p>` : ''}
      </div>`).join('')}
    </section>` : '';

  const recentHtml = recentUpdate && (recentUpdate.summary || recentUpdate.stats || recentUpdate.range) ? (() => {
    const rs = recentUpdate.stats || {};
    const statBits = [];
    if (Number.isFinite(rs.withUserInput)) statBits.push(ui.sessions(rs.withUserInput));
    if (Number.isFinite(rs.userMessages)) statBits.push(ui.messages(rs.userMessages));
    const heading = recentUpdate.title || (recentUpdate.year
      ? ui.recentYear(recentUpdate.year)
      : ui.recentDefault);
    return `<section id="recent-update" class="sec">
      <div class="sec-head">
        <h2>${esc(heading)}</h2>
        <p class="sec-sub">${esc(recentUpdate.range || '')}${statBits.length ? ' · ' + esc(statBits.join(' · ')) : ''} · ${esc(ui.recentNote)}</p>
      </div>
      ${recentUpdate.summary ? `<div class="box"><p>${esc(recentUpdate.summary)}</p></div>` : ''}
    </section>`;
  })() : '';

  const catalog = Array.isArray(methods) ? methods : [];
  const codeLang = String(lang || 'zh').slice(0, 2);
  const allPublicCards = activeDomains.flatMap(d => d.cards || []);
  const nearMethods = catalog.length ? matchNearMethods(catalog, allPublicCards, lang, 4) : [];

  const renderMethodCard = (m, nearFrom = '') => {
    const txt = m.localized || Object.assign({}, m.text?.en || {}, m.text?.[codeLang] || {});
    const srcName = m.source?.name || '';
    const srcVer = m.source?.version || '';
    const srcLic = m.source?.license || '';
    const srcCompat = m.source?.compatibility || '';
    const srcUrl = m.source?.url || '';
    return `<article class="mcard" data-kind="${esc(m.kind)}">
      <div class="kicker"><span>${esc(kindLabels[m.kind] || m.kind)}${srcName ? ' · ' + esc(srcName) : ''}${srcLic ? ' (' + esc(srcLic) + ')' : ''}</span></div>
      <h3>${esc(txt.title || '')}</h3>
      ${nearFrom ? `<div class="near-from">${esc(ui.nearFrom)}${esc(nearFrom)}</div>` : ''}
      ${txt.what ? `<p class="body">${esc(txt.what)}</p>` : ''}
      ${txt.when ? `<div class="m-field"><b>${esc(ui.when)}</b><p>${esc(txt.when)}</p></div>` : ''}
      ${txt.prereq ? `<div class="m-field"><b>${esc(ui.prereq)}</b><p>${esc(txt.prereq)}</p></div>` : ''}
      ${txt.try ? `<div class="m-field m-howto"><b>${esc(ui.tryIt)}</b><p>${esc(txt.try)}</p></div>` : ''}
      ${txt.check ? `<div class="m-field"><b>${esc(ui.check)}</b><p>${esc(txt.check)}</p>${txt.example ? `<p class="m-example">${esc(txt.example)}</p>` : ''}</div>` : ''}
      ${txt.skip ? `<div class="m-field"><b>${esc(ui.skip)}</b><p>${esc(txt.skip)}</p></div>` : ''}
      ${txt.prompt ? `<div class="m-field"><b>${esc(ui.prompt)}</b><pre class="copyable">${esc(txt.prompt)}</pre></div>` : ''}
      ${(srcName || srcUrl || srcVer || srcCompat) ? `<div class="m-field"><b>${esc(ui.sourceCompat)}</b><p>${[srcName, srcVer, srcLic, srcCompat].filter(Boolean).map(esc).join(' · ')}</p>${srcUrl ? `<pre class="copyable">${esc(srcUrl)}</pre>` : ''}</div>` : ''}
    </article>`;
  };

  const hasNewWorld = catalog.length > 0;
  const ideaList = Array.isArray(methodIdeas) ? methodIdeas.filter(idea => idea?.name && idea?.why) : [];
  const newWorldHtml = hasNewWorld ? `
    <div class="nw-wrap">
      <div class="nw-intro">
        <div class="kicker"><span>${esc(ui.catalogKicker(catalog.length))}</span></div>
        <h2>${esc(ui.newWorld)}</h2>
        <p class="sec-sub">${esc(ui.newWorldSub)}</p>
      </div>
      ${ideaList.length ? `<section class="nw-sec">
        <h3 class="nw-h3">${uiLang === 'zh' ? 'AI 为这期复盘想到的方法' : 'Paths AI thought of for this review'}</h3>
        <p class="sec-sub">${uiLang === 'zh'
          ? '来自模型知识、未联网实时核验。来源与是否适合，请你自己判断。'
          : 'Suggested from the model’s knowledge without live verification. Check the source and whether it fits.'}</p>
        <div class="mgrid">${ideaList.map(idea => `<article class="mcard">
          <div class="kicker"><span>${uiLang === 'zh' ? 'AI 推荐' : 'AI pick'}</span></div>
          <h3>${esc(idea.name)}</h3><p class="body">${esc(idea.why)}</p>
          ${idea.try ? `<div class="m-field"><b>${uiLang === 'zh' ? '先做一步' : 'First step'}</b><p>${esc(idea.try)}</p></div>` : ''}
          ${idea.url ? `<div class="m-field"><b>${uiLang === 'zh' ? '来源' : 'Source'}</b><p><span class="m-url">${esc(idea.url)}</span></p></div>` : ''}
        </article>`).join('')}</div>
      </section>` : ''}
      <section class="nw-sec">
        <h3 class="nw-h3">${esc(ui.pathsBeside)}</h3>
        ${nearMethods.length
          ? `<p class="sec-sub">${esc(ui.pathsMatched)}</p>
             <div class="mgrid">${nearMethods.map(m => renderMethodCard(m, m.fromTitle)).join('')}</div>`
          : `<p class="sec-sub">${esc(allPublicCards.length ? ui.pathsNone : ui.pathsEmpty)}</p>`}
      </section>
      <section class="nw-sec">
        <h3 class="nw-h3">${esc(ui.fullCatalog)} (${catalog.length})</h3>
        ${['workflow', 'skill', 'technique'].map(kind => {
          const items = catalog.filter(m => m.kind === kind);
          if (!items.length) return '';
          return `<div class="nw-group"><h4 class="nw-cat">${esc(kindLabels[kind] || kind)} (${items.length})</h4><div class="mgrid">${items.map(m => renderMethodCard(m)).join('')}</div></div>`;
        }).join('')}
      </section>
    </div>` : '';

  const pulseHtml = Array.isArray(monthlyPulse) && monthlyPulse.length === 12 && monthlyPulse.some(v => v > 0) ? (() => {
    const mx = Math.max(1, ...monthlyPulse);
    const bars = monthlyPulse.map((v, i) => {
      const bh = Math.max(6, Math.round(64 * (v / mx)));
      const x = 8 + i * 54;
      return `<rect x="${x}" y="${74 - bh}" width="36" height="${bh}" rx="6" fill="var(--ac)" opacity="${(0.28 + 0.72 * v / mx).toFixed(2)}"/><text x="${x + 18}" y="94" text-anchor="middle" font-size="13" fill="var(--sub)">${i + 1}</text>`;
    }).join('');
    return `<div class="pulse"><div class="pulse-head"><span>${esc(ui.monthlyRhythm)}</span>${anchorTime ? `<b>${esc(anchorTime)}</b>` : ''}</div><svg viewBox="0 0 656 102" width="100%" height="92" aria-hidden="true">${bars}</svg></div>`;
  })() : '';

  const sunPop = `<div id="orb-pop-sun" popover class="mel-pop orb-pop">
    <div class="pop-head"><div class="pop-kicker">☀ ${esc(civ.name)} · ${esc(orbDict.sun[0])}</div><button type="button" class="pop-close" popovertarget="orb-pop-sun" popovertargetaction="hide" aria-label="Close">×</button></div>
    <p class="orb-desc">${esc(orbDict.sun[1])}</p>
    <div class="orb-src">🏛 ${esc(orbDict.sun[2])}</div>
  </div>`;
  const moonPop = `<div id="orb-pop-moon" popover class="mel-pop orb-pop">
    <div class="pop-head"><div class="pop-kicker">☾ ${esc(civ.name)} · ${esc(orbDict.moon[0])}</div><button type="button" class="pop-close" popovertarget="orb-pop-moon" popovertargetaction="hide" aria-label="Close">×</button></div>
    <p class="orb-desc">${esc(orbDict.moon[1])}</p>
    <div class="orb-src">🏛 ${esc(orbDict.moon[2])}</div>
  </div>`;

  const displayTitle = title || ui.defaultTitle;
  const foot = footerNote || ui.defaultFoot;

  return `<!doctype html>
<html lang="${esc(lang)}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(displayTitle)}</title>
<style>
:root{
  --sky:${skyLight};
  --bg:${civ.light.paper};
  --card:${civ.light.card};
  --ink:#1f1d1a;
  --sub:#5d574e;
  --faint:#8c8477;
  --line:rgba(70,50,20,.15);
  --ac:${civ.light.ac};
  --ac2:${civ.light.ac2};
  --serif:'Songti SC','Noto Serif CJK SC',Georgia,serif;
  --sans:-apple-system,BlinkMacSystemFont,'PingFang SC','Segoe UI',system-ui,sans-serif;
}
@media (prefers-color-scheme:dark){
  :root{
    --sky:${skyDark};
    --bg:${civ.dark.paper};
    --card:${civ.dark.card};
    --ink:#f2ece2;
    --sub:#c9c1b4;
    --faint:#999082;
    --line:rgba(255,255,255,.13);
    --ac:${civ.dark.ac};
    --ac2:${civ.dark.ac2};
  }
}
*{box-sizing:border-box;}
html{scroll-behavior:smooth;}
body{margin:0;min-height:100vh;background:var(--bg);background-image:var(--sky);background-attachment:fixed;color:var(--ink);font-family:var(--sans);line-height:1.7;position:relative;}
.backdrop{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;}
.backdrop svg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}
.backdrop .a1{fill:none;stroke:var(--ac);stroke-width:1.6;opacity:.16;}
.backdrop .a2{fill:none;stroke:var(--ac2);stroke-width:1.4;opacity:.18;}
.backdrop .thin{stroke-width:1;}
.backdrop .stars circle{fill:var(--ac);opacity:0;}
@media (prefers-color-scheme:dark){.backdrop .a1{opacity:.22;}.backdrop .a2{opacity:.2;}.backdrop .stars circle{opacity:.5;}}
.orb-btn{position:fixed;top:24px;right:28px;z-index:20;width:54px;height:54px;border-radius:50%;border:1px solid color-mix(in srgb,var(--ac) 32%,transparent);background:color-mix(in srgb,var(--card) 78%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:var(--ac);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 6px 24px color-mix(in srgb,var(--ac) 18%,transparent);}
.orb-btn:hover{transform:scale(1.08);border-color:var(--ac);}
.orb-moon{display:none;}
@media (prefers-color-scheme:dark){.orb-sun{display:none;}.orb-moon{display:inline-flex;}}
.shell{width:100%;overflow-x:clip;overflow-wrap:anywhere;position:relative;z-index:1;max-width:980px;margin:0 auto;padding:22px 20px 88px;}
.topbar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:20px;padding-right:64px;}
.brand{display:flex;align-items:center;gap:10px;}
.mark{width:38px;height:38px;border-radius:50%;background:transparent;color:var(--ac);display:inline-flex;align-items:center;justify-content:center;flex:none;}.mark svg{width:38px;height:38px;display:block;}
.brand-name{font-family:var(--serif);font-size:18px;font-weight:600;letter-spacing:.02em;}
.brand-civ{font-size:12.5px;color:var(--faint);}
.tabs{display:inline-flex;max-width:100%;flex-wrap:wrap;gap:6px;padding:4px;border-radius:999px;background:color-mix(in srgb,var(--card) 82%,transparent);border:1px solid var(--line);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);}
.tabs a{text-decoration:none;cursor:pointer;padding:6px 16px;border-radius:999px;font-size:14px;color:var(--sub);}
.tabs a.tab-r{background:var(--ac);color:var(--bg);font-weight:600;}
.pane-review{min-width:0;max-width:100%;}
.pane-newworld{display:none;min-width:0;max-width:100%;}
#view-newworld:target ~ .shell .tabs a.tab-r{background:transparent;color:var(--sub);font-weight:400;}
#view-newworld:target ~ .shell .tabs a.tab-n{background:var(--ac);color:var(--bg);font-weight:600;}
#view-newworld:target ~ .shell .pane-review{display:none;}
#view-newworld:target ~ .shell .pane-newworld{display:block;}
.hero{padding:36px 34px;border-radius:22px;background:color-mix(in srgb,var(--card) 92%,transparent);border:1px solid var(--line);box-shadow:0 12px 36px rgba(0,0,0,.05);margin-bottom:18px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);}
.hero-meta{font-size:13px;color:var(--ac);letter-spacing:.08em;text-transform:uppercase;}
.hero h1{margin:12px 0 0;font-family:var(--serif);font-size:34px;line-height:1.26;}
.hero-sub{margin:14px 0 0;color:var(--sub);font-size:16px;max-width:740px;}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:12px;margin-top:22px;padding-top:18px;border-top:1px solid var(--line);}
.num b{display:block;font-family:var(--serif);font-size:30px;color:var(--ac);line-height:1.15;}
.num span{display:block;margin-top:4px;font-size:13px;color:var(--sub);}
.pulse{margin-top:20px;padding:16px 18px;border-radius:14px;background:color-mix(in srgb,var(--bg) 60%,transparent);border:1px solid var(--line);}
.pulse-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:13px;color:var(--sub);margin-bottom:8px;}
.sticky-nav{position:sticky;top:0;z-index:10;display:flex;flex-wrap:wrap;gap:8px;padding:12px 0;margin-bottom:24px;background:color-mix(in srgb,var(--bg) 84%,transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid var(--line);}
.sticky-nav a{text-decoration:none;color:var(--ink);padding:6px 14px;border-radius:999px;border:1px solid var(--line);background:color-mix(in srgb,var(--card) 86%,transparent);font-size:14px;}
.sticky-nav a:hover{border-color:var(--ac);color:var(--ac);}
.sec{margin-bottom:48px;scroll-margin-top:68px;}
.sec-head{margin-bottom:18px;}
.sec-head h2{font-family:var(--serif);font-size:26px;margin:0;color:var(--ac);}
.sec-sub{margin:6px 0 0;color:var(--sub);font-size:14.5px;}
.dir-bar{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px 16px;font-size:13px;}
.dir-dot{color:var(--faint);opacity:.6;}
.dir-dot.hit{color:var(--ac);opacity:1;font-weight:600;}
.bento{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;}
@media (max-width:760px){.bento{grid-template-columns:1fr;}}
.card,.box,.mcard{padding:22px 24px;border-radius:18px;background:color-mix(in srgb,var(--card) 94%,transparent);border:1px solid var(--line);position:relative;overflow:hidden;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);overflow-wrap:anywhere;}
.card.lead,.card.span-2{grid-column:1 / -1;}
.card.lead{padding:28px 30px;border:1px solid color-mix(in srgb,var(--ac) 34%,var(--line));}
.lead-q{position:absolute;right:18px;top:-14px;font-family:Georgia,serif;font-size:112px;line-height:1;color:var(--ac);opacity:.12;pointer-events:none;}
.kicker{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px;color:var(--ac);letter-spacing:.05em;margin-bottom:8px;}
.cdate{color:var(--faint);font-variant-numeric:tabular-nums;}
.card h3,.mcard h3{margin:0 0 10px;font-family:var(--serif);font-size:20px;line-height:1.36;}
.card.lead h3{font-size:24px;}
.body,.mech{margin:0 0 10px;color:var(--sub);font-size:15px;}
.dual-title-body{white-space:pre-line;}
.gl{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0;}
.term{border:1px dashed var(--line);border-radius:10px;padding:4px 10px;font-size:13px;background:color-mix(in srgb,var(--bg) 45%,transparent);}
.term summary{cursor:pointer;color:var(--ac);font-weight:600;}
.term p{margin:6px 0 2px;color:var(--sub);}
.src-pill{display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;font-size:12px;color:var(--ac2);border:1px solid color-mix(in srgb,var(--ac2) 32%,transparent);}
.card-q{margin:12px 0 0;padding:10px 14px;border-left:3px solid var(--ac);background:color-mix(in srgb,var(--bg) 52%,transparent);font-style:italic;color:var(--ink);font-size:14.5px;}
.card-foot{margin-top:14px;padding-top:12px;border-top:1px solid var(--line);}
.ev-btn{border:0;background:transparent;padding:0;color:var(--ac);font:inherit;font-size:13.5px;font-weight:600;cursor:pointer;}
.ev-btn:hover{text-decoration:underline;}
.box{margin-top:16px;}
.box-k{font-size:12.5px;color:var(--ac);font-weight:600;letter-spacing:.06em;margin-bottom:8px;}
.box p{margin:0;color:var(--sub);font-size:15px;}
.copyable{margin:0;padding:12px 14px;border-radius:12px;background:color-mix(in srgb,var(--bg) 68%,transparent);border:1px solid var(--line);font-family:var(--sans);font-size:14px;line-height:1.65;white-space:pre-wrap;word-break:break-word;color:var(--ink);-webkit-user-select:all;user-select:all;}
.q{margin:18px 0 0;padding:18px 22px;border-left:4px solid var(--ac);font-family:var(--serif);font-size:19px;background:color-mix(in srgb,var(--card) 90%,transparent);border-radius:0 16px 16px 0;}
.coda{margin:28px 0 0;text-align:center;color:var(--sub);font-family:var(--serif);font-size:17px;}
.envelope{border-radius:20px;background:color-mix(in srgb,var(--card) 94%,transparent);border:1px solid color-mix(in srgb,var(--ac) 30%,var(--line));padding:22px 24px;}
.envelope summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:16px;}
.envelope summary::-webkit-details-marker{display:none;}
.wax{width:46px;height:46px;border-radius:50%;background:var(--ac);color:var(--bg);display:inline-flex;align-items:center;justify-content:center;font-family:var(--serif);font-size:20px;flex:0 0 auto;box-shadow:0 4px 14px color-mix(in srgb,var(--ac) 35%,transparent);}
.env-copy strong{display:block;font-family:var(--serif);font-size:19px;color:var(--ink);}
.env-copy small{display:block;color:var(--sub);font-size:13.5px;margin-top:2px;}
.env-inner{margin-top:20px;padding-top:18px;border-top:1px solid var(--line);}
.warn{margin:16px 0 0;font-size:13.5px;color:var(--sub);padding:12px 14px;border:1px dashed var(--line);border-radius:12px;}
.mel-pop{margin:auto;padding:0;width:min(620px,calc(100vw - 32px));max-height:82vh;overflow:auto;border:1px solid color-mix(in srgb,var(--ac) 36%,var(--line));border-radius:20px;background:var(--card);color:var(--ink);box-shadow:0 24px 64px rgba(0,0,0,.32);}
.mel-pop::backdrop{background:rgba(10,10,14,.55);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);}
.orb-pop{width:min(420px,calc(100vw - 32px));padding:20px 22px;}
.pop-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:18px 22px 14px;border-bottom:1px solid var(--line);}
.orb-pop .pop-head{padding:0 0 10px;border-bottom:0;}
.pop-kicker{font-size:12.5px;color:var(--ac);font-weight:600;letter-spacing:.05em;}
.pop-head h4{margin:6px 0 0;font-family:var(--serif);font-size:20px;line-height:1.35;}
.pop-close{border:0;background:transparent;color:var(--faint);font-size:24px;line-height:1;cursor:pointer;padding:0 4px;}
.pop-close:hover{color:var(--ac);}
.pop-body{padding:16px 22px 22px;display:flex;flex-direction:column;gap:14px;}
.pop-label{font-size:12px;font-weight:600;color:var(--ac);letter-spacing:.06em;margin-bottom:4px;}
.pop-block p{margin:0;color:var(--sub);font-size:14.5px;}
.pop-alt{margin-top:4px !important;}
.pop-block blockquote{margin:8px 0 0;padding:10px 14px;border-left:3px solid var(--ac);background:color-mix(in srgb,var(--bg) 62%,transparent);border-radius:0 10px 10px 0;}
.pop-block cite{display:block;margin-top:6px;font-style:normal;font-size:12px;color:var(--faint);}
.orb-desc{margin:0 0 10px;color:var(--sub);font-size:14.5px;line-height:1.65;}
.orb-src{font-size:12px;color:var(--faint);border-top:1px dashed var(--line);padding-top:8px;}
.nw-intro{padding:28px 30px;border-radius:20px;background:color-mix(in srgb,var(--card) 92%,transparent);border:1px solid var(--line);margin-bottom:24px;}
.nw-intro h2{margin:6px 0 0;font-family:var(--serif);font-size:28px;}
.nw-sec{margin-bottom:36px;}
.nw-h3{font-family:var(--serif);font-size:22px;color:var(--ac);margin:0 0 4px;}
.nw-group{margin-top:22px;}
.nw-cat{font-size:14px;color:var(--ac2);letter-spacing:.06em;margin:0 0 10px;}
.mgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-top:12px;}
@media (max-width:760px){.mgrid{grid-template-columns:1fr;}}
.near-from{display:inline-block;margin:0 0 10px;padding:3px 10px;border-radius:8px;background:color-mix(in srgb,var(--ac) 11%,transparent);color:var(--ac);font-size:12.5px;}
.m-field{margin-top:10px;}
.m-field b{display:block;font-size:12px;color:var(--ac2);margin-bottom:3px;letter-spacing:.04em;}
.m-field p{margin:0;color:var(--sub);font-size:14px;}
.m-field.m-howto{margin-top:14px;padding:14px 16px;border-left:3px solid var(--ac);border-radius:0 10px 10px 0;background:color-mix(in srgb,var(--ac) 10%,transparent);}
.m-howto b{font-size:13px;color:var(--ac);}
.m-howto p{color:var(--ink);font-size:16px;font-weight:500;line-height:1.7;}
.m-example{margin-top:7px!important;padding:8px 10px;border-radius:7px;background:color-mix(in srgb,var(--ac) 6%,transparent);color:var(--ink);}
footer{margin-top:48px;padding-top:18px;border-top:1px solid var(--line);text-align:center;color:var(--faint);font-size:13px;}
.promo-foot{margin:14px auto 0;max-width:760px;padding-top:12px;border-top:1px dashed var(--line);color:var(--sub);font-size:13.5px;line-height:1.65;}
.promo-foot a{color:var(--ac);text-decoration:underline;text-underline-offset:3px;}
.fr-card{padding:28px 30px;}
.fr-wrap{display:flex;flex-direction:column;gap:18px;}
.fr-title{margin:0;font-family:var(--serif);font-size:25px;line-height:1.35;color:var(--ink);}
.fr-sub{margin:-8px 0 4px;font-size:15px;color:var(--sub);}
.fr-body{display:flex;flex-direction:column;gap:14px;}
.fr-h{margin:8px 0 0;font-family:var(--serif);font-size:19px;line-height:1.4;color:var(--ink);}
.fr-p{margin:0;font-size:15.5px;line-height:1.78;color:var(--ink);white-space:pre-line;}
.fr-quote{margin:0;padding:14px 18px;border-left:4px solid var(--ac);background:color-mix(in srgb,var(--bg) 55%,transparent);border-radius:0 12px 12px 0;}
.fr-quote p{margin:0;font-family:var(--serif);font-size:16.5px;line-height:1.65;color:var(--ink);}
.fr-quote cite{display:block;margin-top:6px;font-style:normal;font-size:13px;color:var(--faint);}
.fr-callout{padding:16px 18px;border-radius:14px;border:1px solid color-mix(in srgb,var(--ac) 30%,var(--line));background:color-mix(in srgb,var(--bg) 50%,transparent);}
.fr-callout-k,.fr-list-k,.fr-pair-k,.fr-profile-k{font-size:12.5px;font-weight:600;color:var(--ac);letter-spacing:.05em;margin-bottom:6px;}
.fr-callout p{margin:0;font-size:15px;color:var(--sub);white-space:pre-line;}
.fr-list ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;color:var(--ink);font-size:15px;}
.fr-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;}
.fr-pair-col{padding:14px 16px;border-radius:12px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 48%,transparent);}
.fr-pair-col p{margin:0;font-size:14.5px;color:var(--ink);}
.fr-tl ol{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;}
.fr-tl li{display:flex;gap:12px;align-items:baseline;font-size:15px;color:var(--ink);}
.fr-tl-w{flex:0 0 auto;font-weight:600;color:var(--ac);font-variant-numeric:tabular-nums;}
.fr-div{border:0;border-top:1px dashed var(--line);margin:4px 0;}
.fr-profile{padding:18px 20px;border-radius:14px;border:1px solid color-mix(in srgb,var(--ac) 28%,var(--line));background:color-mix(in srgb,var(--ac) 6%,var(--card));}
.fr-profile-grid{display:flex;flex-direction:column;gap:8px;}
.fr-profile-item{font-size:14.5px;line-height:1.6;color:var(--ink);}
.fr-profile-item b{color:var(--ac);margin-right:8px;}
.fr-attr{margin:4px 0 0;font-size:12.5px;color:var(--faint);}
.hero-summary{margin-top:14px;}
.hero-summary>summary{cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--ac);list-style:none;user-select:none;}
.hero-summary>summary::-webkit-details-marker{display:none;}
.hero-summary[open]>summary{opacity:.8;}
.kp-wrap{gap:16px;}
.kp-taste{padding:22px 24px;border-radius:18px;border:1px solid color-mix(in srgb,var(--ac) 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,var(--ac) 11%,var(--card)),var(--card));}
.kp-taste-h{margin:4px 0 14px;font-size:18px;color:var(--ink);}
.kp-taste-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;}
.kp-taste-cell{padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 52%,transparent);}
.kp-taste-cell b{display:block;font-size:11px;letter-spacing:.06em;color:var(--ac);margin-bottom:5px;}
.kp-taste-cell p{margin:0;font-size:14px;font-weight:600;line-height:1.5;color:var(--ink);}
.kp-taste-cell span{display:block;margin-top:5px;font-size:12px;line-height:1.5;color:var(--faint);}
.kp-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:14px;align-items:stretch;}
.kp-grid>.kp-card{--kc:var(--ac);box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;grid-column:span 6;display:flex;flex-direction:column;gap:8px;padding:18px 20px;border-radius:18px;border:1px solid color-mix(in srgb,var(--kc) 22%,var(--line));background:var(--card);}
.kp-card[data-tone="amber"]{--kc:#b88428;}.kp-card[data-tone="jade"]{--kc:#2e8b7a;}.kp-card[data-tone="sky"],.kp-card[data-tone="indigo"]{--kc:#4c749e;}.kp-card[data-tone="rose"],.kp-card[data-tone="plum"]{--kc:#b0614c;}
.kp-grid>.kp-card[data-card-type="mindmap"],.kp-grid>.kp-card[data-card-type="spectrum"],.kp-grid>.kp-card[data-card-type="flow"],.kp-grid>.kp-card[data-card-type="customDiagram"],.kp-grid>.kp-card[data-card-type="weatherMap"],.kp-grid>.kp-card[data-card-type="domino"],.kp-grid>.kp-card[data-card-type="erasurePoem"],.kp-grid>.kp-card[data-card-type="promiseLedger"],.kp-grid>.kp-card[data-card-type="decisionMatrix"],.kp-grid>.kp-card[data-card-type="evidenceIndex"],.kp-grid>.kp-card[data-card-type="circadianDial"],.kp-grid>.kp-card[data-card-type="palimpsest"],.kp-grid>.kp-card[data-card-type="marginNotes"]{grid-column:span 12;}
.kp-layout-masonry{display:block;columns:2;column-gap:14px;}
.kp-layout-masonry>.kp-card{break-inside:avoid;margin-bottom:14px;}
.kp-rose{border-color:color-mix(in srgb,#d995aa 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#d995aa 12%,var(--card)),var(--card));}
.kp-indigo{border-color:color-mix(in srgb,#8ea3e8 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#8ea3e8 12%,var(--card)),var(--card));}
.kp-amber{border-color:color-mix(in srgb,#d8ab6a 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#d8ab6a 12%,var(--card)),var(--card));}
.kp-jade{border-color:color-mix(in srgb,#78bfa8 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#78bfa8 12%,var(--card)),var(--card));}
.kp-plum{border-color:color-mix(in srgb,#b592d4 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#b592d4 12%,var(--card)),var(--card));}
.kp-sky{border-color:color-mix(in srgb,#7eb3d8 38%,var(--line));background:linear-gradient(155deg,color-mix(in srgb,#7eb3d8 12%,var(--card)),var(--card));}
.kp-stamp{border-style:dashed;border-width:1.5px;}
.kp-kicker{font-size:11px;font-weight:600;letter-spacing:.08em;color:var(--ac);}
.kp-h{margin:0;font-size:16px;font-weight:650;line-height:1.4;color:var(--ink);}
.kp-p{margin:0;font-size:14px;line-height:1.68;color:var(--muted);}
.kp-p-sm{margin:6px 0 0;font-size:12.5px;line-height:1.55;color:var(--faint);}
.kp-quote{margin:4px 0;font-family:var(--serif,Georgia,serif);font-size:19px;line-height:1.48;color:var(--ink);}
.kp-date{align-self:flex-start;margin-top:auto;padding:2px 8px;border-radius:6px;font-size:11px;background:color-mix(in srgb,var(--ink) 8%,transparent);color:var(--muted);}
.kp-mm-svg,.kp-custom-svg svg{display:block;width:100%;max-width:680px;height:auto;margin:4px auto;}
.kp-mm-line{fill:none;stroke:var(--ac);stroke-width:2;opacity:.75;}
.kp-mm-node rect{fill:var(--card);stroke:color-mix(in srgb,var(--ac) 48%,var(--line));stroke-width:1.3;}
.kp-mm-node text{fill:var(--ink);font-size:12px;}
.kp-mm-bg,.kp-flow-bg{fill:var(--card);stroke:none;}
.kp-mm-hub circle:last-of-type{fill:color-mix(in srgb,var(--ac) 20%,var(--card));stroke:var(--ac);stroke-width:1.6;}
.kp-mm-hub text{fill:var(--ink);font-size:13px;font-weight:600;}
.kp-mm-list,.kp-spec-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:6px;}
.kp-mm-list>:last-child:nth-child(odd),.kp-spec-grid>:last-child:nth-child(odd){grid-column:1/-1;}
.kp-mm-item,.kp-spec-item{padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 50%,transparent);font-size:12.5px;line-height:1.5;color:var(--muted);}
.kp-mm-item b,.kp-spec-item b{display:block;color:var(--ink);margin-bottom:2px;font-size:12.5px;}
.kp-cols2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;}
.kp-col{padding:11px 12px;border-radius:12px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 50%,transparent);}
.kp-col-h{font-size:12.5px;font-weight:650;color:var(--ink);margin-bottom:7px;}
.kp-meter{margin-bottom:7px;}
.kp-meter-t{display:flex;justify-content:space-between;font-size:11.5px;color:var(--muted);margin-bottom:3px;}
.kp-meter-t b{color:var(--ink);font-weight:600;}
.kp-meter-bar{height:6px;border-radius:99px;background:color-mix(in srgb,var(--ink) 12%,transparent);overflow:hidden;}
.kp-meter-bar i{display:block;height:100%;border-radius:99px;background:var(--ac);}
.kp-frames{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;}
.kp-mini-cap{font-size:11.5px;color:var(--faint);text-align:center;margin-bottom:5px;}
.kp-mini-page{position:relative;height:96px;border-radius:10px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 72%,transparent);padding:11px;display:flex;flex-direction:column;justify-content:center;gap:6px;}
.kp-mini-l{height:5px;border-radius:3px;background:color-mix(in srgb,var(--ink) 18%,transparent);}
.kp-mini-l.w50{width:46%;}.kp-mini-l.w65{width:64%;}.kp-mini-l.w75{width:76%;}
.kp-mini-qr{position:absolute;top:9px;right:9px;width:22px;height:22px;border-radius:4px;border:1.5px solid var(--ac);background:repeating-conic-gradient(color-mix(in srgb,var(--ac) 75%,transparent) 0 25%,transparent 0 50%) 50%/8px 8px;}
.kp-mini-link{margin-top:auto;font-size:10.5px;color:var(--ac);}
.kp-arrow{color:var(--faint);font-size:16px;}
.kp-flip-pair{display:flex;flex-direction:column;gap:6px;}
.kp-flip-a,.kp-flip-b{padding:10px 12px;border-radius:11px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 52%,transparent);}
.kp-flip-b{border-color:color-mix(in srgb,var(--ac) 40%,var(--line));background:color-mix(in srgb,var(--ac) 10%,var(--card));}
.kp-flip-a small,.kp-flip-b small{display:block;font-size:10.5px;color:var(--faint);margin-bottom:3px;}
.kp-flip-a p,.kp-flip-b p{margin:0;font-size:13.5px;line-height:1.5;color:var(--ink);}
.kp-flip-a span,.kp-flip-b span{display:block;margin-top:4px;font-size:11px;color:var(--faint);}
.kp-flip-arrow{text-align:center;font-size:12px;color:var(--faint);}
.kp-spec-ends{display:flex;justify-content:space-between;font-size:11.5px;color:var(--faint);}
.kp-spec-bar{position:relative;height:6px;border-radius:99px;margin:14px 8px 24px;background:linear-gradient(90deg,color-mix(in srgb,var(--ac) 55%,transparent),color-mix(in srgb,#78bfa8 60%,transparent));}
.kp-spec-dot{position:absolute;top:50%;transform:translate(-50%,-50%);width:14px;height:14px;border-radius:99px;background:var(--ink);border:2px solid var(--card);}
.kp-spec-dot em{position:absolute;top:16px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:10.5px;color:var(--muted);}
.kp-dm-grid{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px;margin:4px 0;}
.kp-dm{display:block;aspect-ratio:1;border-radius:4px;background:color-mix(in srgb,var(--ink) 10%,transparent);}
.kp-dm.is-mid{background:color-mix(in srgb,var(--ac) 28%,transparent);}
.kp-dm.is-hot{background:var(--ac);}
.kp-split-bar{display:flex;height:30px;border-radius:9px;overflow:hidden;border:1px solid var(--line);}
.kp-split-bar span{display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:600;}
.kp-split-l{background:color-mix(in srgb,var(--ac) 34%,var(--card));color:var(--ink);}
.kp-split-r{background:color-mix(in srgb,#8ea3e8 26%,var(--card));color:var(--ink);}
.kp-chips{display:flex;flex-wrap:wrap;gap:6px;}
.kp-chips span{padding:3px 9px;border-radius:99px;font-size:11.5px;border:1px solid var(--line);color:var(--muted);}
.kp-pills{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px;}
.kp-pills li{padding:8px 11px;border-radius:10px;border:1px solid var(--line);background:color-mix(in srgb,var(--bg) 50%,transparent);font-size:13px;line-height:1.5;color:var(--ink);}
.kp-tl{margin:0;padding:0 0 0 14px;border-left:1.5px solid color-mix(in srgb,var(--ac) 42%,var(--line));list-style:none;display:flex;flex-direction:column;gap:9px;}
.kp-tl li{font-size:13px;line-height:1.55;color:var(--muted);}
.kp-tl b{color:var(--ink);margin-right:6px;}
.kp-tl strong{color:var(--ink);}
.kp-wrap{--ep-paper:#FAF8EF;--ep-ink:#202E36;--ep-quiet:#536063;--ep-spot:#B44123;--ep-line:rgba(32,46,54,.16);--ep-grid:rgba(32,46,54,.11);--ep-jade:#3c6957;--ep-gold:#8a682e;}
@media (prefers-color-scheme:dark){.kp-wrap{--ep-paper:#17272E;--ep-ink:#F2EDDC;--ep-quiet:#B7C6C4;--ep-spot:#FF9D72;--ep-line:rgba(242,237,220,.16);--ep-grid:rgba(242,237,220,.10);--ep-jade:#80b29b;--ep-gold:#caa463;}}
[data-theme="dark"] .kp-wrap{--ep-paper:#17272E;--ep-ink:#F2EDDC;--ep-quiet:#B7C6C4;--ep-spot:#FF9D72;--ep-line:rgba(242,237,220,.16);--ep-grid:rgba(242,237,220,.10);--ep-jade:#80b29b;--ep-gold:#caa463;}
.kp-card[data-card-type="ingredients"],.kp-card[data-card-type="cutout"],.kp-card[data-card-type="applause"],.kp-card[data-card-type="credits"],.kp-card[data-card-type="domino"],.kp-card[data-card-type="volvelle"],.kp-card[data-card-type="echo"],.kp-card[data-card-type="erasurePoem"],.kp-card[data-card-type="weatherMap"],.kp-card[data-card-type="promiseLedger"],.kp-card[data-card-type="decisionMatrix"],.kp-card[data-card-type="evidenceIndex"],.kp-card[data-card-type="circadianDial"],.kp-card[data-card-type="palimpsest"],.kp-card[data-card-type="marginNotes"]{background:var(--ep-paper);color:var(--ep-ink);border:1px solid var(--ep-line);border-radius:10px;box-shadow:0 8px 24px rgba(0,0,0,.06);padding:22px 24px;}
.kp-ed-meta{font-size:12px;color:var(--ep-quiet);margin-top:-2px;}
.kp-ed-quote{margin:8px 0 0;padding:6px 0 6px 12px;border-left:2px solid var(--ep-spot);color:var(--ep-ink);font-size:14px;line-height:1.6;}
.kp-ed-details{margin-top:8px;border-top:1px dashed var(--ep-line);padding-top:8px;font-size:13px;color:var(--ep-quiet);}
.kp-ed-details summary{cursor:pointer;font-weight:600;color:var(--ep-spot);}
.kp-pending{display:inline-block;padding:1px 6px;border:1px dashed var(--ep-spot);border-radius:3px;font-size:11px;color:var(--ep-spot);}
.kp-pending-bar{margin-top:10px;padding:6px 10px;border-top:1.5px dashed var(--ep-spot);font-size:12px;color:var(--ep-spot);letter-spacing:.04em;}
.kp-ing-list{list-style:none;margin:8px 0;padding:0;border-top:2px solid var(--ep-ink);border-bottom:2px solid var(--ep-ink);}
.kp-ing-row{padding:9px 0;border-bottom:1px solid var(--ep-line);}
.kp-ing-row:last-child{border-bottom:0;}
.kp-ing-main{display:flex;justify-content:space-between;align-items:baseline;gap:12px;}
.kp-ing-w{font-size:11px;font-weight:600;padding:1px 7px;border:1px solid var(--ep-line);border-radius:99px;color:var(--ep-quiet);}
.kp-ing-w[data-w="main"]{border-color:var(--ep-spot);color:var(--ep-spot);}
.kp-ing-note{margin-top:4px;font-size:12.5px;line-height:1.55;color:var(--ep-quiet);}
.kp-ing-allergen{margin-top:8px;padding:9px 12px;background:color-mix(in srgb,var(--ep-spot) 9%,transparent);border-left:3px solid var(--ep-spot);font-size:13px;line-height:1.55;}
.kp-cut-box{position:relative;display:flex;flex-direction:column;gap:12px;padding:14px;border:1px solid var(--ep-line);border-radius:4px;}
.kp-cut-dropped small,.kp-cut-kept small{display:block;font-size:11px;color:var(--ep-quiet);margin-bottom:4px;letter-spacing:.05em;}
.kp-cut-drop{display:inline-block;margin:2px 6px 2px 0;padding:3px 9px;text-decoration:line-through;border:1px dashed var(--ep-line);color:var(--ep-quiet);font-size:13px;}
.kp-cut-kept strong{font-size:19px;font-family:var(--font-serif,Georgia,serif);color:var(--ep-ink);}
.kp-cut-hole{position:absolute;top:14px;right:14px;width:28px;height:28px;border-radius:50%;border:2px solid var(--ep-spot);background:transparent;box-shadow:inset 0 2px 4px rgba(0,0,0,.18);}
.kp-app-tracks{display:grid;grid-template-columns:1fr 1fr;gap:12px;}
.kp-app-track{padding:11px 13px;border:1px solid var(--ep-line);border-radius:4px;}
.kp-app-track.is-ai{border-color:var(--ep-spot);}
.kp-app-track b{display:block;font-size:11px;color:var(--ep-quiet);margin-bottom:4px;}
.kp-app-track p{margin:0;font-size:13.5px;line-height:1.55;}
.kp-app-split{display:flex;flex-direction:column;gap:6px;margin-top:8px;font-size:12.5px;}
.kp-app-echo{color:var(--ep-quiet);opacity:.72;}
.kp-app-fresh{color:var(--ep-ink);font-weight:560;}
.kp-app-echo em,.kp-app-fresh em{font-style:normal;font-size:11px;color:var(--ep-spot);margin-right:6px;}
.kp-cred-list{list-style:none;margin:8px 0;padding:0;display:flex;flex-direction:column;gap:8px;text-align:center;}
.kp-cred-list li{display:flex;flex-direction:column;gap:2px;}
.kp-cred-role{font-size:11px;letter-spacing:.1em;color:var(--ep-quiet);text-transform:uppercase;}
.kp-cred-name{font-size:16px;font-family:var(--font-serif,Georgia,serif);color:var(--ep-ink);}
.kp-cred-q{font-size:12px;color:var(--ep-quiet);}
.kp-cred-coda{margin:10px 0 0;text-align:center;font-size:12.5px;color:var(--ep-spot);}
.kp-dom-row{list-style:none;margin:8px 0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px;}
.kp-dom-tile{padding:12px;border:1px solid var(--ep-line);border-radius:8px;display:flex;flex-direction:column;gap:4px;}
.kp-dom-tile.is-tipped{border-top-color:var(--ep-spot);transform:rotate(1.5deg);}
.kp-dom-num{font-size:11px;color:var(--ep-spot);font-weight:600;}
.kp-dom-tile small{font-size:12px;color:var(--ep-quiet);line-height:1.48;}
.kp-dom-tile em{font-size:11.5px;color:var(--ep-quiet);font-style:normal;}
.kp-vol-hub{display:inline-block;margin:4px 0 10px;padding:6px 14px;border:1.5px solid var(--ep-spot);border-radius:99px;font-size:18px;font-family:var(--font-serif,Georgia,serif);color:var(--ep-ink);}
.kp-vol-list{display:flex;flex-direction:column;gap:8px;}
.kp-vol-item{display:flex;gap:10px;padding:9px 11px;border:1px solid var(--ep-line);border-radius:4px;}
.kp-vol-idx{width:22px;height:22px;flex-shrink:0;border-radius:50%;border:1px solid var(--ep-spot);color:var(--ep-spot);display:grid;place-items:center;font-size:11px;font-weight:600;}
.kp-vol-item p{margin:3px 0;font-size:13px;line-height:1.5;}
.kp-vol-item em{display:block;font-size:12px;color:var(--ep-quiet);}
.kp-vol-mis{display:block;margin-top:3px;font-size:11.5px;color:var(--ep-spot);}
.kp-echo-pair{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch;}
.kp-echo-node{padding:11px 13px;border:1px solid var(--ep-line);border-radius:4px;}
.kp-echo-node.is-pending{border-style:dashed;border-color:var(--ep-spot);}
.kp-echo-node small{display:block;font-size:11px;color:var(--ep-quiet);margin-bottom:4px;}
.kp-echo-node p{margin:0;font-size:13.5px;line-height:1.55;}
.kp-echo-seam{align-self:center;color:var(--ep-spot);font-weight:700;letter-spacing:.12em;}
.kp-poem-sheet{padding:18px 16px;border-left:2px solid var(--ep-spot);background:color-mix(in srgb,var(--ep-ink) 3%,transparent);}
.kp-poem-line{margin:6px 0;font-family:var(--font-serif,Georgia,serif);font-size:18px;line-height:1.7;color:var(--ep-ink);}
.kp-poem-foot{margin-top:6px;font-size:11px;color:var(--ep-quiet);letter-spacing:.04em;}
.kp-wx-forecast{margin:0 0 10px;font-size:14.5px;line-height:1.6;color:var(--ep-quiet);}
.kp-wx-frame{border:1px solid var(--ep-line);border-radius:2px;padding:8px;background:var(--ep-paper);}
.kp-wx-svg{display:block;width:100%;height:auto;}
.kp-wx-grid path{stroke:var(--ep-grid);stroke-width:1;fill:none;}
.kp-wx-iso path{stroke:var(--ep-grid);stroke-width:1.1;stroke-dasharray:4 6;fill:none;}
.kp-wx-path{stroke:var(--ep-ink);stroke-width:2.1;fill:none;}
.kp-wx-path.is-pending,.kp-wx-tail{stroke:var(--ep-spot);stroke-width:1.6;stroke-dasharray:4 7;fill:none;}
.kp-wx-pin{fill:var(--ep-paper);stroke:var(--ep-ink);stroke-width:1.6;}
.kp-wx-pin-t{fill:var(--ep-ink);font-size:12px;font-weight:700;}
.kp-wx-sym-hl{fill:var(--ep-ink);font-size:22px;font-weight:700;font-family:var(--font-serif,Georgia,serif);}
.kp-wx-sym-line{stroke:var(--ep-ink);stroke-width:2.2;fill:none;}
.kp-wx-sym-fill{fill:var(--ep-spot);}
.kp-wx-sym-rain{stroke:var(--ep-quiet);stroke-width:1.6;stroke-linecap:round;fill:none;}
.kp-wx-sym-sun{stroke:var(--ep-spot);stroke-width:2;fill:none;}
.kp-wx-notes{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;}
.kp-wx-note{padding-top:8px;border-top:1px solid var(--ep-line);}
.kp-wx-note-h{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:4px;}
.kp-wx-badge{width:20px;height:20px;border-radius:50%;border:1px solid var(--ep-spot);color:var(--ep-spot);display:grid;place-items:center;font-size:11px;font-weight:700;}
.kp-wx-note-h small{color:var(--ep-quiet);font-size:11.5px;}
.kp-wx-note blockquote{margin:4px 0;font-family:var(--font-serif,Georgia,serif);font-size:14px;color:var(--ep-ink);}
.kp-wx-note p{margin:2px 0 0;font-size:12.5px;line-height:1.55;color:var(--ep-quiet);}
.kp-pl-summary{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 10px;font-size:12px;color:var(--ep-quiet);}
.kp-pl-summary span{padding:3px 9px;border:1px solid var(--ep-line);border-radius:999px;background:color-mix(in srgb,var(--ep-ink) 4%,var(--ep-paper));}
.kp-pl-summary b{color:var(--ep-ink);margin-left:3px;}
.kp-pl-wrap,.kp-mx-wrap{overflow-x:auto;}
.kp-pl-table,.kp-mx-table{width:100%;border-collapse:separate;border-spacing:6px;font-size:13px;}
.kp-pl-table th,.kp-mx-table th{font-size:11.5px;font-weight:600;color:var(--ep-quiet);text-align:left;padding:6px 8px;}
.kp-pl-table td,.kp-mx-table td{padding:8px 10px;border:1px solid var(--ep-line);border-radius:8px;background:color-mix(in srgb,var(--ep-ink) 3%,var(--ep-paper));vertical-align:top;color:var(--ep-ink);line-height:1.5;}
.kp-pl-table td small{display:block;font-size:11px;color:var(--ep-quiet);}
.kp-pl-claim{font-weight:600;min-width:120px;}
.kp-pl-stamp{display:inline-block;font-size:11px;font-weight:700;padding:1px 6px;border-radius:4px;border:1px solid currentColor;white-space:nowrap;}
.kp-pl-stamp.is-done{color:var(--ep-jade);}
.kp-pl-stamp.is-shift{color:var(--ep-gold);}
.kp-pl-stamp.is-hold{color:var(--ep-quiet);}
.kp-pl-stamp.is-open{color:var(--ep-spot);}
.kp-mx-table th.is-picked,.kp-mx-table td.is-picked{border:1.5px solid var(--ep-spot);background:color-mix(in srgb,var(--ep-spot) 9%,var(--ep-paper));border-radius:8px;}
.kp-mx-rh{width:104px;color:var(--ep-quiet);}
.kp-mx-sup{color:var(--ep-spot);font-weight:700;font-size:10px;}
.kp-mx-notes{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;font-size:12.5px;color:var(--ep-quiet);}
.kp-mx-notes li b{color:var(--ep-ink);}
.kp-ev-grid,.kp-mn-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start;}
.kp-ev-col{font-size:11px;letter-spacing:.06em;color:var(--ep-quiet);margin-bottom:6px;font-weight:600;}
.kp-ev-claim{padding:9px 11px;border:1px solid var(--ep-line);border-radius:8px;margin-bottom:8px;background:color-mix(in srgb,var(--ep-ink) 3%,var(--ep-paper));}
.kp-ev-claim p{margin:0 0 5px;font-size:13.5px;font-weight:500;color:var(--ep-ink);}
.kp-ev-meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center;}
.kp-ev-cnt{font-size:11px;padding:1px 7px;border-radius:999px;background:color-mix(in srgb,var(--ep-ink) 7%,transparent);color:var(--ep-quiet);}
.kp-ev-ref{font-size:11px;font-weight:700;color:var(--ep-spot);}
.kp-ev-srcs{display:flex;flex-direction:column;gap:7px;}
.kp-ev-src{padding:8px 10px;border:1px solid var(--ep-line);border-radius:8px;font-size:12.5px;color:var(--ep-ink);background:var(--ep-paper);}
.kp-ev-src-h{display:flex;gap:6px;font-size:11px;color:var(--ep-quiet);margin-bottom:2px;}
.kp-ev-src p{margin:0;line-height:1.5;}
.kp-cd-grid{display:grid;grid-template-columns:250px 1fr;gap:16px;align-items:center;}
.kp-cd-svg{display:block;width:100%;max-width:250px;height:auto;margin:0 auto;}
.kp-cd-core{fill:color-mix(in srgb,var(--ep-ink) 5%,var(--ep-paper));stroke:var(--ep-line);stroke-width:1;}
.kp-cd-slice{fill:var(--ep-spot);}
.kp-cd-lbl{fill:var(--ep-quiet);font-size:11px;}
.kp-cd-mid{fill:var(--ep-ink);font-family:var(--serif,Georgia,serif);font-size:20px;font-weight:700;}
.kp-cd-sub{fill:var(--ep-quiet);font-size:11.5px;}
.kp-cd-spots{display:flex;flex-direction:column;gap:8px;}
.kp-cd-spot{padding:9px 11px;border:1px solid var(--ep-line);border-left:2.5px solid var(--ep-spot);border-radius:6px;font-size:12.5px;}
.kp-cd-spot blockquote{margin:4px 0;font-family:var(--serif,Georgia,serif);font-size:13.5px;color:var(--ep-ink);}
.kp-cd-spot p{margin:0;color:var(--ep-quiet);}
.kp-pal-all{display:flex;flex-direction:column;gap:9px;}
.kp-pal-sheet{padding:11px 13px;border:1px solid var(--ep-line);border-radius:8px;background:color-mix(in srgb,var(--ep-ink) 3%,var(--ep-paper));}
.kp-pal-meta{display:flex;justify-content:space-between;font-size:11px;color:var(--ep-quiet);margin-bottom:5px;}
.kp-pal-text{margin:0;font-family:var(--serif,Georgia,serif);font-size:15.5px;line-height:1.7;color:var(--ep-ink);}
.kp-pal-del{text-decoration:line-through;color:var(--ep-quiet);background:color-mix(in srgb,var(--ep-ink) 8%,transparent);padding:0 2px;border-radius:3px;}
.kp-pal-ins{color:var(--ep-spot);background:color-mix(in srgb,var(--ep-spot) 12%,transparent);border-bottom:1.5px solid var(--ep-spot);padding:0 2px;border-radius:3px;}
.kp-mn-text{margin:0;padding:12px 14px;border:1px solid var(--ep-line);border-left:3px solid var(--ep-spot);border-radius:8px;font-family:var(--serif,Georgia,serif);font-size:14.5px;line-height:1.85;color:var(--ep-ink);background:color-mix(in srgb,var(--ep-ink) 3%,var(--ep-paper));}
.kp-mn-notes{display:flex;flex-direction:column;gap:8px;}
.kp-mn-note{padding:9px 11px;border:1px solid var(--ep-line);border-radius:8px;font-size:12.5px;color:var(--ep-ink);background:var(--ep-paper);}
.kp-mn-note b{display:block;font-size:11px;color:var(--ep-spot);margin-bottom:2px;}
.kp-mn-note p{margin:0;line-height:1.5;}
.kp-mn-note small{color:var(--ep-quiet);}
.kp-mn-alt{margin-top:5px;padding-top:5px;border-top:1px dashed var(--ep-line);color:var(--ep-quiet);font-size:12px;}
.kp-portrait{box-sizing:border-box;min-width:0;max-width:100%;position:relative;margin:16px 0;padding:26px 28px;border-radius:14px;background:#fcf9f2;color:#2a241e;border:1px solid rgba(112,57,25,.20);box-shadow:1px 1px 2px rgba(114,92,68,.12),4px 5px #f5efe3,6px 8px 14px rgba(93,71,39,.09);}
.kp-portrait-top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;}
.kp-portrait-kicker{font-size:11.5px;font-weight:700;letter-spacing:.1em;color:var(--ep-spot);display:flex;align-items:center;flex-wrap:wrap;gap:8px;}
.kp-portrait-tag{padding:2px 8px;border-radius:999px;border:1px solid color-mix(in srgb,var(--ep-spot) 38%,transparent);background:color-mix(in srgb,var(--ep-spot) 9%,transparent);font-weight:600;letter-spacing:.03em;}
.kp-portrait-inspired{font-size:11px;color:#786450;}
.kp-portrait-body{display:grid;grid-template-columns:1fr;gap:18px;align-items:start;}
.kp-portrait-body.has-svg{grid-template-columns:minmax(140px,196px) minmax(0,1fr);}
.kp-portrait-svg{margin:0;padding:12px;border-radius:10px;border:1px dashed rgba(112,57,25,.26);background:rgba(255,252,243,.85);color:#2a241e;display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;}
.kp-portrait-svg svg{display:block;width:100%;height:auto;max-height:172px;}
.kp-portrait-h{margin:0 0 10px;font-family:var(--serif,Georgia,serif);font-size:21px;line-height:1.35;color:#2a241e;}
.kp-portrait-text{font-family:var(--serif,Georgia,serif);font-size:15.5px;line-height:1.9;color:#2a241e;}
.kp-portrait-text p{margin:0 0 10px;}.kp-portrait-text p:last-child{margin-bottom:0;}
.kp-portrait-ev{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;}
.kp-portrait-ev span{font-size:12px;color:#6c5c4c;background:rgba(161,65,42,.06);border-left:2px solid var(--ep-spot);padding:2px 8px;border-radius:0 4px 4px 0;}
.kp-portrait-sign{margin-top:14px;text-align:right;font-family:var(--serif,Georgia,serif);font-size:14.5px;font-weight:600;color:var(--ep-spot);}
.kp-portrait-msg{margin-top:18px;padding:14px 16px;border-radius:10px;border:1px dashed color-mix(in srgb,var(--ep-spot) 40%,transparent);background:rgba(246,240,229,.72);}
.kp-portrait-msg-k{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:6px;margin-bottom:6px;font-size:11.5px;color:#786450;}
.kp-portrait-msg-k b{color:var(--ep-spot);letter-spacing:.04em;}
.kp-portrait-msg p{margin:0;font-family:var(--serif,Georgia,serif);font-size:14.5px;line-height:1.75;color:#2a241e;white-space:pre-line;}
.kp-colophon{text-align:left;margin-top:18px;padding-top:14px;border-top:1px dashed rgba(112,57,25,.24);font-size:12px;color:#6c5c4c;}
.kp-colo-head{display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:8px;font-weight:650;letter-spacing:.06em;color:#4a3d31;}
.kp-colo-head small{font-weight:400;letter-spacing:0;color:#786450;}
.kp-colo-grid{margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:6px 14px;}
.kp-colo-grid div{display:flex;flex-direction:column;gap:1px;min-width:0;}
.kp-colo-grid dt{font-size:10.5px;color:#827262;letter-spacing:.03em;}
.kp-colo-grid dd{margin:0;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:11.8px;color:#2a241e;overflow-wrap:anywhere;}
.kp-colo-part{margin-top:10px;padding-top:8px;border-top:1px solid rgba(112,57,25,.12);display:flex;flex-wrap:wrap;align-items:center;gap:6px;}
.kp-colo-part>span{font-size:11px;color:#786450;}
.kp-colo-tags{display:flex;flex-wrap:wrap;gap:5px;}
.kp-colo-tags em{font-style:normal;font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(112,57,25,.2);background:rgba(255,252,243,.9);color:#3a2f26;}
.kp-memo{box-sizing:border-box;min-width:0;max-width:720px;width:100%;position:relative;margin:20px auto 6px;padding:22px 24px 20px 26px;border-radius:14px;background:#fdf6e7;color:#33261d;border:1px solid rgba(146,101,44,.28);box-shadow:0 8px 22px rgba(70,48,20,.08);}
.kp-memo-clip{position:absolute;top:-11px;right:20px;width:18px;height:34px;color:#8c6a4a;opacity:.75;pointer-events:none;}
.kp-memo-kicker{font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--ep-spot);margin-bottom:6px;}
.kp-memo-h{margin:0 0 8px;font-family:var(--serif,Georgia,serif);font-size:17.5px;color:#2a2018;}
.kp-memo-text{font-family:var(--serif,Georgia,serif);font-size:15.5px;line-height:1.88;color:#33261d;}
.kp-memo-text p{margin:0 0 8px;}.kp-memo-text p:last-child{margin-bottom:0;}
.kp-memo-moment{margin-top:12px;padding:10px 12px;border-radius:6px;background:rgba(161,65,42,.06);border-top:1px dashed rgba(146,101,44,.28);}
.kp-memo-mk{display:block;font-size:11px;color:var(--ep-spot);font-weight:600;margin-bottom:3px;}
.kp-memo-moment blockquote{margin:0;font-family:var(--serif,Georgia,serif);font-size:14px;line-height:1.6;color:#2a2018;}
.kp-memo-moment small{display:block;margin-top:3px;font-size:11px;color:#786450;}
.kp-memo-sign{margin-top:12px;text-align:right;font-family:var(--serif,Georgia,serif);font-size:14px;color:#786450;}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]) .kp-portrait{background:#191d24;color:#efeae0;border-color:rgba(242,237,220,.16);box-shadow:1px 1px 2px rgba(0,0,0,.35),4px 5px #13171d,6px 10px 24px rgba(0,0,0,.3);}
  :root:not([data-theme="light"]) .kp-portrait-inspired,:root:not([data-theme="light"]) .kp-colophon,:root:not([data-theme="light"]) .kp-colo-head small,:root:not([data-theme="light"]) .kp-colo-grid dt,:root:not([data-theme="light"]) .kp-colo-part>span,:root:not([data-theme="light"]) .kp-portrait-msg-k{color:#aeb5be;}
  :root:not([data-theme="light"]) .kp-portrait-svg{background:rgba(15,19,26,.65);border-color:rgba(242,237,220,.22);color:#efeae0;}
  :root:not([data-theme="light"]) .kp-portrait-h,:root:not([data-theme="light"]) .kp-portrait-text,:root:not([data-theme="light"]) .kp-portrait-msg p,:root:not([data-theme="light"]) .kp-colo-grid dd{color:#efeae0;}
  :root:not([data-theme="light"]) .kp-portrait-ev span{color:#d3c8b8;background:rgba(255,157,114,.1);}
  :root:not([data-theme="light"]) .kp-portrait-msg{background:rgba(255,255,255,.04);border-color:rgba(255,157,114,.35);}
  :root:not([data-theme="light"]) .kp-colophon{border-top-color:rgba(242,237,220,.18);}
  :root:not([data-theme="light"]) .kp-colo-head{color:#dce0e6;}
  :root:not([data-theme="light"]) .kp-colo-part{border-top-color:rgba(242,237,220,.1);}
  :root:not([data-theme="light"]) .kp-colo-tags em{background:rgba(255,255,255,.06);border-color:rgba(242,237,220,.18);color:#e6e1d7;}
  :root:not([data-theme="light"]) .kp-memo{background:#211f1b;color:#f1ebe0;border-color:rgba(242,237,220,.16);border-left-color:var(--ep-spot);box-shadow:0 10px 26px rgba(0,0,0,.32);}
  :root:not([data-theme="light"]) .kp-memo-clip{color:#c9b498;}
  :root:not([data-theme="light"]) .kp-memo-h,:root:not([data-theme="light"]) .kp-memo-text,:root:not([data-theme="light"]) .kp-memo-moment blockquote{color:#f1ebe0;}
  :root:not([data-theme="light"]) .kp-memo-moment{background:rgba(255,157,114,.08);border-top-color:rgba(242,237,220,.16);}
  :root:not([data-theme="light"]) .kp-memo-moment small,:root:not([data-theme="light"]) .kp-memo-sign{color:#b7afa2;}
}
[data-theme="dark"] .kp-portrait{background:#191d24;color:#efeae0;border-color:rgba(242,237,220,.16);box-shadow:1px 1px 2px rgba(0,0,0,.35),4px 5px #13171d,6px 10px 24px rgba(0,0,0,.3);}
[data-theme="dark"] .kp-portrait-inspired,[data-theme="dark"] .kp-colophon,[data-theme="dark"] .kp-colo-head small,[data-theme="dark"] .kp-colo-grid dt,[data-theme="dark"] .kp-colo-part>span,[data-theme="dark"] .kp-portrait-msg-k{color:#aeb5be;}
[data-theme="dark"] .kp-portrait-svg{background:rgba(15,19,26,.65);border-color:rgba(242,237,220,.22);color:#efeae0;}
[data-theme="dark"] .kp-portrait-h,[data-theme="dark"] .kp-portrait-text,[data-theme="dark"] .kp-portrait-msg p,[data-theme="dark"] .kp-colo-grid dd{color:#efeae0;}
[data-theme="dark"] .kp-portrait-ev span{color:#d3c8b8;background:rgba(255,157,114,.1);}
[data-theme="dark"] .kp-portrait-msg{background:rgba(255,255,255,.04);border-color:rgba(255,157,114,.35);}
[data-theme="dark"] .kp-colophon{border-top-color:rgba(242,237,220,.18);}
[data-theme="dark"] .kp-colo-head{color:#dce0e6;}
[data-theme="dark"] .kp-colo-part{border-top-color:rgba(242,237,220,.1);}
[data-theme="dark"] .kp-colo-tags em{background:rgba(255,255,255,.06);border-color:rgba(242,237,220,.18);color:#e6e1d7;}
[data-theme="dark"] .kp-memo{background:#211f1b;color:#f1ebe0;border-color:rgba(242,237,220,.16);border-left-color:var(--ep-spot);box-shadow:0 10px 26px rgba(0,0,0,.32);}
[data-theme="dark"] .kp-memo-clip{color:#c9b498;}
[data-theme="dark"] .kp-memo-h,[data-theme="dark"] .kp-memo-text,[data-theme="dark"] .kp-memo-moment blockquote{color:#f1ebe0;}
[data-theme="dark"] .kp-memo-moment{background:rgba(255,157,114,.08);border-top-color:rgba(242,237,220,.16);}
[data-theme="dark"] .kp-memo-moment small,[data-theme="dark"] .kp-memo-sign{color:#b7afa2;}
@media (max-width:760px){.kp-portrait{padding:20px 18px;}.kp-portrait-body.has-svg{grid-template-columns:1fr;}.kp-portrait-svg{max-width:196px;margin:0 auto;}.kp-memo{padding:18px 18px 16px 20px;}}
@media (max-width:760px){.fr-pair,.kp-taste-grid,.kp-cols2,.kp-mm-list,.kp-spec-grid,.kp-frames,.kp-app-tracks,.kp-echo-pair,.kp-wx-notes,.kp-ev-grid,.kp-mn-grid,.kp-cd-grid{grid-template-columns:1fr;}.kp-echo-seam{text-align:center;}.kp-grid{grid-template-columns:minmax(0,1fr);}.kp-grid>.kp-card{grid-column:1 / -1!important;padding:16px 14px;}.kp-layout-masonry{columns:1;}.fr-card{padding:20px 18px;}}
.mem-thread{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:20px 22px;margin-bottom:14px;}
.mem-head{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin-bottom:6px;}
.mem-head h3{margin:0;font-family:var(--serif);font-size:19px;}
.mem-headline{font-family:var(--serif);font-size:20px;margin:4px 0;}
.mem-pill{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--sub);}
.mem-beats{margin:10px 0 0;padding-left:18px;border-left:1.5px solid color-mix(in srgb,var(--ac) 38%,var(--line));list-style:none;}
.mem-beats li{margin:8px 0;font-size:13.5px;color:var(--sub);}
.mem-beats li b{color:var(--ink);}
.mem-beats blockquote,.mem-drawer-b blockquote,.mem-scrap blockquote,.pf-pl-b blockquote{margin:6px 0 0;padding:6px 10px;border-radius:8px;background:color-mix(in srgb,var(--ink) 4%,var(--card));font-size:12.5px;color:var(--sub);}
.mem-note{margin:8px 0 0;padding:6px 10px;border-left:2.5px solid var(--ac);background:color-mix(in srgb,var(--ac) 7%,transparent);font-size:12.5px;border-radius:0 8px 8px 0;}
.mem-drawers{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:12px 0;align-items:start;}
.mem-drawer{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;}
.mem-drawer summary{cursor:pointer;display:flex;justify-content:space-between;gap:8px;align-items:baseline;list-style:none;}
.mem-drawer-b{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);font-size:13px;}
.mem-scraps{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:12px 0;}
.mem-scrap{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 14px;}
.mem-scrap.is-mood{border-color:color-mix(in srgb,var(--ac) 34%,var(--line));}
.mem-scrap h4{margin:4px 0;font-size:14.5px;}
.mem-scrap p{margin:0;font-size:12.5px;color:var(--sub);}
.mem-opens{display:flex;flex-direction:column;gap:8px;margin-top:10px;}
.mem-oe{padding:11px 14px;border-radius:12px;border:1px dashed var(--line);background:color-mix(in srgb,var(--ink) 3%,var(--card));font-size:13px;}
.lt-sheet{background:var(--card);border:1px solid var(--line);border-top:3.5px solid var(--ac2);border-radius:18px;padding:28px 32px;}
.lt-top{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:10px;}
.lt-kicker{font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--ac2);}
.lt-shield,.lt-tone{font-size:11px;padding:2px 9px;border-radius:999px;border:1px solid var(--line);color:var(--sub);}
.lt-title{font-family:var(--serif);font-size:28px;margin:4px 0 8px;}
.lt-date{font-size:12px;color:var(--faint);margin:0 0 14px;}
.lt-sal{font-weight:650;margin:0 0 12px;}
.lt-p{font-size:15px;line-height:1.9;margin:0 0 12px;}
.lt-h{font-family:var(--serif);font-size:18px;margin:16px 0 8px;}
.lt-q{margin:10px 0;padding:12px 16px;border-left:3px solid var(--ac2);background:color-mix(in srgb,var(--ac2) 7%,var(--card));border-radius:0 10px 10px 0;}
.lt-q small{display:block;font-size:12.5px;color:var(--sub);margin-top:4px;}
.lt-aside{padding:10px 14px;border:1px dashed var(--line);border-radius:10px;font-size:13.5px;margin:8px 0;color:var(--sub);}
.lt-list{padding-left:20px;margin:8px 0 12px;}
.lt-div{text-align:center;letter-spacing:.5em;color:var(--faint);margin:14px 0;}
.lt-hl{display:inline;padding:0 2px;border:0;border-bottom:1.5px solid var(--ac2);background:color-mix(in srgb,var(--ac2) 14%,transparent);color:inherit;font:inherit;cursor:pointer;border-radius:3px;}
.lt-hl sup{font-size:9px;color:var(--ac2);margin-left:1px;}
.lt-qbox{margin-top:16px;padding:12px 15px;border-radius:12px;border:1px solid var(--line);background:color-mix(in srgb,var(--ink) 3%,var(--card));}
.lt-qbox small{color:var(--ac2);font-weight:650;font-size:11px;letter-spacing:.06em;text-transform:uppercase;}
.lt-sign{text-align:right;font-family:var(--serif);font-size:16px;font-weight:650;margin-top:18px;padding-top:12px;border-top:1px dashed var(--line);}
.lt-ps{margin-top:10px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--ink) 4%,var(--card));font-size:13.5px;color:var(--sub);}
.lt-colo{margin-top:14px;padding-top:10px;border-top:1px solid var(--line);font-size:12px;color:var(--faint);}
.lt-gifts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:10px;margin-top:16px;padding-top:14px;border-top:1px dashed var(--line);}
.lt-gift summary svg{width:36px;height:36px;flex:none;color:var(--ac);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;}
.lt-gift{padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--ink) 3%,transparent);font-size:13px;}
.lt-gift summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;color:var(--ink);font-weight:550;}
.lt-gift summary::-webkit-details-marker{display:none;}
.lt-gift summary svg{width:30px;height:30px;flex:0 0 30px;color:var(--ac);}
.lt-gift p{margin:6px 0 0;color:var(--sub);line-height:1.55;}
.lt-gift q{display:block;margin-top:4px;font-size:12px;color:var(--faint);}
.pf-sculp{margin:14px auto 18px;text-align:center;}
.pf-sculp img{max-height:280px;max-width:72%;object-fit:contain;border-radius:12px;}
.pf-placards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:14px 0 22px;}
.pf-pl{background:color-mix(in srgb,var(--ac2) 5%,var(--card));border:1px solid color-mix(in srgb,var(--ac2) 28%,var(--line));border-top:2.5px solid var(--ac2);border-radius:12px;padding:12px 14px;}
.pf-pl summary{cursor:pointer;list-style:none;}
.pf-pl summary small{display:block;font-size:10.5px;color:var(--ac2);font-weight:650;letter-spacing:.06em;}
.pf-pl summary b{display:block;font-family:var(--serif);font-size:15.5px;margin:3px 0;}
.pf-pl summary p{margin:0;font-size:12.5px;color:var(--sub);line-height:1.55;}
.pf-pl-b{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);font-size:12.5px;}
.pf-bento .card{border-color:color-mix(in srgb,var(--line) 80%,transparent);box-shadow:none;}
@media (max-width:760px){
  .lt-sheet{padding:20px 18px;}
  .sticky-nav{position:static;}
  .sec{scroll-margin-top:12px;}
  .brand{flex-wrap:wrap;min-width:0;}
  .orb-btn{position:absolute;right:16px;top:16px;width:42px;height:42px;}
  .shell{padding:16px 14px 72px;}
  .topbar{padding-right:0;gap:10px;}
  .tabs{width:100%;justify-content:center;}
  .orb-btn{display:none;}
  .tabs{border-radius:16px;}
  .hero{padding:24px 18px;}
  .hero h1{font-size:clamp(24px,6vw,34px);}
}
</style>
</head>
<body>
<div id="view-review"></div>
<div id="view-newworld"></div>

<div class="backdrop" aria-hidden="true">
  <svg viewBox="0 0 1200 760" preserveAspectRatio="xMidYMax slice">
    <g class="stars"><circle cx="140" cy="90" r="1.4"/><circle cx="310" cy="130" r="1.1"/><circle cx="520" cy="70" r="1.5"/><circle cx="760" cy="115" r="1.2"/><circle cx="940" cy="84" r="1.6"/><circle cx="1090" cy="145" r="1.1"/></g>
    ${buildingSvgPaths(styleId)}
  </svg>
</div>

<button type="button" class="orb-btn orb-sun" popovertarget="orb-pop-sun" title="${esc(orbDict.sun[0])}" aria-label="${esc(orbDict.sun[0])}">
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6"/></svg>
</button>
<button type="button" class="orb-btn orb-moon" popovertarget="orb-pop-moon" title="${esc(orbDict.moon[0])}" aria-label="${esc(orbDict.moon[0])}">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>
</button>

<div class="shell">
  <div class="topbar">
    <div class="brand">
      <span class="mark"><svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M48 8.1Q48.1 8 51.4 8.1Q54.6 8.2 54.7 8.3Q54.7 8.4 55.4 8.4Q56 8.4 56.1 8.5Q56.1 8.6 57.6 8.8Q59.1 9 59.2 9.1Q59.2 9.2 59.6 9.2Q59.9 9.2 60 9.3Q60 9.4 60.4 9.4Q60.7 9.4 61 9.6Q61.4 9.8 61.7 9.8Q62.1 9.8 62.1 9.9Q62.2 10 62.7 10.1Q63.2 10.2 63.5 10.4Q63.7 10.5 64 10.5Q64.2 10.5 64.9 10.9Q65.7 11.3 65.9 11.3Q66.2 11.3 67 11.8Q67.8 12.3 68.1 12.3Q68.3 12.3 68.7 12.5Q69.1 12.7 69.2 12.9Q69.4 13.1 69.9 13.3Q70.5 13.5 70.6 13.7Q70.8 13.9 71.1 14Q71.4 14.1 71.6 14.3Q71.7 14.5 71.9 14.5Q72 14.5 72.2 14.6Q72.3 14.8 72.5 14.8Q72.6 14.8 72.8 15Q72.9 15.2 73.6 15.6Q74.4 16 74.7 16.4Q75 16.8 75.6 17.1Q76.1 17.4 76.7 18Q77.2 18.6 77.3 18.6Q77.5 18.6 80.1 21.2Q82.6 23.9 82.6 24Q82.6 24.2 83.3 24.9Q84 25.6 84 25.8Q84 25.9 84.8 27Q85.5 28 85.6 28.3Q85.7 28.7 86.1 29.1Q86.5 29.5 87.5 31.5Q88.5 33.4 88.5 33.7Q88.5 33.9 88.9 34.6Q89.3 35.2 89.5 36Q89.6 36.9 89.8 37.1Q90 37.4 90.1 38.1Q90.2 38.8 90.3 38.9Q90.4 38.9 90.4 39.2Q90.4 39.4 90.6 39.7Q90.8 40.1 90.8 40.4Q90.8 40.8 90.9 40.8Q91 40.9 91 41.3Q91 41.7 91.1 41.8Q91.2 41.8 91.2 42.3Q91.2 42.7 91.3 42.8Q91.4 42.8 91.4 43.3Q91.4 43.7 91.5 43.8Q91.6 43.8 91.6 44.4Q91.6 45.1 91.7 45.1Q91.8 45.2 91.8 46.1Q91.8 47 91.9 47.1Q92 47.1 91.9 51.1Q91.8 55 91.7 55.1Q91.6 55.1 91.6 55.7Q91.6 56.2 91.5 56.3Q91.4 56.3 91.2 57.7Q91 59.1 90.9 59.2Q90.8 59.2 90.8 59.6Q90.8 59.9 90.6 60.3Q90.4 60.6 90.4 60.9Q90.4 61.3 90.3 61.3Q90.2 61.4 90.2 61.7Q90.2 62.1 90.1 62.1Q90 62.2 89.9 62.7Q89.8 63.2 89.6 63.5Q89.5 63.7 89.4 64.3Q89.3 64.8 88.8 65.7Q88.3 66.7 88.3 66.9Q88.3 67.1 88 67.5Q87.7 67.8 87.7 68.1Q87.7 68.3 87.5 68.7Q87.3 69.1 87.1 69.2Q86.9 69.4 86.3 70.6Q85.7 71.8 85.5 72Q85.4 72.1 85 72.9Q84.6 73.6 84.3 73.8Q84 74.1 84 74.2Q84 74.4 83.7 74.6Q83.4 74.9 83.4 75Q83.4 75.1 83.1 75.4Q82.8 75.6 82.8 75.8Q82.8 75.9 81.7 77.1Q80.7 78.2 80.7 78.3Q80.7 78.5 79.6 79.6Q78.5 80.7 78.3 80.7Q78.2 80.7 77.9 81.1Q77.7 81.4 77.5 81.4Q77.4 81.4 77 81.9Q76.5 82.4 76.4 82.4Q76.2 82.4 75.8 82.9Q75.3 83.4 75.2 83.4Q75 83.4 74.4 84Q73.8 84.6 73.6 84.6Q73.5 84.6 72.2 85.5Q70.8 86.5 70.3 86.7Q69.8 86.9 69.6 87.1Q69.5 87.3 67.7 88.2Q66 89.1 65.7 89.1Q65.5 89.1 64.7 89.5Q64 89.8 63.8 89.8Q63.5 89.8 63.5 89.9Q63.4 90 63.2 90Q62.9 90 62.9 90.1Q62.8 90.2 62.6 90.2Q62.4 90.2 62.3 90.3Q62.3 90.4 62 90.4Q61.8 90.4 61.1 90.7Q60.5 91 60.1 91Q59.6 91 59.6 91.1Q59.5 91.2 59.2 91.2Q58.8 91.2 58.4 91.4Q58 91.6 56.9 91.7Q55.9 91.8 55.9 91.9Q55.8 92 55.1 92Q54.3 92 54.3 92.1Q54.2 92.2 53.1 92.2Q52 92.2 52 92.3Q51.9 92.4 51.6 92.4Q51.3 92.4 49.5 92.4Q47.7 92.4 47.7 92.3Q47.6 92.2 45.7 92.1Q43.8 92 43.8 91.9Q43.7 91.8 43.2 91.8Q42.6 91.8 42.6 91.7Q42.5 91.6 42.1 91.6Q41.7 91.6 41.3 91.4Q41 91.2 40.1 91.1Q39.3 91 39 90.8Q38.6 90.6 38.3 90.6Q37.9 90.6 37.7 90.4Q37.5 90.2 36.8 90.1Q36.2 90 35.9 89.8Q35.7 89.6 35 89.5Q34.2 89.3 33.4 88.8Q32.6 88.3 32.1 88.2Q31.7 88.1 31.5 87.9Q31.4 87.7 30.7 87.4Q29.9 87.1 29.8 86.9Q29.6 86.7 29.4 86.7Q29.2 86.7 29 86.5Q28.9 86.3 28.7 86.3Q28.6 86.3 28.4 86.1Q28.3 85.9 27.9 85.8Q27.6 85.7 27.3 85.4Q27.1 85.2 26.7 85Q26.2 84.8 26 84.5Q25.7 84.2 25.3 84Q24.9 83.8 23.7 82.7Q22.6 81.6 22.5 81.6Q22.3 81.6 20.4 79.8Q18.6 77.9 18.6 77.7Q18.6 77.6 17.6 76.6Q16.6 75.5 16.6 75.4Q16.6 75.2 16 74.6Q15.4 74 15.2 73.5Q15 73.1 14.7 72.9Q14.5 72.6 14.4 72.3Q14.3 71.9 13.9 71.5Q13.5 71 12.9 69.8Q12.3 68.6 12 68.3Q11.7 67.9 11.7 67.7Q11.7 67.4 10.9 65.9Q10.2 64.4 10.2 64.2Q10.2 63.9 10.1 63.9Q10 63.8 10 63.6Q10 63.3 9.9 63.3Q9.8 63.2 9.8 63Q9.8 62.7 9.7 62.7Q9.6 62.6 9.6 62.4Q9.6 62.2 9.3 61.5Q9 60.9 8.9 60.2Q8.8 59.4 8.6 59.1Q8.4 58.7 8.4 58.3Q8.4 57.9 8.3 57.8Q8.2 57.8 8.2 57.3Q8.2 56.9 8.1 56.8Q8 56.8 8 56.2Q8 55.5 7.9 55.5Q7.8 55.4 7.8 54.8Q7.8 54.2 7.7 54.1Q7.6 54.1 7.6 52.7Q7.6 51.4 7.5 51.4Q7.4 51.3 7.5 48.8Q7.6 46.3 7.7 46.3Q7.8 46.2 7.8 45.5Q7.8 44.8 7.9 44.7Q8 44.7 8.1 43.6Q8.2 42.4 8.3 42.4Q8.4 42.3 8.4 41.9Q8.4 41.5 8.6 41.1Q8.8 40.8 9 39.6Q9.2 38.5 9.4 38.3Q9.6 38 9.8 37.1Q10 36.2 10.3 35.7Q10.5 35.3 10.7 34.6Q10.9 33.8 11.8 32.1Q12.7 30.3 12.9 30.2Q13.1 30 13.2 29.7Q13.3 29.3 13.7 28.9Q14.1 28.5 14.2 28.1Q14.3 27.8 14.5 27.6Q14.6 27.5 14.8 27.1Q15 26.6 15.3 26.4Q15.6 26.1 15.9 25.6Q16.2 25 16.6 24.7Q17 24.4 17 24.2Q17 24.1 17.7 23.4Q18.4 22.8 18.4 22.7Q18.4 22.5 19.9 20.9Q21.5 19.3 21.7 19.3Q21.8 19.3 22.6 18.6Q23.3 17.8 23.4 17.8Q23.6 17.8 24.3 17.1Q25 16.4 25.2 16.4Q25.3 16.4 25.9 15.9Q26.4 15.4 27.1 15.1Q27.7 14.8 27.9 14.6Q28.2 14.3 28.5 14.2Q28.9 14.1 29 13.9Q29.2 13.7 31.3 12.6Q33.4 11.5 33.7 11.5Q33.9 11.5 34.4 11.2Q34.8 10.9 35.4 10.8Q35.9 10.7 36.1 10.5Q36.4 10.4 36.6 10.4Q36.9 10.4 37.5 10.1Q38.1 9.8 38.5 9.8Q38.8 9.8 39.2 9.6Q39.5 9.4 40.2 9.3Q41 9.2 41 9.1Q41.1 9 42.6 8.8Q44.1 8.6 44.1 8.5Q44.2 8.4 44.8 8.4Q45.5 8.4 45.5 8.3Q45.6 8.2 46.8 8.2Q48 8.2 48 8.1ZM52.4 9.2Q49 9 48.9 9.1Q48.8 9.2 47.5 9.2Q46.1 9.2 46.1 9.3Q46 9.4 45.1 9.4Q44.2 9.4 44.1 9.5Q44.1 9.6 43.2 9.7Q42.2 9.8 42.2 9.9Q42.1 10 41.3 10.1Q40.5 10.2 40.4 10.3Q40.4 10.4 40 10.4Q39.7 10.4 39.4 10.5Q39 10.7 38.7 10.7Q38.3 10.7 38.3 10.8Q38.2 10.9 37.4 11.1Q36.6 11.3 36.3 11.5Q36.1 11.7 35.5 11.8Q35 11.9 34.8 12.1Q34.5 12.3 34.3 12.3Q34 12.3 33.9 12.5Q33.7 12.7 33.5 12.7Q33.3 12.7 31.7 13.5Q30.1 14.3 30 14.5Q29.8 14.6 29.5 14.7Q29.2 14.8 29 15Q28.9 15.2 28.5 15.3Q28.2 15.4 28 15.6Q27.9 15.8 27.1 16.2Q26.4 16.6 26.2 16.9Q25.9 17.2 25.4 17.5Q24.9 17.8 24.5 18.2Q24.2 18.6 24 18.6Q23.9 18.6 23.3 19.1Q22.8 19.7 22.7 19.7Q22.5 19.7 20.7 21.5Q18.9 23.3 18.9 23.4Q18.9 23.6 18.4 24.1Q17.8 24.7 17.8 24.8Q17.8 25 17.4 25.3Q17 25.6 17 25.8Q17 25.9 16.7 26.2Q16.4 26.4 16.2 26.9Q16 27.3 15.7 27.5Q15.4 27.8 15.4 27.9Q15.4 28.1 15 28.5Q14.6 29 13 32.2Q11.3 35.4 11.1 36.2Q10.9 37.1 10.7 37.3Q10.5 37.5 10.5 37.8Q10.5 38 10.4 38.4Q10.2 38.7 10.1 39.5Q10 40.2 9.9 40.2Q9.8 40.3 9.7 40.9Q9.6 41.6 9.5 41.6Q9.4 41.7 9.3 42.6Q9.2 43.5 9.1 43.6Q9 43.6 8.9 44.9Q8.8 46.2 8.7 46.3Q8.6 46.3 8.5 48.9Q8.4 51.5 8.5 51.6Q8.6 51.6 8.6 52.8Q8.6 54.1 8.7 54.1Q8.8 54.2 8.9 55.4Q9 56.6 9.1 56.6Q9.2 56.7 9.3 57.6Q9.4 58.5 9.5 58.6Q9.6 58.6 9.7 59.4Q9.8 60.1 10 60.4Q10.2 60.8 10.2 61.1Q10.2 61.5 10.3 61.5Q10.4 61.6 10.4 62.1Q10.5 62.6 10.7 62.9Q10.9 63.1 11 63.7Q11.1 64.2 11.4 64.6Q11.7 65.1 11.7 65.3Q11.7 65.6 12.8 67.7Q13.9 69.9 14.3 70.3Q14.6 70.8 14.7 71.1Q14.8 71.4 15 71.6Q15.2 71.7 15.6 72.5Q16 73.2 16.3 73.4Q16.6 73.7 16.9 74.2Q17.2 74.8 17.6 75.1Q18 75.4 18 75.6Q18 75.7 20.6 78.5Q23.3 81.3 23.4 81.3Q23.6 81.3 24.5 82.1Q25.4 83 25.6 83Q25.7 83 26 83.3Q26.2 83.6 26.7 83.8Q27.1 84 27.3 84.3Q27.6 84.6 27.9 84.7Q28.3 84.8 28.5 85.1Q28.8 85.4 30.2 86Q31.6 86.7 31.7 86.9Q31.9 87.1 32.3 87.2Q32.8 87.3 32.9 87.5Q33.1 87.7 33.3 87.7Q33.5 87.7 34.7 88.3Q35.8 88.9 36 88.9Q36.3 88.9 36.3 89Q36.4 89.1 36.6 89.1Q36.9 89.1 36.9 89.2Q37 89.3 37.2 89.3Q37.5 89.3 38.1 89.6Q38.7 89.8 39.8 90Q41 90.2 41.3 90.4Q41.7 90.6 43.5 90.8Q45.3 91 45.3 91.1Q45.4 91.2 46.4 91.2Q47.4 91.2 47.5 91.3Q47.5 91.4 49 91.4Q50.4 91.4 52.3 91.3Q54.2 91.2 54.3 91.1Q54.3 91 56.2 90.8Q58 90.6 58 90.5Q58.1 90.4 58.4 90.4Q58.7 90.4 59.1 90.2Q59.4 90 59.9 90Q60.3 90 60.6 89.8Q61 89.6 61.3 89.6Q61.7 89.6 61.9 89.5Q62.2 89.3 62.4 89.3Q62.6 89.3 62.7 89.2Q62.7 89.1 63.3 89Q63.8 88.9 64.1 88.7Q64.3 88.5 64.6 88.5Q64.8 88.5 65 88.3Q65.3 88.1 65.5 88.1Q65.8 88.1 67.3 87.3Q68.9 86.5 69 86.3Q69.2 86.1 69.5 86Q69.9 85.9 70 85.7Q70.2 85.5 70.5 85.4Q70.8 85.4 71 85.2Q71.1 85 71.3 85Q71.4 85 71.6 84.8Q71.7 84.6 72.5 84.2Q73.2 83.8 73.9 83.1Q74.7 82.4 75.2 82.1Q75.7 81.8 77.6 80.1Q79.5 78.3 79.6 78Q79.7 77.7 79.9 77.7Q80.1 77.7 80.1 77.5Q80.1 77.4 80.7 76.9Q81.3 76.3 81.3 76.2Q81.3 76 82 75.2Q82.8 74.4 83 73.9Q83.2 73.5 83.5 73.2Q83.8 73 83.8 72.9Q83.8 72.7 84.2 72.3Q84.6 71.8 84.7 71.5Q84.8 71.1 85 71Q85.2 70.8 85.3 70.5Q85.4 70.2 85.8 69.5Q86.3 68.9 86.3 68.7Q86.3 68.4 87.1 67Q87.9 65.6 88 65Q88.1 64.5 88.5 63.8Q88.9 63 89 62.4Q89.1 61.8 89.2 61.7Q89.3 61.7 89.3 61.4Q89.3 61.2 89.5 60.8Q89.6 60.5 89.6 60.2Q89.6 59.8 89.7 59.8Q89.8 59.7 89.8 59.4Q89.8 59 89.9 59Q90 58.9 90.2 57.6Q90.4 56.3 90.5 56.3Q90.6 56.2 90.7 54.2Q90.8 52.2 90.9 52.1Q91 52.1 91 50Q91 47.9 90.9 47.9Q90.8 47.8 90.7 45.9Q90.6 44 90.5 43.9Q90.4 43.9 90.4 43.5Q90.4 43 90.3 43Q90.2 42.9 90.2 42.5Q90.2 42 90.1 42Q90 41.9 89.8 40.7Q89.6 39.5 89.4 38.9Q89.1 38.2 89.1 37.9Q89.1 37.5 88.7 36.8Q88.3 36.1 88.2 35.5Q88.1 35 87.7 34.4Q87.3 33.7 87.3 33.5Q87.3 33.3 86.7 32.1Q86.1 30.9 85.9 30.8Q85.7 30.6 85.5 30.1Q85.4 29.5 85.2 29.4Q85 29.2 84.9 28.9Q84.8 28.6 84.6 28.4Q84.4 28.3 84 27.5Q83.6 26.8 82.7 25.8Q81.8 24.8 81.8 24.6Q81.8 24.5 81.2 23.8Q80.5 23.2 80.5 23Q80.5 22.9 78.8 21.2Q77.1 19.5 77 19.5Q76.8 19.5 76.2 18.8Q75.5 18.2 75.4 18.2Q75.2 18.2 74.2 17.3Q73.2 16.4 72.9 16.3Q72.5 16.2 72.3 15.9Q72 15.6 71.4 15.3Q70.8 15 70.6 14.8Q70.5 14.6 69.9 14.5Q69.4 14.3 69.2 14.1Q69.1 13.9 67.7 13.2Q66.4 12.5 66.1 12.5Q65.9 12.5 65.4 12.2Q65 11.9 64.7 11.9Q64.5 11.9 63.8 11.5Q63 11.1 62.7 11.1Q62.4 11.1 62.3 11Q62.3 10.9 62 10.9Q61.8 10.9 61.1 10.6Q60.5 10.4 59.7 10.3Q58.8 10.2 58.4 10Q58 9.8 56.9 9.7Q55.9 9.6 55.9 9.5Q55.8 9.4 52.4 9.2ZM45.9 10.8Q45.9 10.7 50.1 10.7Q54.2 10.7 54.3 10.8Q54.3 10.9 55 10.9Q55.6 10.9 55.7 11Q55.7 11.1 56.3 11.1Q56.8 11.1 57.2 11.3Q57.7 11.5 58.6 11.6Q59.5 11.7 59.6 11.8Q59.6 11.9 59.9 11.9Q60.1 11.9 60.4 12.1Q60.8 12.3 61.1 12.3Q61.5 12.3 61.5 12.4Q61.6 12.5 62.1 12.6Q62.6 12.7 62.9 12.9Q63.1 13.1 63.7 13.2Q64.2 13.3 64.5 13.5Q64.7 13.7 64.9 13.7Q65.2 13.7 66.9 14.6Q68.7 15.4 68.8 15.6Q69 15.8 69.5 16Q70.1 16.2 70.2 16.4Q70.4 16.6 70.5 16.6Q70.7 16.6 70.8 16.8Q70.9 17 71.7 17.4Q72.4 17.8 72.7 18.1Q72.9 18.4 73.3 18.6Q73.8 18.8 74.9 19.8Q76 20.9 76.2 20.9Q76.3 20.9 77.8 22.4Q79.3 23.9 79.3 24Q79.3 24.2 80.3 25.2Q81.3 26.2 81.4 26.7Q81.6 27.1 81.9 27.3Q82.2 27.6 82.2 27.7Q82.2 27.9 83 28.9Q83.8 29.9 84 30.5Q84.2 31 84.4 31.2Q84.6 31.3 85.4 33.1Q86.3 34.8 86.3 35.1Q86.3 35.3 86.7 36Q87.1 36.8 87.1 37Q87.1 37.3 87.2 37.3Q87.3 37.4 87.3 37.6Q87.3 37.8 87.4 37.9Q87.5 37.9 87.5 38.2Q87.5 38.4 87.8 39.1Q88.1 39.7 88.3 40.9Q88.5 42.1 88.7 42.6Q88.9 43 88.9 43.5Q88.9 43.9 89 43.9Q89.1 44 89.1 44.6Q89.1 45.3 89.2 45.3Q89.3 45.4 89.3 46.6Q89.3 47.8 89.4 47.9Q89.5 47.9 89.4 51.3Q89.3 54.6 89.2 54.7Q89.1 54.7 89.1 55.4Q89.1 56 89 56.1Q88.9 56.1 88.8 57Q88.7 58 88.5 58.4Q88.3 58.8 88.3 59.3Q88.3 59.7 88 60.4Q87.7 61 87.7 61.3Q87.7 61.7 87.6 61.7Q87.5 61.8 87.4 62.3Q87.3 62.8 87.1 63.1Q86.9 63.3 86.8 63.9Q86.7 64.4 86.3 65Q85.9 65.7 85.9 65.9Q85.9 66.2 85.4 67.3Q84.8 68.5 84.6 68.7Q84.4 68.8 84.2 69.3Q84 69.9 83.6 70.3Q83.2 70.8 83.1 71.1Q83 71.4 82.7 71.7Q82.4 71.9 82.2 72.4Q82 72.8 81.7 73Q81.4 73.3 81.2 73.8Q80.9 74.4 80.5 74.7Q80.1 75 80.1 75.2Q80.1 75.3 78.4 77.1Q76.7 78.9 76.6 78.9Q76.4 78.9 75.1 80.2Q73.8 81.4 73.6 81.4Q73.5 81.4 73.2 81.7Q73 82 72.6 82.2Q72.1 82.4 71.9 82.7Q71.6 83 71.5 83Q71.3 83 70.6 83.6Q69.9 84.2 68.7 84.8Q67.4 85.4 67.3 85.5Q67.1 85.7 66.7 85.8Q66.3 85.9 65.4 86.4Q64.6 86.9 64.4 86.9Q64.1 86.9 63.4 87.3Q62.6 87.7 62.3 87.7Q62 87.7 61.4 88Q60.9 88.3 60.5 88.3Q60.2 88.3 60.2 88.4Q60.1 88.5 59.8 88.5Q59.4 88.5 59.4 88.6Q59.3 88.7 59 88.7Q58.6 88.7 58.6 88.8Q58.5 88.9 58.2 88.9Q57.9 88.9 57.4 89.1Q57 89.3 55.1 89.5Q53.3 89.6 52.9 89.6Q52.6 89.6 52.5 89.7Q52.5 89.8 49.9 89.8Q47.3 89.8 47.3 89.7Q47.2 89.6 46.3 89.6Q45.4 89.6 45.3 89.6Q45.3 89.5 44.7 89.5Q44.2 89.5 44.1 89.4Q44.1 89.3 43.4 89.3Q42.6 89.3 42.6 89.2Q42.5 89.1 41 88.8Q39.5 88.5 39.5 88.4Q39.4 88.3 37.7 87.8Q36 87.3 35.5 87Q35.1 86.7 34.9 86.7Q34.6 86.7 32.9 85.8Q31.1 85 31 84.8Q30.8 84.6 30 84.2Q29.2 83.8 29 83.6Q28.9 83.4 28.4 83.2Q28 83 27.7 82.7Q27.5 82.4 27.1 82.2Q26.6 82 26.3 81.6Q25.9 81.3 25.8 81.3Q25.6 81.3 22.4 78Q19.1 74.8 19.1 74.6Q19.1 74.5 18.5 73.7Q17.8 73 17.8 72.9Q17.8 72.7 16.8 71.4Q15.8 70.1 15.7 69.7Q15.6 69.4 15.4 69.2Q15.2 69.1 15 68.6Q14.8 68 14.6 67.9Q14.5 67.7 14 66.7Q13.5 65.8 13.5 65.5Q13.5 65.3 13.1 64.6Q12.7 64 12.5 63.2Q12.3 62.4 12 61.8Q11.7 61.3 11.7 60.9Q11.7 60.6 11.5 60.3Q11.3 59.9 11.3 59.6Q11.3 59.2 11.2 59.2Q11.1 59.1 11.1 58.8Q11.1 58.4 10.9 58Q10.7 57.6 10.5 55.8Q10.4 54 10.3 53.9Q10.2 53.9 10.2 52.7Q10.2 51.6 10.1 51.6Q10 51.5 10.1 48.9Q10.2 46.3 10.3 46.3Q10.4 46.2 10.4 45.6Q10.4 45 10.4 44.9Q10.5 44.9 10.7 43.3Q10.9 41.7 11.1 41.3Q11.3 41 11.5 39.9Q11.7 38.9 12 38.4Q12.3 37.8 12.5 37Q12.7 36.2 13 35.7Q13.3 35.3 13.3 35.1Q13.3 34.8 14.2 33.1Q15 31.3 15.2 31.2Q15.4 31 15.5 30.7Q15.6 30.3 15.8 30.2Q16 30 16 29.9Q16 29.7 16.2 29.6Q16.4 29.4 16.4 29.3Q16.4 29.2 16.6 29Q16.8 28.9 17.2 28.1Q17.6 27.4 18.3 26.7Q18.9 25.9 18.9 25.8Q18.9 25.6 22 22.6Q25 19.5 25.2 19.5Q25.3 19.5 26.4 18.7Q27.4 17.8 27.5 17.8Q27.7 17.8 28.4 17.2Q29.2 16.6 29.5 16.5Q29.8 16.4 30 16.2Q30.1 16 30.7 15.8Q31.2 15.6 31.3 15.4Q31.5 15.2 31.9 15.1Q32.4 15 32.5 14.8Q32.7 14.6 33.1 14.5Q33.4 14.3 33.7 14.3Q33.9 14.3 34.6 13.9Q35.2 13.5 35.7 13.4Q36.3 13.3 36.5 13.1Q36.8 12.9 37 12.9Q37.3 12.9 37.9 12.6Q38.5 12.3 38.9 12.3Q39.2 12.3 39.8 12Q40.5 11.7 40.9 11.7Q41.4 11.7 41.4 11.6Q41.5 11.5 41.9 11.5Q42.3 11.5 42.4 11.4Q42.4 11.3 42.9 11.3Q43.3 11.3 43.4 11.2Q43.4 11.1 43.8 11.1Q44.3 11.1 44.3 11Q44.4 10.9 45.1 10.9Q45.8 10.9 45.9 10.8ZM51.1 11.2Q47.8 11.1 47.7 11.2Q47.6 11.3 46.6 11.3Q45.6 11.3 45.5 11.4Q45.5 11.5 43.8 11.7Q42 11.9 42 12Q41.9 12.1 41.2 12.2Q40.5 12.3 40.1 12.5Q39.8 12.7 39.1 12.8Q38.3 12.9 38.3 13Q38.2 13.1 37.2 13.4Q36.2 13.7 35.9 13.9Q35.7 14.1 35.4 14.1Q35.2 14.1 34.8 14.4Q34.3 14.6 34.1 14.6Q33.8 14.6 32.9 15.1Q31.9 15.6 31.7 15.8Q31.6 16 31.1 16.2Q30.5 16.4 30.4 16.6Q30.2 16.8 29.9 16.9Q29.5 17 29.4 17.2Q29.2 17.4 28.5 17.8Q27.8 18.2 27.5 18.5Q27.3 18.8 27.1 18.8Q27 18.8 26.8 19Q26.5 19.3 26 19.6Q25.4 19.9 25.1 20.3Q24.8 20.7 24.6 20.7Q24.5 20.7 22.3 22.9Q20.1 25 20.1 25.2Q20.1 25.3 19.6 25.8Q19.1 26.2 19.1 26.4Q19.1 26.5 18.3 27.5Q17.4 28.6 17.3 28.9Q17.2 29.2 16.9 29.5Q16.6 29.7 16.5 30.1Q16.4 30.4 15.9 31.1Q15.4 31.7 14.6 33.4Q13.7 35.2 13.5 35.9Q13.3 36.7 13.1 36.9Q12.9 37.2 12.9 37.4Q12.9 37.6 12.8 37.7Q12.7 37.7 12.7 38Q12.7 38.2 12.6 38.3Q12.5 38.3 12.5 38.6Q12.5 38.8 12.2 39.5Q11.9 40.1 11.9 40.4Q11.9 40.8 11.8 40.8Q11.7 40.9 11.7 41.2Q11.7 41.6 11.5 42Q11.3 42.4 11.3 42.9Q11.3 43.3 11.2 43.4Q11.1 43.4 11.1 43.9Q11.1 44.5 11 44.5Q10.9 44.6 10.8 46.4Q10.7 48.2 10.6 48.2Q10.5 48.3 10.5 50.2Q10.5 52.1 10.6 52.1Q10.7 52.2 10.7 53.1Q10.7 54.1 10.8 54.1Q10.9 54.2 11 55.5Q11.1 56.8 11.2 56.8Q11.3 56.9 11.3 57.3Q11.3 57.8 11.4 57.8Q11.5 57.9 11.6 58.5Q11.7 59.1 11.8 59.2Q11.9 59.2 11.9 59.7Q11.9 60.1 12 60.2Q12.1 60.2 12.4 61.3Q12.7 62.5 12.9 62.7Q13.1 62.9 13.1 63.2Q13.1 63.4 13.3 63.7Q13.5 63.9 13.5 64.2Q13.5 64.4 14 65.2Q14.5 66.1 14.5 66.3Q14.5 66.6 14.6 66.9Q14.8 67.3 15 67.5Q15.2 67.6 15.4 68.2Q15.6 68.7 15.8 68.8Q16 69 16.1 69.3Q16.2 69.7 16.6 70.1Q17 70.6 17.1 70.9Q17.2 71.2 17.7 71.8Q18.2 72.3 18.2 72.5Q18.2 72.6 18.5 72.9Q18.8 73.1 19 73.6Q19.3 74.2 19.9 74.7Q20.5 75.2 20.5 75.4Q20.5 75.5 21.4 76.4Q22.3 77.2 22.3 77.3Q22.3 77.5 22.8 77.8Q23.2 78.2 23.3 78.3Q23.3 78.5 23.4 78.5Q23.6 78.5 24.9 79.8Q26.2 81.1 26.7 81.3Q27.1 81.4 27.3 81.7Q27.6 82 27.7 82Q27.9 82 28.1 82.3Q28.4 82.6 28.5 82.6Q28.7 82.6 29.4 83.2Q30.1 83.8 30.7 84Q31.2 84.2 31.3 84.4Q31.5 84.6 33.3 85.4Q35 86.3 35.5 86.4Q36.1 86.5 36.8 86.9Q37.5 87.3 37.9 87.3Q38.2 87.3 38.3 87.4Q38.3 87.5 38.6 87.5Q38.8 87.5 39.5 87.8Q40.1 88.1 40.5 88.1Q41 88.1 41 88.2Q41.1 88.3 41.4 88.3Q41.7 88.3 42.2 88.5Q42.6 88.7 43.7 88.8Q44.7 88.9 44.7 89Q44.8 89.1 48.2 89.2Q51.6 89.3 53.2 89.2Q54.8 89.1 54.9 89Q54.9 88.9 56.4 88.7Q58 88.5 58 88.4Q58.1 88.3 59.2 88.1Q60.3 87.9 60.4 87.8Q60.4 87.7 61.5 87.4Q62.6 87.1 62.9 86.9Q63.1 86.7 63.4 86.7Q63.6 86.7 63.9 86.5Q64.1 86.3 64.4 86.3Q64.6 86.3 66.6 85.4Q68.5 84.4 68.7 84.2Q68.8 84 69.1 83.9Q69.5 83.8 69.6 83.6Q69.8 83.4 70.5 83Q71.2 82.6 71.5 82.3Q71.7 82 72.1 81.9Q72.4 81.8 73.3 81Q74.3 80.1 74.4 80.1Q74.6 80.1 75.2 79.4Q75.8 78.7 76 78.7Q76.1 78.7 77.3 77.5Q78.5 76.3 78.5 76.2Q78.5 76 79.1 75.5Q79.7 75 79.7 74.8Q79.7 74.7 80.8 73.4Q81.8 72.2 81.9 71.9Q82 71.5 82.8 70.5Q83.6 69.5 83.8 68.9Q84 68.4 84.2 68.3Q84.4 68.1 84.9 67.1Q85.4 66.2 85.4 65.9Q85.4 65.7 85.7 65Q86.1 64.4 86.2 63.9Q86.3 63.3 86.5 63.1Q86.7 62.8 86.7 62.6Q86.7 62.4 87 61.7Q87.3 61.1 87.3 60.7Q87.3 60.4 87.5 60.1Q87.7 59.7 87.8 59Q87.9 58.3 88 58.2Q88.1 58.2 88.3 56.5Q88.5 54.9 88.6 54.9Q88.7 54.8 88.7 54.1Q88.7 53.4 88.8 53.3Q88.9 53.3 88.9 50Q88.9 46.7 88.8 46.7Q88.7 46.6 88.7 45.9Q88.7 45.2 88.6 45.1Q88.5 45.1 88.5 44.5Q88.5 44 88.4 43.9Q88.3 43.9 88.3 43.5Q88.3 43 88.2 43Q88.1 42.9 88.1 42.4Q88.1 41.8 88 41.8Q87.9 41.7 87.9 41.4Q87.9 41.1 87.7 40.7Q87.5 40.4 87.4 39.6Q87.3 38.9 87 38.4Q86.7 37.8 86.5 37Q86.3 36.2 86 35.7Q85.7 35.3 85.7 35.1Q85.7 34.8 85 33.3Q84.2 31.7 84 31.5Q83.8 31.4 83.3 30.4Q82.8 29.3 82.5 29.1Q82.2 28.9 82.2 28.7Q82.2 28.6 82 28.4Q81.8 28.3 81.6 27.8Q81.4 27.4 81.2 27.1Q80.9 26.9 80.9 26.8Q80.9 26.6 80.6 26.4Q80.3 26.1 80.3 26Q80.3 25.8 77.9 23.4Q75.5 20.9 75.4 20.9Q75.2 20.9 74.8 20.4Q74.4 19.9 74.2 19.9Q74.1 19.9 73.7 19.5Q73.4 19.1 73.2 19.1Q73.1 19.1 72.6 18.7Q72 18.2 71.6 18Q71.1 17.8 70.9 17.5Q70.7 17.2 69.6 16.7Q68.6 16.2 68.5 16Q68.3 15.8 66.9 15.1Q65.6 14.5 65.3 14.5Q65.1 14.5 64.5 14.1Q63.8 13.7 63.6 13.7Q63.3 13.7 63.3 13.6Q63.2 13.5 63 13.5Q62.7 13.5 62.7 13.4Q62.6 13.3 62.4 13.3Q62.2 13.3 61.5 13Q60.9 12.7 60.5 12.7Q60.2 12.7 59.9 12.5Q59.5 12.3 59.2 12.3Q58.8 12.3 58.8 12.2Q58.7 12.1 57.2 11.9Q55.7 11.7 55.7 11.6Q55.6 11.5 55.1 11.5Q54.5 11.5 54.5 11.4Q54.4 11.3 51.1 11.2ZM41.8 17.9Q41.8 17.8 42.7 17.8Q43.5 17.8 43.6 17.9Q43.6 18 44.2 18Q44.9 18 45.2 18.2Q45.6 18.4 45.9 18.4Q46.2 18.4 47.5 18.9Q48.8 19.5 49.3 20Q49.9 20.5 50 20.5Q50.1 20.5 51 21.3Q51.8 22.1 52 22.6Q52.1 23 52.4 23.2Q52.7 23.5 53.2 24.7Q53.8 26 54.6 26.2Q55.4 26.4 56.4 26.9Q57.4 27.3 58.6 28.4Q59.8 29.5 59.8 29.7Q59.8 29.8 60.1 30.1Q60.4 30.3 60.5 30.7Q60.7 31.1 60.7 31.3Q60.7 31.6 60.8 31.6Q60.9 31.7 60.9 31.9Q60.9 32.2 61 32.2Q61.1 32.3 61.1 33.4Q61.1 34.5 62.1 34.9Q63 35.4 63.2 35.5Q63.3 35.7 63.8 35.9Q64.2 36.1 65.3 37.2Q66.4 38.3 67 39.4Q67.6 40.5 67.6 40.9Q67.6 41.4 67.7 41.4Q67.8 41.5 67.8 42.8Q67.8 44.1 67.7 44.1Q67.6 44.2 67.6 44.5Q67.6 44.9 67.3 45.3Q67 45.8 66.9 47.5Q66.8 49.2 66.7 49.2Q66.6 49.3 66.5 49.9Q66.4 50.5 66.1 51.1Q65.8 51.7 65.6 51.9Q65.4 52 65.1 52.6Q64.8 53.2 64.8 53.5Q64.8 53.9 64.7 53.9Q64.6 54 64.6 54.8Q64.6 55.6 64.6 55.7Q64.5 55.7 64.6 55.8Q64.6 55.9 64.6 56Q64.5 56.1 64.6 56.2Q64.6 56.3 64.6 57.7Q64.6 59.1 64.2 59.4Q63.8 59.8 63.2 59.8Q62.5 59.8 62.3 60.7Q62.1 61.7 61.6 61.8Q61.2 61.9 61.1 62.5Q60.9 63 60.4 63.3Q59.8 63.5 59.6 63.7Q59.4 63.9 59.2 64.3Q59 64.7 59 64.9Q59 65.2 58.7 65.6Q58.3 66 58.2 66.1Q58 66.2 57.1 66.2Q56.3 66.2 56.3 66.1Q56.2 66 55.7 65.9Q55.1 65.8 53.9 65.1Q52.7 64.5 52.4 64.5Q52.2 64.5 51.8 64.9Q51.4 65.3 51.2 65.7Q51 66.1 51 66.3Q51 66.6 50.8 66.8Q50.6 67 50.5 67.7Q50.4 68.3 50.3 68.4Q50.2 68.4 50.2 69.3Q50.2 70.3 50.1 70.3Q50 70.4 50.1 70.5Q50.2 70.6 50.2 71.6Q50.2 72.6 50.7 73.6Q51.2 74.6 52 75.2Q52.8 75.8 54.3 76.5Q55.8 77.1 56 77.3Q56.1 77.5 57 77.9Q58 78.3 58.6 78.8Q59.2 79.3 59.8 79.5Q60.3 79.7 60.5 80Q60.8 80.3 61.1 80.4Q61.5 80.5 62.2 81.2Q62.9 81.8 63.1 81.8Q63.2 81.8 64.2 82.8Q65.2 83.8 64.3 84.3Q63.4 84.8 62.8 84.9Q62.2 85 62.1 85.1Q62.1 85.2 61.8 85.2Q61.6 85.2 60.9 85.4Q60.3 85.7 60 85.7Q59.6 85.7 59.6 85.8Q59.5 85.9 59.1 85.9Q58.6 85.9 58.6 86Q58.5 86.1 57.7 86.2Q56.9 86.3 56.8 86.4Q56.8 86.5 56.2 86.5Q55.5 86.5 55.5 86.6Q55.4 86.7 54.5 86.7Q53.6 86.7 53.5 86.8Q53.5 86.9 50.2 86.9Q46.9 86.9 46.9 86.8Q46.8 86.7 45.2 86.6Q43.6 86.5 43.6 86.4Q43.5 86.3 43.1 86.3Q42.6 86.3 42.2 86.1Q41.7 85.9 40.5 85.7Q39.3 85.5 39.3 85.4Q39.2 85.4 38.1 85.1Q37 84.8 36.7 84.6Q36.5 84.4 35.9 84.3Q35.4 84.2 34.8 83.8Q34.1 83.4 33.9 83.4Q33.6 83.4 32.7 82.9Q31.7 82.4 31.5 82.2Q31.4 82 30.7 81.7Q29.9 81.4 29.7 81.2Q29.4 80.9 29 80.6Q28.5 80.4 28.6 80Q28.7 79.5 29.1 78.8Q29.5 78 29.7 77.8Q29.9 77.7 30 77.3Q30.1 77 30.4 76.8Q30.7 76.5 30.7 76.4Q30.7 76.2 31 76Q31.3 75.7 31.3 75.6Q31.3 75.4 32.6 74Q34 72.5 34.2 72.5Q34.3 72.5 35.1 71.7Q35.9 70.8 35.9 70.7Q35.9 70.6 36.3 70.2Q36.7 69.9 36.7 69.7Q36.7 69.6 37.1 69.1Q37.5 68.7 38.1 67.5Q38.7 66.4 38.7 66.1Q38.7 65.9 38.9 65.6Q39.1 65.4 39.1 65.1Q39.1 64.9 39.3 64.6Q39.5 64.2 39.5 63.9Q39.5 63.5 39.6 63.2Q39.8 62.8 39.8 62.5Q39.8 62.2 39.9 62.1Q40 62.1 40 61.7Q40 61.4 40.1 61.3Q40.2 61.3 40.2 60.7Q40.2 60.2 40.3 60.2Q40.4 60.1 40.4 59.7Q40.4 59.2 39.9 59Q39.3 58.8 38.8 58.3Q38.2 57.8 38.1 57.8Q37.9 57.8 37 56.8Q36.1 55.8 35.5 54.7Q35 53.7 35 53.4Q35 53.2 34.8 52.8Q34.6 52.5 34.6 52.1Q34.6 51.6 34.5 51.6Q34.4 51.5 34.4 49.9Q34.4 48.3 34.5 48.2Q34.6 48.2 34.6 47.8Q34.6 47.3 34.8 47Q35 46.6 35 46.3Q35 45.9 35.2 45.7Q35.4 45.5 35.4 45.2Q35.4 45 35.7 44.2Q36.1 43.4 36.4 43.2Q36.7 42.9 36.8 42.6Q36.9 42.2 37.3 41.9Q37.7 41.6 38 41Q38.3 40.5 37.6 39.7Q36.9 39 36.7 38.3Q36.5 37.5 36.4 37.5Q36.3 37.5 36.3 36.2Q36.3 35 36.4 35Q36.5 34.9 36.5 34.7Q36.5 34.4 36.7 34Q36.9 33.6 36.5 33.4Q36 33.2 35.7 32.9Q35.5 32.6 35.4 32.6Q35.2 32.6 34.4 31.7Q33.6 30.8 33.2 30Q32.8 29.2 32.7 28.6Q32.6 28 32.5 27.9Q32.4 27.9 32.4 26.8Q32.4 25.6 32.5 25.6Q32.6 25.5 32.7 24.9Q32.8 24.3 33.1 23.8Q33.4 23.4 33.4 23.1Q33.4 22.9 34.5 21.6Q35.6 20.3 35.7 20.3Q35.9 20.3 36.1 20Q36.4 19.7 37.5 19.1Q38.5 18.6 38.8 18.6Q39 18.6 39.4 18.4Q39.7 18.2 40 18.2Q40.4 18.2 40.4 18.1Q40.5 18 41.1 18Q41.7 18 41.8 17.9ZM46.9 26Q46 26 44.5 26.4Q43 26.8 41.9 27.3Q40.9 27.9 40 28.7Q39.1 29.5 39.1 29.7Q39.1 29.8 38.8 30.1Q38.5 30.3 38.2 30.9Q37.9 31.5 37.9 31.7Q37.9 31.8 38.2 31.6Q38.5 31.4 38.6 31.1Q38.7 30.9 39.7 30Q40.7 29.1 40.8 29.1Q41 29.1 41.4 28.7Q41.8 28.3 42.2 28.2Q42.5 28.1 42.7 27.9Q42.8 27.7 43.2 27.5Q43.6 27.3 43.8 27.3Q44.1 27.3 44.3 27.1Q44.6 27 44.8 27Q45.1 27 45.3 26.8Q45.6 26.6 45.8 26.6Q46 26.6 46.1 26.5Q46.1 26.4 47 26.2Q47.9 26.1 47.8 26Q47.8 26 46.9 26ZM62.1 52Q60.9 51.4 60.8 51.4Q60.7 51.5 61 51.6Q61.3 51.8 61.6 52.1Q62 52.5 62.5 52.6Q63.1 52.7 63.2 52.6Q63.2 52.5 62.1 52Z"/></svg></span>
      <div>
        <div class="brand-name">Melete</div>
        <div class="brand-civ">${esc(civ.name)}${civ.endonym ? ' · ' + esc(civ.endonym) : ''}</div>
      </div>
    </div>
    ${hasNewWorld ? `<div class="tabs" role="tablist">
      <a class="tab-r" href="#view-review">${esc(ui.tabReview)}</a>
      <a class="tab-n" href="#view-newworld">${esc(ui.newWorld)}</a>
    </div>` : ''}
  </div>

  <main class="pane-review">
    <header class="hero">
      <div class="hero-meta">MELETE${range ? ' · ' + esc(range) : ''}</div>
      <h1>${esc(displayTitle)}</h1>
      ${prelude ? `<details class="hero-summary"><summary>${esc(freeLabels.summaryShow)}</summary><p class="hero-sub">${esc(prelude)}</p></details>` : ''}
      ${numbers.length ? `<div class="nums">${numbers.map(n => `<div class="num"><b>${esc(n.value)}</b><span>${esc(n.label)}</span></div>`).join('')}</div>` : ''}
      ${pulseHtml}
    </header>
    ${navItems ? `<nav class="sticky-nav">${navItems}</nav>` : ''}
    ${memorySecHtml}
    ${sectionsHtml}
    ${letterSecHtml}
    ${experimentsHtml}
    ${question ? `<blockquote class="q">${esc(question)}</blockquote>` : ''}
    ${selfSecHtml}
    ${freeSecHtml}
    ${recentHtml}
    ${coda ? `<p class="coda">${esc(coda)}</p>` : ''}
  </main>

  ${hasNewWorld ? `<section class="pane-newworld">${newWorldHtml}</section>` : ''}

  <footer><div>${esc(foot)}</div>${promoFooterYear ? `<p class="promo-foot">${promoFooterHtml(lang, promoFooterYear)}</p>` : ''}</footer>
</div>

${sunPop}
${moonPop}
${popovers.join('\n')}
</body>
</html>`;
}
