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
  domainProfiles = null,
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

  const AXIS_POS = { left: '10%', 'mid-left': '30%', center: '50%', 'mid-right': '70%', right: '90%' };
  const patHash = (s) => {
    let hv = 2166136261 >>> 0;
    const str = String(s || 'melete');
    for (let i = 0; i < str.length; i++) { hv ^= str.charCodeAt(i); hv = Math.imul(hv, 16777619) >>> 0; }
    return (hv % 900000) + 10000;
  };
  const patRng = (a) => {
    let s = a | 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  const buildDefPatSvg = (famRaw, density, seed) => {
    const fam = ['threshold', 'orbit', 'contour', 'lattice', 'ripple', 'mosaic', 'seal', 'bridge'].includes(famRaw) ? famRaw : 'contour';
    const dScale = density === 'airy' ? 0.72 : density === 'rich' ? 1.32 : 1;
    const rnd = patRng((Number(seed) > 0 ? Math.floor(Number(seed)) : patHash(fam + '|' + styleId)) + fam.length * 997 + styleId.charCodeAt(0) * 131);
    const W = 440, H = 260; let els = '';
    if (fam === 'threshold') {
      const n = Math.max(3, Math.round(5 * dScale));
      for (let i = 0; i < n; i++) { const x = 225 + rnd() * 35 + i * (165 / n) - (rnd() - 0.5) * 14, gY = 42 + rnd() * 140, gH = 34 + rnd() * 38; els += `<path d="M${x.toFixed(1)} 0 L${x.toFixed(1)} ${gY.toFixed(1)} L${(x + 17).toFixed(1)} ${gY.toFixed(1)} M${x.toFixed(1)} ${(gY + gH).toFixed(1)} L${(x + 17).toFixed(1)} ${(gY + gH).toFixed(1)} L${(x + 17).toFixed(1)} ${H}" fill="none" stroke="currentColor" stroke-width="1.05" opacity="${(0.36 + rnd() * 0.52).toFixed(2)}"/>`; }
      els += `<rect x="${(348 + rnd() * 20).toFixed(1)}" y="${(40 + rnd() * 24).toFixed(1)}" width="44" height="44" rx="2" fill="none" stroke="currentColor" stroke-width="1" opacity=".52"/>`;
    } else if (fam === 'orbit') {
      const cx = 372 + (rnd() - 0.5) * 34, cy = 88 + (rnd() - 0.5) * 44, n = Math.max(4, Math.round(6 * dScale));
      for (let i = 1; i <= n; i++) els += `<ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(28 + i * 24).toFixed(1)}" ry="${(16 + i * 15).toFixed(1)}" transform="rotate(${((i % 2 ? 1 : -1) * (12 + rnd() * 26)).toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})" fill="none" stroke="currentColor" stroke-width="${i === 2 ? '1.3' : '0.95'}" stroke-dasharray="${i % 3 === 0 ? '4 5' : 'none'}" opacity="${(0.32 + (1 - i / (n + 2)) * 0.55).toFixed(2)}"/>`;
    } else if (fam === 'contour') {
      const n = Math.max(5, Math.round(8 * dScale));
      for (let i = 0; i < n; i++) { const b = 24 + i * (230 / n), amp = 14 + rnd() * 22, x0 = 150 + rnd() * 60; els += `<path d="M${x0.toFixed(1)} ${b.toFixed(1)} C${(x0 + 95).toFixed(1)} ${(b - amp).toFixed(1)} ${(x0 + 185).toFixed(1)} ${(b + amp).toFixed(1)} ${W + 24} ${(b - 8 + rnd() * 18).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="${i % 3 === 0 ? '1.35' : '0.95'}" opacity="${(0.28 + (1 - Math.abs(i - n / 2) / n) * 0.5).toFixed(2)}"/>`; }
    } else if (fam === 'lattice') {
      const xStart = 216, step = Math.round(28 / Math.sqrt(dScale));
      for (let x = xStart; x <= W; x += step) els += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="currentColor" stroke-width=".9" opacity="${(0.22 + rnd() * 0.34).toFixed(2)}"/>`;
      for (let y = 16; y <= H; y += step) els += `<line x1="${xStart}" y1="${y}" x2="${W}" y2="${y}" stroke="currentColor" stroke-width=".9" opacity="${(0.20 + rnd() * 0.32).toFixed(2)}"/>`;
    } else if (fam === 'ripple') {
      const cx1 = 365 + (rnd() - 0.5) * 42, cy1 = 62 + (rnd() - 0.5) * 36, n = Math.max(5, Math.round(8 * dScale));
      for (let i = 1; i <= n; i++) els += `<circle cx="${cx1.toFixed(1)}" cy="${cy1.toFixed(1)}" r="${(i * 22).toFixed(1)}" fill="none" stroke="currentColor" stroke-width="1.05" opacity="${(0.66 - i * 0.045).toFixed(2)}"/>`;
    } else if (fam === 'mosaic') {
      const n = Math.max(10, Math.round(18 * dScale));
      for (let i = 0; i < n; i++) { const px = 215 + rnd() * 215, py = 14 + rnd() * 228, sz = 8 + rnd() * 22, rot = (rnd() * 90).toFixed(1); els += `<rect x="${px.toFixed(1)}" y="${py.toFixed(1)}" width="${sz.toFixed(1)}" height="${sz.toFixed(1)}" rx="2" transform="rotate(${rot} ${px.toFixed(1)} ${py.toFixed(1)})" fill="${i % 4 === 0 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width=".95" opacity="${(0.22 + rnd() * 0.34).toFixed(2)}"/>`; }
    } else if (fam === 'seal') {
      const bx = 280 + rnd() * 34, by = 38 + rnd() * 28;
      els += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="112" height="112" rx="6" fill="none" stroke="currentColor" stroke-width="1.35" opacity=".52"/><rect x="${(bx + 12).toFixed(1)}" y="${(by + 12).toFixed(1)}" width="88" height="88" rx="3" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="6 4" opacity=".46"/>`;
      for (let i = 0; i < 6; i++) els += `<line x1="${(bx + 20).toFixed(1)}" y1="${(by + 22 + i * 13.6).toFixed(1)}" x2="${(bx + 48 + rnd() * 44).toFixed(1)}" y2="${(by + 22 + i * 13.6).toFixed(1)}" stroke="currentColor" stroke-width="${i === 0 ? '2' : '1.15'}" opacity=".48"/>`;
    } else {
      const n = Math.max(4, Math.round(6 * dScale));
      for (let i = 0; i < n; i++) { const yB = 175 + i * 16, x1 = W - (140 + i * 38) + 25 + (rnd() - 0.5) * 30; els += `<path d="M${x1.toFixed(1)} ${yB} Q${((x1 + W + 20) / 2 - 18).toFixed(1)} ${(38 + i * 18 + rnd() * 16).toFixed(1)} ${W + 20} ${yB}" fill="none" stroke="currentColor" stroke-width="${i === 0 ? '1.5' : '1.05'}" opacity="${(0.32 + (1 - i / (n + 2)) * 0.52).toFixed(2)}"/>`; }
    }
    return `<svg class="def-pat" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${els}</svg>`;
  };
  const renderDefCardHtml = (prof, domId) => {
    if (!prof || !prof.archetype) return '';
    const isZh = uiLang === 'zh';
    const isLong = [...String(prof.archetype)].length > 8;
    const defFam = domId === 'H' ? 'threshold' : domId === 'A' ? 'ripple' : 'bridge';
    const pat = buildDefPatSvg(prof.pattern?.family || defFam, prof.pattern?.density || 'balanced', prof.pattern?.seed || patHash(domId + '|' + prof.archetype));
    const traits = Array.isArray(prof.traits) ? prof.traits.filter(Boolean).slice(0, 3) : [];
    const axes = Array.isArray(prof.axes) ? prof.axes.filter(a => a && a.left && a.right && AXIS_POS[a.place]).slice(0, 3) : [];
    const kicker = domId === 'H' ? (isZh ? 'H · 本期定调' : 'H · Profile') : domId === 'A' ? (isZh ? 'A · 本期画像' : 'A · Profile') : (isZh ? 'S · 本期定调' : 'S · Profile');
    return `<div class="def-card" data-domain="${esc(domId)}">${pat}<div class="def-inner"><div class="def-kicker"><span class="def-dot"></span><span>${esc(kicker)}</span></div><div class="def-head"><h3 class="def-title${isLong ? ' is-long' : ''}">${esc(prof.archetype)}</h3>${prof.code ? `<span class="def-code">${esc(prof.code)}</span>` : ''}</div>${prof.tagline ? `<p class="def-tagline">${esc(prof.tagline)}</p>` : ''}${traits.length ? `<div class="def-traits">${traits.map(tr => `<span class="def-trait">${esc(tr)}</span>`).join('')}</div>` : ''}${axes.length ? `<div class="def-axes">${axes.map(ax => `<div class="def-axis"><div class="def-track"><i style="left:${AXIS_POS[ax.place]}"></i></div><div class="def-lbl"><span>${esc(ax.left)}</span><span>${esc(ax.right)}</span></div></div>`).join('')}</div>` : ''}</div></div>`;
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
      ${(c.gain || c.cost) ? `<div class="gc-row">${c.gain ? `<span class="gc-item ok"><i>＋</i><span>${esc(c.gain)}</span></span>` : ''}${c.cost ? `<span class="gc-item no"><i>－</i><span>${esc(c.cost)}</span></span>` : ''}</div>` : ''}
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
      ${renderDefCardHtml(d.profile || (domainProfiles && domainProfiles[d.id]) || null, d.id)}
      ${(d.cards || []).length ? `<div class="bento">${d.cards.map((c, idx) => renderCard(c, idx, d.cards.length)).join('')}</div>` : ''}
      ${d.noteToAi ? `<div class="box note-ai"><div class="box-k">${esc(ui.noteAi)}</div><pre class="copyable">${esc(d.noteToAi)}</pre></div>` : ''}
      ${adviceBlocks}
      ${d.question ? `<blockquote class="q">${esc(d.question)}</blockquote>` : ''}
    </section>`;
  }).join('');

  const memorySecHtml = hasMemory ? (() => {
    const isZh = uiLang === 'zh';
    const MEM_COLS = { build: '#ad5139', write: '#2d6f66', life: '#a6782a', setup: '#456384' };
    const stLbl = st => (isZh ? { done: '已落定', active: '推进中', paused: '暂缓', pivoted: '转向' } : { done: 'Done', active: 'Active', paused: 'Paused', pivoted: 'Pivoted' })[st] || st || '';
    const catLbl = c => (isZh ? { build: '产品开发', write: '内容研究', life: '生活日常', setup: '工具环境' } : { build: 'Build', write: 'Writing', life: 'Life', setup: 'Tooling' })[c] || c || '';
    const scrapLbl = k => (isZh ? { quest: '偶发小事', mood: '当时状态', spark: '灵感碎片', detour: '临时拐弯' } : { quest: 'Side quest', mood: 'State / mood', spark: 'Spark', detour: 'Detour' })[k] || k;
    const threads = (memorySpace.threads || []);
    const drawers = (memorySpace.drawers || []);
    const works = (memorySpace.works || []);
    const stages = (memorySpace.stages || []);
    const scraps = (memorySpace.scraps || []);
    const opens = (memorySpace.openEnds || []);
    const monthly = Array.isArray(monthlyPulse) && monthlyPulse.length === 12 ? monthlyPulse.map(n => Number(n) || 0) : null;
    const maxMp = monthly ? Math.max(1, ...monthly) : 1;
    const rhythmHtml = monthly && monthly.some(v => v > 0)
      ? `<div class="mb-card mb-full"><div class="mb-head"><span class="mb-no">01</span><h3>${isZh ? '时间节律' : 'Rhythm'}</h3></div><div class="mb-months">${monthly.map((v, mi) => {
          const r = v / maxMp;
          const cnt = v === 0 ? 0 : Math.max(1, Math.min(4, Math.ceil(r * 4)));
          return `<div class="mb-mcol">${Array.from({ length: cnt }, () => `<i style="opacity:${(0.28 + r * 0.72).toFixed(2)}"></i>`).join('')}<small>${isZh ? `${mi + 1}月` : `M${mi + 1}`}</small></div>`;
        }).join('')}</div></div>`
      : '';
    const parseSpan = (span, idx, total) => {
      const ms = String(span || '').match(/(?:\d{4}-(\d{1,2})|(\d{1,2})(?:月|\/|\.))/g);
      if (ms && ms.length >= 2) {
        const vals = ms.map(x => Number(x.replace(/^\d{4}-/, '').replace(/[月/.]/g, ''))).filter(n => n >= 1 && n <= 12);
        if (vals.length >= 2) {
          const s = (Math.min(...vals) - 1) / 12 * 100;
          const e = Math.max(s + 8, Math.max(...vals) / 12 * 100);
          return [s, Math.min(100, e) - s];
        }
      }
      const s = (idx * (62 / Math.max(1, total)));
      return [s, Math.max(22, 96 - s - (idx % 2 ? 10 : 0))];
    };
    const chronicleHtml = threads.length ? `<div class="mb-card mb-full"><div class="mb-head"><span class="mb-no">02</span><h3>${isZh ? '项目与事件编年' : 'Project & event chronicle'}</h3></div><div class="mb-lanes">${threads.map((th, ti) => {
      const cat = th.cat && MEM_COLS[th.cat] ? th.cat : (th.group === 'life' ? 'life' : 'build');
      const col = MEM_COLS[cat];
      const [left, width] = parseSpan(th.span, ti, threads.length);
      const pid = `mem-th-${++popSeq}`;
      const beatsHtml = (th.beats || []).length ? `<ol class="mem-vbeats">${th.beats.map((b, bi) => {
        const glyph = b?.kind === 'start' ? '○' : b?.kind === 'turn' ? '◆' : b?.kind === 'pause' ? '❚' : b?.kind === 'land' ? '●' : (bi === 0 ? '○' : bi === th.beats.length - 1 ? '●' : '◆');
        return `<li class="mem-vbeat"><span class="mem-vglyph" aria-hidden="true">${glyph}</span><div class="mem-vhead">${b.date ? `<small>${esc(b.date)}</small>` : ''}<b>${esc(b.label || '')}</b></div>${b.note ? `<p class="mem-vnote">${esc(b.note)}</p>` : ''}${(b.evidence || [])[0]?.quote ? `<blockquote class="mem-vquote">「${esc(b.evidence[0].quote)}」</blockquote>` : ''}</li>`;
      }).join('')}</ol>` : '';
      popovers.push(`<div id="${pid}" popover class="mel-pop"><div class="pop-head"><div><div class="pop-kicker">${esc(catLbl(cat))}${th.span ? ` · ${esc(th.span)}` : ''}</div><h4>${esc(th.title)}</h4></div><button type="button" class="pop-close" popovertarget="${pid}" popovertargetaction="hide">×</button></div><div class="pop-body">${th.summary ? `<p>${esc(th.summary)}</p>` : ''}${beatsHtml}${th.userNote ? `<p class="mem-note">${esc(th.userNote)}</p>` : ''}</div></div>`);
      return `<button type="button" class="mb-lane" popovertarget="${pid}"><div class="mb-lane-name"><i style="background:${col}"></i><span>${th.pinned ? '★ ' : ''}${esc(th.title)}</span></div><div class="mb-track"><i style="left:${left.toFixed(1)}%;width:${width.toFixed(1)}%;background:${col}"></i></div><span class="mem-pill">${esc(stLbl(th.status))}</span></button>`;
    }).join('')}</div></div>` : '';
    const stagesHtml = stages.length >= 2 ? `<div class="mb-card ${works.length ? 'mb-5' : 'mb-full'}"><div class="mb-head"><span class="mb-no">03</span><h3>${isZh ? '阶段轨迹' : 'Stages'}</h3></div><div class="mb-stages">${stages.map(st => `<div class="mb-stage"><span class="mb-swhen">${esc(st.when || '')}</span><span class="mb-sspine"><i></i></span><div><b>${esc(st.word)}</b>${st.note ? `<p>${esc(st.note)}</p>` : ''}</div></div>`).join('')}</div></div>` : '';
    const worksHtml = works.length ? `<div class="mb-card ${stages.length >= 2 ? 'mb-7' : 'mb-full'}"><div class="mb-head"><span class="mb-no">04</span><h3>${isZh ? '成品目录' : 'Works index'}</h3></div><div class="mb-works">${works.map((wk, wi) => {
      const pid = `mem-wk-${++popSeq}`;
      popovers.push(`<div id="${pid}" popover class="mel-pop"><div class="pop-head"><div><div class="pop-kicker">${esc(wk.tag || (isZh ? '成品' : 'Work'))}${wk.date ? ` · ${esc(wk.date)}` : ''}</div><h4>${esc(wk.title)}</h4></div><button type="button" class="pop-close" popovertarget="${pid}" popovertargetaction="hide">×</button></div><div class="pop-body">${wk.outcome ? `<p>${esc(wk.outcome)}</p>` : ''}${(wk.evidence || [])[0]?.quote ? `<blockquote><p>「${esc(wk.evidence[0].quote)}」</p></blockquote>` : ''}</div></div>`);
      return `<button type="button" class="mb-work" popovertarget="${pid}"><span class="mb-wno">${String(wi + 1).padStart(2, '0')}</span><div><b>${esc(wk.title)}</b>${wk.outcome ? `<p>${esc(wk.outcome)}</p>` : ''}</div><span class="mb-wdate">${esc(String(wk.date || '').replace(/^\d{4}-/, ''))}</span></button>`;
    }).join('')}</div></div>` : '';
    const drawersHtml = drawers.length ? `<div class="mem-drawers">${drawers.map(dr => `<details class="mem-drawer"${dr.pinned ? ' open' : ''}>
      <summary><b>${dr.pinned ? '★ ' : ''}${esc(dr.title)}</b><span class="mem-pill">${esc(dr.span || stLbl(dr.status))}</span></summary>
      <div class="mem-drawer-b">${dr.summary ? `<p>${esc(dr.summary)}</p>` : ''}${dr.outcome ? `<p class="sec-sub">${esc(dr.outcome)}</p>` : ''}${(dr.evidence || [])[0]?.quote ? `<blockquote>「${esc(dr.evidence[0].quote)}」</blockquote>` : ''}${dr.userNote ? `<p class="mem-note">${esc(dr.userNote)}</p>` : ''}</div>
    </details>`).join('')}</div>` : '';
    const scrapsHtml = scraps.length ? `<div class="mem-scraps">${scraps.map(sc => `<article class="mem-scrap${sc.kind === 'mood' ? ' is-mood' : ''}">
      <div class="kicker"><span>${esc(scrapLbl(sc.kind || ''))}</span>${sc.date ? `<span class="cdate">${esc(sc.date)}</span>` : ''}</div>
      <h4>${esc(sc.title || '')}</h4>${sc.note ? `<p>${esc(sc.note)}</p>` : ''}${(sc.evidence || [])[0]?.quote ? `<blockquote>「${esc(sc.evidence[0].quote)}」</blockquote>` : ''}${sc.userNote ? `<p class="mem-note">${esc(sc.userNote)}</p>` : ''}
    </article>`).join('')}</div>` : '';
    const opensHtml = opens.length ? `<div class="mem-opens">${opens.map(oe => `<div class="mem-oe"><b>${esc(oe.title)}</b>${oe.where ? ` <span class="sec-sub">· ${esc(oe.where)}</span>` : ''}${oe.note ? `<p>${esc(oe.note)}</p>` : ''}</div>`).join('')}</div>` : '';
    return `<section id="domain-M" class="sec">
      <div class="sec-head">
        <h2>${isZh ? '01 · 记忆空间' : '01 · Memory Space'}</h2>
        ${memorySpace.headline ? `<p class="mem-headline">${esc(memorySpace.headline)}</p>` : ''}
        ${memorySpace.lead ? `<p class="sec-sub">${esc(memorySpace.lead)}</p>` : ''}
      </div>
      <div class="mb-grid">${rhythmHtml}${chronicleHtml}${stagesHtml}${worksHtml}</div>
      ${drawersHtml}${scrapsHtml}${opensHtml}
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
    const placardHtml = placards.length ? `<div class="pf-placards">${placards.map((p) => `<details class="pf-pl">
      <summary><small>${esc(p.slot || p.badge || '')}</small><b>${esc(p.title)}</b><p>${esc(p.blurb)}</p></summary>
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
  --gain:#336e5d;
  --cost:#a05b3e;
  --plq-bg:#f6f0e3;
  --plq-tag:#8d6822;
  --pat-op:.16;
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
    --gain:#8ec5b3;
    --cost:#dca489;
    --plq-bg:#252a33;
    --plq-tag:#bed2e8;
    --pat-op:.26;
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
.mark { width: 40px; height: 40px;border-radius:50%;background:transparent;color:var(--ac);display:inline-flex;align-items:center;justify-content:center;flex:none;}.mark svg{width:46px;height:46px;display:block;}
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
.gc-row{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:baseline;margin:10px 0 4px;padding-top:10px;border-top:1px solid var(--line);font-size:12.5px;line-height:1.56;}
.gc-item{display:inline-flex;align-items:baseline;gap:5px;color:var(--sub);}
.gc-item i{font-style:normal;font-size:11.5px;font-weight:700;line-height:1;}
.gc-item.ok i{color:var(--gain);}
.gc-item.no i{color:var(--cost);}
.def-card{position:relative;overflow:hidden;border-radius:18px;border:1px solid color-mix(in srgb,var(--def-c,var(--ac)) 26%,var(--line));background:color-mix(in srgb,var(--card) 93%,var(--def-c,var(--ac)));padding:22px 24px 20px;margin:0 0 18px;isolation:isolate;}
.def-card[data-domain="A"]{--def-c:var(--ac2);}
.def-card[data-domain="S"]{--def-c:var(--gain);}
.def-pat{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;color:var(--def-c,var(--ac));opacity:var(--pat-op);-webkit-mask-image:radial-gradient(ellipse 84% 100% at 88% 26%,#000 0%,rgba(0,0,0,.68) 44%,rgba(0,0,0,.10) 100%);mask-image:radial-gradient(ellipse 84% 100% at 88% 26%,#000 0%,rgba(0,0,0,.68) 44%,rgba(0,0,0,.10) 100%);}
.def-inner{position:relative;z-index:1;display:flex;flex-direction:column;gap:11px;}
.def-kicker{display:inline-flex;align-items:center;gap:7px;font-size:11px;font-weight:600;letter-spacing:.07em;color:var(--def-c,var(--ac));}
.def-dot{width:6px;height:6px;border-radius:50%;background:currentColor;}
.def-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;}
.def-title{margin:0;font-family:var(--serif);font-size:28px;font-weight:700;line-height:1.24;color:var(--ink);overflow-wrap:anywhere;}
.def-title.is-long{font-size:22px;line-height:1.32;}
.def-code{font-family:ui-monospace,Menlo,monospace;font-size:10.5px;font-weight:600;padding:2px 8px;border-radius:6px;background:color-mix(in srgb,var(--def-c,var(--ac)) 14%,transparent);color:var(--def-c,var(--ac));white-space:nowrap;}
.def-tagline{margin:0;font-size:13.5px;line-height:1.66;color:var(--sub);max-width:54ch;}
.def-traits{display:flex;flex-wrap:wrap;gap:6px;}
.def-trait{font-size:11px;font-weight:500;padding:3px 10px;border-radius:999px;background:color-mix(in srgb,var(--bg) 72%,transparent);border:1px solid color-mix(in srgb,var(--def-c,var(--ac)) 22%,var(--line));color:var(--sub);}
.def-axes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;padding-top:12px;border-top:1px dashed color-mix(in srgb,var(--def-c,var(--ac)) 22%,var(--line));}
.def-axis{display:flex;flex-direction:column;gap:5px;}
.def-track{position:relative;height:4px;border-radius:99px;background:color-mix(in srgb,var(--ink) 12%,transparent);}
.def-track i{position:absolute;top:50%;width:10px;height:10px;border-radius:50%;background:var(--def-c,var(--ac));border:2px solid var(--card);transform:translate(-50%,-50%);}
.def-lbl{display:flex;justify-content:space-between;font-size:10.5px;color:var(--faint);}
@media (max-width:680px){.def-axes{grid-template-columns:1fr;}}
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
.kp-mn-text{margin:0;padding:12px 14px;border:1px solid var(--ep-line);border-left:3px solid var(--ep-spot);border-radius:0 8px 8px 0;font-family:var(--serif,Georgia,serif);font-size:14.5px;line-height:1.85;color:var(--ep-ink);background:color-mix(in srgb,var(--ep-ink) 3%,var(--ep-paper));}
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
.mem-swim{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:14px;display:flex;flex-direction:column;gap:8px;}
.mem-swim-head{display:grid;grid-template-columns:minmax(110px,170px) 1fr;gap:12px;align-items:center;font-size:10.5px;color:var(--sub);}
.mem-swim-months{display:grid;grid-template-columns:repeat(12,1fr);text-align:center;font-variant-numeric:tabular-nums;}
.mem-swim-row{display:grid;grid-template-columns:minmax(110px,170px) 1fr;gap:12px;align-items:center;}
.mem-swim-name{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;min-width:0;}
.mem-swim-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mem-dot{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none;}
.mem-swim-track{position:relative;height:14px;display:flex;align-items:center;border-radius:999px;background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--line) 60%,transparent) 0 1px,transparent 1px calc(100% / 12));}
.mem-swim-bar{position:absolute;height:6px;border-radius:999px;opacity:.8;min-width:8px;}
.mem-swim-tick{position:absolute;top:50%;width:6px;height:6px;border-radius:50%;background:var(--card);border:1.5px solid currentColor;transform:translate(-50%,-50%);}
.mem-thread{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;margin-bottom:12px;}
.mem-head{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;}
.mem-head h3{margin:0;font-family:var(--serif);font-size:18px;display:flex;align-items:center;gap:8px;}
.mem-sum{margin:0 0 10px;font-size:13.5px;color:var(--sub);}
.mem-headline{font-family:var(--serif);font-size:20px;margin:4px 0;}
.mem-pill{font-size:11px;padding:2px 8px;border-radius:999px;border:1px solid var(--line);color:var(--sub);}
.mem-track{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:flex-start;}
.mem-node{display:inline-flex;flex-direction:column;gap:4px;max-width:100%;}
.mem-node summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;border:1px solid var(--line);background:var(--bg,var(--card));font-size:12px;color:var(--ink);}
.mem-node summary::-webkit-details-marker{display:none;}
.mem-node[open] summary{border-color:var(--th-color,var(--ac));background:color-mix(in srgb,var(--th-color,var(--ac)) 10%,var(--card));}
.mem-ng{color:var(--th-color,var(--ac));font-size:10px;}
.mem-node summary small{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--sub);}
.mem-node-pop{padding:8px 11px;border-radius:10px;background:color-mix(in srgb,var(--ink) 4%,var(--card));font-size:12.5px;color:var(--sub);max-width:520px;}
.mem-node-pop p{margin:0 0 4px;}
.mem-node-pop blockquote{margin:4px 0 0;padding:0;background:transparent;}
.mem-beats{margin:10px 0 0;padding-left:18px;border-left:1.5px solid color-mix(in srgb,var(--ac) 38%,var(--line));list-style:none;}
.mem-beats li{margin:8px 0;font-size:13.5px;color:var(--sub);}
.mem-beats li b{color:var(--ink);}
.mem-beats blockquote,.mem-drawer-b blockquote,.mem-scrap blockquote,.pf-pl-b blockquote{margin:6px 0 0;padding:6px 10px;border-radius:8px;background:color-mix(in srgb,var(--ink) 4%,var(--card));font-size:12.5px;color:var(--sub);}
@media (max-width:640px){.mem-swim-head,.mem-swim-row{grid-template-columns:1fr;gap:4px;}}
.mem-note{margin:8px 0 0;padding:6px 10px;border-left:2.5px solid var(--ac);background:color-mix(in srgb,var(--ac) 7%,transparent);font-size:12.5px;border-radius:0 8px 8px 0;}
.mb-grid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px;margin:12px 0;}
.mb-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px 20px;min-width:0;}
.mb-full{grid-column:span 12;}.mb-7{grid-column:span 7;}.mb-5{grid-column:span 5;}
.mb-head{display:flex;align-items:baseline;gap:8px;margin-bottom:12px;}
.mb-head h3{margin:0;font-size:13.5px;font-weight:600;color:var(--ink);}
.mb-no{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--sub);}
.mb-months{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;align-items:end;}
.mb-mcol{display:flex;flex-direction:column;align-items:center;gap:4px;}
.mb-mcol i{display:block;width:12px;height:12px;border-radius:50%;background:var(--ac);}
.mb-mcol small{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:9.5px;color:var(--sub);}
.mb-lanes{display:flex;flex-direction:column;gap:4px;}
.mb-lane{width:100%;border:0;background:transparent;text-align:left;font:inherit;color:inherit;cursor:pointer;display:grid;grid-template-columns:minmax(130px,210px) 1fr auto;gap:12px;align-items:center;padding:8px 6px;margin:0 -6px;border-radius:10px;}
.mb-lane:hover{background:color-mix(in srgb,var(--ink) 4%,transparent);}
.mb-lane-name{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:600;min-width:0;}
.mb-lane-name i{width:7px;height:7px;border-radius:50%;flex:none;}
.mb-lane-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mb-track{position:relative;height:8px;border-radius:999px;background:color-mix(in srgb,var(--ink) 6%,transparent);overflow:hidden;}
.mb-track i{position:absolute;top:0;bottom:0;border-radius:999px;min-width:10px;opacity:.88;}
.mb-stages{display:flex;flex-direction:column;gap:12px;}
.mb-stage{display:grid;grid-template-columns:64px 14px 1fr;gap:8px 10px;align-items:start;}
.mb-swhen{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10px;color:var(--sub);text-align:right;padding-top:5px;}
.mb-sspine{position:relative;display:flex;justify-content:center;align-self:stretch;}
.mb-sspine::before{content:"";position:absolute;top:12px;bottom:-18px;border-left:1px dashed var(--line);}
.mb-stage:last-child .mb-sspine::before{display:none;}
.mb-sspine i{position:relative;margin-top:8px;width:8px;height:8px;border-radius:50%;background:var(--card);border:2px solid var(--ac);}
.mb-stage b{font-family:var(--serif);font-size:20px;line-height:1.15;color:var(--ink);}
.mb-stage p{margin:2px 0 0;font-size:12px;color:var(--sub);line-height:1.5;}
.mb-works{display:flex;flex-direction:column;}
.mb-work{width:100%;border:0;border-top:1px solid var(--line);background:transparent;text-align:left;font:inherit;color:inherit;cursor:pointer;display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:start;padding:10px 4px;border-radius:6px;}
.mb-work:first-child{border-top:0;}
.mb-work:hover{background:color-mix(in srgb,var(--ink) 4%,transparent);}
.mb-wno,.mb-wdate{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:var(--sub);white-space:nowrap;}
.mb-work b{font-size:13.5px;color:var(--ink);}
.mb-work p{margin:3px 0 0;font-size:12px;color:var(--sub);line-height:1.5;}
@media (max-width:760px){.mb-7,.mb-5{grid-column:span 12;}.mb-lane{grid-template-columns:120px 1fr auto;gap:8px;}}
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
.mem-vbeats{list-style:none;margin:14px 0 0;padding:2px 0 2px 22px;position:relative;display:flex;flex-direction:column;gap:13px;}
.mem-vbeats::before{content:'';position:absolute;left:5px;top:10px;bottom:10px;width:1.5px;border-radius:999px;background:color-mix(in srgb,var(--th-color,var(--ac)) 32%,var(--line));}
.mem-vbeat{position:relative;display:flex;flex-direction:column;gap:4px;}
.mem-vglyph{position:absolute;left:-22px;top:3px;width:12px;text-align:center;font-size:9.5px;line-height:1;color:var(--th-color,var(--ac));background:var(--card);}
.mem-vhead{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;}
.mem-vhead small{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--sub);opacity:.8;}
.mem-vhead b{font-size:14px;color:var(--ink);font-weight:650;}
.mem-vnote{margin:0;font-size:13px;line-height:1.62;color:var(--sub);}
.mem-vquote{margin:2px 0 0;padding:6px 11px;border-radius:0 8px 8px 0;border-left:2px solid color-mix(in srgb,var(--th-color,var(--ac)) 45%,var(--line));background:color-mix(in srgb,var(--ink) 4%,var(--card));font-size:12.5px;color:var(--sub);}
.lt-sheet{background:var(--card);border:1px solid color-mix(in srgb,var(--ac2) 32%,var(--line));border-radius:18px;padding:28px 32px;}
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
.pf-pl{background:var(--plq-bg);border:1px solid transparent;border-radius:12px;padding:12px 14px;}
.pf-pl summary{cursor:pointer;list-style:none;}
.pf-pl summary small{display:block;font-size:10.5px;color:var(--plq-tag);font-weight:600;letter-spacing:.05em;}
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
      <span class="mark"><svg viewBox="104 158 1000 1000" fill="none" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M 535 225 C 595 225 653 267 674 325 C 731 337 777 381 765 433 C 815 455 851 495 851 535 C 851 551 847 564 839 577 C 840 608 832 633 817 657 C 807 674 807 703 810 728 C 812 742 805 749 795 749 L 786 749 C 782 749 781 755 781 761 C 781 772 773 777 766 777 C 765 785 762 790 753 793 C 744 796 740 807 736 816 C 727 834 711 834 692 827 C 679 822 668 814 658 809 C 651 805 645 811 641 821 C 626 850 622 885 631 912 C 637 934 651 944 676 958 C 727 986 780 1010 817 1052 C 673 1114 496 1106 358 1007 C 373 972 401 936 438 901 C 475 864 497 809 508 743 C 459 725 431 680 432 622 C 433 582 452 542 482 509 C 457 487 450 459 461 421 C 423 399 407 368 407 334 C 407 275 467 225 535 225 Z M 470 408 C 489 357 541 320 616 325 C 554 335 509 361 470 408 Z M 756 640 C 772 650 785 656 801 663 C 784 665 768 655 756 640 Z"/></svg></span>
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
