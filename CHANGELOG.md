# Changelog

## 0.9.28 — 2026.12.31

### 中文

- 修复打开「分享」后整个面板变空的问题：修正 `collectProjects()` 读取 `meta.stats.shareStats.projects` 时漏写 `.stats` 导致的 `TypeError` 崩溃，确保含项目统计的新复盘可正常预览与导出分享长图。

### English

- Fixed the panel going blank after opening Share: corrected a missing `.stats` segment in `collectProjects()` when reading `meta.stats.shareStats.projects`, preventing a `TypeError` crash on newer reviews so share cards preview and export properly.

## 0.9.27 — 2026.12.31

### 中文

- 补齐 `0.9.26` 中其余 8 种语言（简中、日、韩、西、法、德、俄、葡）的插件内更新日志条目，修复本地化标题匹配遗漏导致的 `export-qa` 校验失败。
- 同步内置技能清单至 `melete-skill 0.11.18`（Antigravity 内置 `skills/melete/manifest.json`）。

### English

- Backfilled the 8 localized in-app changelog files (`zh, ja, ko, es, fr, de, ru, pt`) for `0.9.26` after localized H1 headings skipped insertion, fixing the `export-qa` release check.
- Synced the bundled skill manifest to `melete-skill 0.11.18` (Antigravity bundled `skills/melete/manifest.json`).

## 0.9.26 — 2026.12.31

### 中文

- 精修五个界面区块并移除装饰性冗余：`04 自画像` 去掉顶部三条线索条形图；`03 AI 的信` 原话旁注改为统一细边框卡片、单行截断来源坐标与 `11.5px` 小号「收起」按钮；`02 协作复盘` 补充建议改为双列编号卡片与圆角问题条（无月牙边），并加入纯 CSS 弹窗入场与卡片悬停轻浮动画。
- 精简「你的新世界」：仅保留「为你挑选」与「全部方法库」两个标签页，移除「关于这一页」「延伸探索」及卡片顶部的「来自这面镜子」字样，改为「内置方法库 / 按本期协作维度匹配」。
- 全面去谜语化与平实文案：观察卡与标题规则改为结论先行、6–18 字直白短判断（移除 `title-behavior-sentence` 拦截）；更新九语自画像展签槽位名、自由复盘小标题（`整体印象` / `执笔 AI 自述` / `留给以后的话`）及 `同词不同义`，并在 `AI 落款` 下折叠 `历史参与者` 列表。

### English

- Refined five UI sections without crescent borders: removed the three summary clue bars in `04 Self-portrait`; restyled margin notes in `03 Letter from AI` as clean bordered cards with single-line truncated coordinates and a compact `11.5px` close button; turned follow-up advice in `02 Collaboration Review` into a two-column numbered card grid plus rounded question bar with pure CSS modal enter and card hover motion.
- Simplified `Your New World`: kept only the `Picks` and `Library` tabs, removed `About`, `Explore`, and the `From this mirror` card header, and switched wording to `Built-in catalog / Matched to this review`.
- Plain-language overhaul across prompts and labels: updated card/title guidance to conclusion-first 6–18 character plain judgments (removing `title-behavior-sentence`); refreshed 9-language self-portrait placard slots, Free Review headings (`Overall impression`, `Writer AI note`, `Notes for later`), and `Multiple meanings`; folded `Recorded participants` behind `<details>` in the AI colophon.

## 0.9.25 — 2026.12.30

### 中文

- 将复盘封面收拢至 `01 记忆空间` 并合并为一张开篇大卡：上半区展示年份、标题、可折叠总评（默认收起，仅点击上半区展开）、收束问题、意图与徽标，以细分割线隔开下半区的 `01 · 记忆空间` 标题与导语（缺少记忆数据时不渲染多余分割线）。
- 在 `02 协作复盘`、`03 AI 的信`、`04 自画像` 与 `05 自由复盘` 统一隐藏顶部封面卡片，首屏直接展示各页主体内容。

### English

- Scoped the review cover banner to `01 Memory Space` and merged it with the Memory Space intro into a single opening card separated by a hairline divider (top: year, title, click-to-expand summary collapsed by default, closing question, intention, and emblem; bottom: `01 · Memory Space` heading and lead; omits the divider when memory data is absent).
- Hid the top cover banner on `02 Collaboration Review`, `03 Letter from AI`, `04 Self-portrait`, and `05 Free Review` so every other tab opens directly into its main content.

## 0.9.24 — 2026.12.30

### 中文

- 修复 `02 协作复盘` 三张迷你定义卡片样式丢失问题：恢复 `0.9.23` 瘦身时被静态扫描误删的 28 条 `.mel-def-*` CSS 规则（因组件使用动态前缀 `pref + '-card'` 拼接），几何底纹重新置于卡片底层，恢复左对齐衬线标题、特性胶囊与底栏对齐。
- 修复顶栏期数下拉框（`mel-history-select`）文字上下被裁切与时间戳截断的问题：提升选择器权重至 `.mel .mel-history-select`（及 `.mel .mel-year-select`）以覆盖 `.mel select` 的 `padding: 10px 12px`，放宽最大宽度至 `260px` 并补齐明暗 `color-scheme`。

### English

- Fixed broken styling on the three mini domain profile cards in `02 Collaboration Review`: restored 28 `.mel-def-*` CSS rules accidentally removed during the `0.9.23` static dead-CSS sweep (they were referenced via a dynamic `pref + '-card'` prefix), placing the geometric pattern back behind the content with proper left-aligned serif titles, trait pills, and aligned footers.
- Fixed vertical clipping and timestamp truncation on the top-bar review switcher (`mel-history-select`): raised selector specificity to `.mel .mel-history-select` (and `.mel .mel-year-select`) so `.mel select` `padding: 10px 12px` no longer squashes the 34px control, widened `max-width` to `260px`, and added light/dark `color-scheme`.

## 0.9.23 — 2026.12.30

### 中文

- 同步 DSH 0.9.23 界面精简、「你的新世界」四页签改版与新疆背景配图清理，并完整保留 Magpie 专属阶段/来源视图与 9 语文案。
- 同步代码减负与隐私修复：移除 `memEdits`、停用卡片（`modeMeter / dotMatrix / pills`）、旧 `blocks` 兼容层与 `.md` 回退，方法库经 `/api/state` 下发并恢复 `local-sc-` 私有碎片公开过滤；README 截图改为 GitHub raw 链接、npm 包排除 `docs/demo`，并更新 8 语示例截图。

### English

- Synced DSH 0.9.23 panel simplifications, the four-tab theme-adaptive “Your New World” redesign, and removal of Xinjiang background photos/credits while preserving Magpie’s stage/source views and 9-language copy.
- Synced codebase slimming and privacy fix: removed `memEdits`, retired cards (`modeMeter / dotMatrix / pills`), the old `blocks` compat layer, and legacy `.md` fallback; served `lens/methods.json` via `/api/state` and restored `local-sc-` private scrap filtering on public exports. README images now use GitHub raw URLs, `docs/demo` is excluded from npm packages, and all 8 language demo screenshots were refreshed.

## 0.9.22 — 2026.12.29

### 中文

- 新增三域定义卡片（`domainProfiles`）：在 `02 协作复盘`（总览三联可点击名片与单域大卡）与分享长图 `03 / 04 / 05` 顶部展示称号（4–20 字弹性缩放换行）、定性零数字刻度轴与 8 家族本地几何底纹（随八大文明配色与明暗切换），旧复盘缺失时静默跳过。
- 优化 `02 协作复盘` 与分享导出视觉：普通观察卡改为 2 列等高齐底网格，所有特殊卡改为通栏条带并完整保留既有功能与复制按钮；得失与「瞬间」原话统一为无框淡点（`＋ / －`）与无框衬线开引号 `“`；放宽 `collabSummary` 截断并加入跨页锚词软重排（仅影响分享默认选卡顺序）。
- 重构 `01 记忆空间` 为艺术编辑部 Bento 流并支持任意自定义天数自适应节律图（单日时间轴、周对齐热力格、跨月点阵、12 月年历），修复采样按时间分桶与一次性测试回执降权，全站详情弹窗统一居中。
- 修复多项分享与宿主显示 Bug：修复 Antigravity 模型选择器误显 `DSH` 的问题（按宿主字段识别平台）；修复单图预览不居中、封面标题与序言重叠、`✦ 分享与导出` 按钮高矮不齐；`07 · 自画像` 展签改为等尺寸无边框分层（浅色 `#f6f0e3` / 深色 `#252a33`）并去除叠词与 `I5.2`；补齐全部 31 类自由复盘器物静态导出，修复 `tasteProfile` `fontSize: 16`、`eventTitle` 硬截断、英文 `shareMoment` 词界截断、`domino` 折行、`AI 表现信号` 折行、`08` 空色块与千分位数字，并调优九宫格 `01` 缩略图数字可读性与 `06` 行内角标轻量化。

### English

- Added optional three-domain definition cards (`domainProfiles`) across `02 Collaboration Review` (clickable trio overview cards and single-domain hero cards) and share pages `03 / 04 / 05`, featuring elastic 4–20 char titles, qualitative zero-number axes, and an offline 8-family parametric geometric pattern engine adapting to all 8 civilization themes and light/dark modes (silently skipped on legacy reviews).
- Refined `02 Collaboration Review` and share card typography: regular observation cards use an equal-height 2-column grid while all special cards span full-width horizontal bands with every existing card type and copy button intact. Unified gain/cost and moment quotes into borderless tinted `＋ / －` markers and unboxed serif opening quotes, relaxed `collabSummary` truncation, and added code-layer soft re-ranking for default share card order.
- Upgraded `01 Memory Space` to an editorial Bento layout with adaptive rhythm charts across arbitrary date ranges (single-day timeline, week-aligned heatmap, multi-month dots, 12-month calendar), proportional time-bucket sampling with probe-noise downweighting, and centered modal dialogs globally.
- Fixed share and host-detection bugs: Antigravity now displays `Antigravity` instead of `DSH` in the model selector via explicit `host` identification; centered single-card share previews, fixed cover headline/epigraph overlap, and matched top-bar `Share & Export` button height. Converted `07 · Self Portrait` plaques to equal-size borderless dual-mode tiles (light `#f6f0e3`, dark `#252a33`) without stacked labels or internal codes; completed static export rendering for all 31 Free Review artifact types; fixed `tasteProfile` `fontSize: 16`, `eventTitle` hard truncation, English word-boundary clipping, `domino` and `AI Signals` wrapping, removed empty `08` color blocks, formatted large stats with `Intl.NumberFormat`, improved `01` nine-grid KPI legibility, and lightened `06` inline gift badges.

## 0.9.21 — 2026.12.28

### 中文

- 重做分享长图与分享面板：采用 `430px` 竖屏比例、柔和浅/深色纸夜配色、零月牙边与无圆环侧影徽标（`viewBox="104 158 1000 1000"`），统一 `01 封面` → `09 你的新世界` 顺序（单格式最多 9 张），导出 `2.5×` 高清 PNG。
- 分享面板新增「九宫格总览」（`440px` 等高缩略卡 + 底部柔化渐隐 + 常显页脚 + 拖拽调整出图顺序），顶部标签栏改为跳转模式，侧栏去除副标题，动态 `melete-skill` 引导页脚始终跟随最后一张可见长图。
- 修复 `02 · 记忆空间` 缺少月度山脊图的问题（`monthlyPulse` 数组读取修复），改用干净 12 月山脊图 SVG、等距月份刻度、编号竖向主线步骤与零孤立空洞均衡碎片排版；`06 · AI 的信` 保留完整正文、礼物淡琥珀高亮角标（`① / ②`）、句尾呼吸态光标与 SVG 礼物卡且不显示模型名。
- `07 · 自画像` 直接从 `.mesh.gz` 离屏 2× 渲染明暗双色透明底雕塑 PNG，并同时展示全量博物馆展签墙（上限 8 枚）与 `self` 档案卡（上限 4 张）；`08 · 自由复盘` 单列向下顺延（支持最多 15 张、延伸统计不显示口径、含健康线索卡片标淡色「非医疗诊断」角标与「写给下一位 AI 的便签」）；`09 · 你的新世界` 改为圆角微卡片与英中并列形态标签。
- 记忆空间主页去重重复主标题并替换为真实本机统计，移除 12 月时间泳道与盯住/留注脚/收起操作行，恢复直读竖向时间线；延伸统计 `?` 图标改为 Portal 即时浮层提示。
- 自由复盘升级为首批错峰并发（基于脱敏摘要与共享 AIMD 自适应并发闸门），允许带原话依据的状态/情绪/健康猜测并附免责声明；同时修复串行宿主下收尾阶段并发覆盖票据及 `503` 重试过慢的问题。

### English

- Redesigned share images and panel around a slim `430px` portrait layout with soft light/dark paper palettes, zero crescent borders, and the ringless portrait emblem (`viewBox="104 158 1000 1000"`). Unified `01 Cover` through `09 Your New World` ordering (single format, up to 9 images) exported at `2.5×` Retina resolution.
- Added Grid Overview (`440px` equal-height thumbnails with soft bottom fade, always-visible footer, and drag-and-drop card reordering). The top chip bar now jumps directly between pages, the sidebar drops the subtitle, and the dynamic `melete-skill` promo footer follows the last visible image.
- Fixed the missing 12-month ridge chart on `02 · Memory Space` (`monthlyPulse` array read fix), introducing a crisp ridge SVG with evenly spaced month ticks, numbered vertical mainline steps, and orphan-free scrap grids. `06 · AI Letter` keeps full prose, amber gift highlights (`① / ②`), inline breathing caret, and SVG gift cards without model names.
- `07 · Self Portrait` renders crisp `2×` transparent light and dark sculpture PNGs offscreen from `.mesh.gz`, pairing the full exhibition label wall (up to 8) with up to 4 dossier cards. `08 · Free Review` extends in a single column (up to 15 cards, extended stats without tooltip definitions, subtle "Not medical advice" badges on health-cued cards, and "Note for the next AI"). `09 · Your New World` adopts rounded micro-cards with bilingual form labels.
- Deduplicated the Memory Space hero headline, replaced the count bar with real local stats, removed the 12-month swimlane and pin/note/collapse toolbar in favor of a directly readable vertical timeline, and upgraded Extended Stats `?` icons to instant body-portal tooltips.
- Moved Free Review to staggered Batch-1 concurrency over redacted digest text with a shared AIMD adaptive concurrency gate, allowing evidence-backed mood/state/health guesses with clear disclaimers. Fixed sequential post-task ticket overwrites and slow `503` retries on single-slot hosts.

## 0.9.19 — 2026.12.28

### 中文

- 修复记忆空间详情弹窗与「你的新世界」详情抽屉遮罩覆盖不全、需要滑动查找的问题（统一改为 Portal 顶层居中挂载，补齐深浅色变量、滚动锁定、Esc 关闭与焦点恢复；分享面板同步顶层挂载）。
- 记忆空间「主线」升级为 12 个月彩色时间泳道 + 水平可点节点轨道卡片（点击泳道定位、点击节点就地展开原话），分享长图 `02 · 记忆空间` 与离线 HTML 同步升级。
- 「信笺目录 / 旁注快跳」移除重叠的竖排圆环，改为 2px 水平阅读进度条 + 横向换行数字胶囊（`1..N`）。
- 「AI 写信时顺带送上的礼物」小指针新增 10 种随机动效（绕题巡游、好奇戳一下、激动微颤、掏出小礼物、害羞躲开、画星芒、点头、弹跳、温柔放大、∞ 字兜圈），支持半程与结束平滑衔接，尊重系统减动效偏好。

### English

- Fixed incomplete backdrops and off-screen scroll positioning on Memory Space detail modals and Your New World detail drawers by mounting them (and the Share drawer) via body portals with full light/dark CSS variables, scroll lock, Escape closing, and focus restore.
- Upgraded Memory Space mainlines into a 12-month color-coded swimlane overview plus horizontal clickable milestone track cards (click a bar to jump, click a node to expand its quote). Synced across the `02 · Memory Space` share image and offline HTML export.
- Replaced overlapping vertical circle dots in the AI Letter TOC with a slim 2px horizontal reading progress bar and wrapping numbered capsule pills (`1..N`).
- Added 10 smooth random pointer animations to the "Gifts from AI with this letter" pointer (orbit, double click with ripple, wobble, gift pop, shy dodge, sparkle draw, nod, bounce, halo pulse, figure-8) with checkpoint/end transition handoff and `prefers-reduced-motion` support.

## 0.9.18 — 2026.12.27

### 中文

- 移除徽标人像外圈双圆环，重设 `viewBox="104 158 1000 1000"` 并协调题头、封面、分享长图页脚与离线 HTML 各处尺寸；同步更新 `icon-180.png`。
- Magpie 侧边栏图标（`page/icon.svg`、`ui/icon.svg`）切换为新的无圆环人像剪影。
- 作者自研代码许可证从 MITNC-1.0 升级为 MITNC-1.1（`LicenseRef-MITNC-1.1`），保留既有协作者 Apache-2.0 贡献与照见图谱 CC BY 4.0 授权。

### English

- Removed the outer double rings from the portrait emblem, re-framed to `viewBox="104 158 1000 1000"`, balanced sizes across hero, cover, share footer, and offline HTML headers, and regenerated `icon-180.png`.
- Updated Magpie sidebar icons (`page/icon.svg`, `ui/icon.svg`) to the new ringless portrait silhouette.
- Upgraded author-owned code license from MITNC-1.0 to MITNC-1.1 (`LicenseRef-MITNC-1.1`). Prior Apache-2.0 contributions and CC BY 4.0 Lens assets remain unchanged.

## 0.9.17 — 2026.12.25

### 中文

- 修复分享面板右上角关闭按钮（`✕`）点不开的问题：为右侧栏补上 Electron 顶部标题栏安全边距（`--dsh-frame-top-clearance`）与 `-webkit-app-region: no-drag`，放大并加深关闭按钮可点击区域；`Escape` 关闭时同步阻止事件冒泡。

### English

- Fixed an issue where the top-right close button (`✕`) in the Share panel could not be clicked on desktop: added top frame clearance (`--dsh-frame-top-clearance`) and `-webkit-app-region: no-drag` to the right sidebar and tab bar, enlarged and darkened the close button target, and stopped Escape event propagation.

## 0.9.16 — 2026.12.25

### 中文

- 对齐 DSH 后端能力：`lib/free-review.mjs` 补上 `normalizeExtraStats`，`lib/review.mjs` 同步自由复盘 15 张上限防填表规则与 `extraStats` 延伸统计生成提示。

### English

- Aligned backend parity with DSH: added `normalizeExtraStats` to `lib/free-review.mjs`, and updated `lib/review.mjs` with the 15-card Free Review ceiling guardrail and `extraStats` prompt guidance.

## 0.9.15 — 2026.12.25

### 中文

- 分享长图 `06 · AI 的信` 改为展示完整正文、`P.S.` 与末尾呼吸态竖条光标，并完整带上「AI 写信时顺带送上的礼物」、圆润小指针与编号礼物卡片。
- 分享长图 `07 · 自画像` 改为同时展示上方双列展签墙与下方档案卡（上限 4 张）；`04 · AI 的表现` 新增「照见」书签小卡。
- 移除分享面板高级选项里的「精简 / 完整」切换，统一默认展示标准长图；「你的新世界」新增无框 3 步流程条样式并保持筛选栏吸顶。

### English

- Share card 06 (AI Letter) now renders the full letter body, P.S. with the breathing vertical caret, the "Gifts from AI with this letter" heading, rounded pointer icon, and numbered gift cards.
- Share card 07 (Self-Portrait) now displays both the 2-column placard wall and up to 4 lower dossier cards together; share card 04 (AI Performance) adds a curated Reflection quote bookmark card.
- Removed the Concise/Full toggle from advanced share options in favor of a single unified long-image format, and added a 3-step horizontal stepper style plus sticky filter bars for Your New World.

## 0.9.14 — 2026.12.25

### 中文

- 「01 记忆空间」新增本机统计条（`年度最长战线`、`你的 AI 劳模`、`最密月份`），鼠标悬停可查看统计口径。
- 「你的新世界」卡片新增来源标签（`本期经历` / `场景示例`）与可点击的「查看详情 →」侧滑抽屉，完整展示介绍、场景示例、使用方法、提示词、作用、适用范围与参考来源。
- 分享长图升级：封面新增「AI 协作复盘」胶囊与可选 1 行「AI 估算」摘要条；记忆空间页新增节律小标签；自画像页回退档案卡上限收紧为 4 张并优化双列展签框；新世界页升级双语形态标签。

### English

- Added a local stats strip to 01 Memory Space (longest thread, top tool, peak month) with hover tooltips explaining methodology.
- Added source badges (This review / Example) and a clickable "Details →" slide-over drawer to Your New World cards showing overview, scenario, usage, prompt, effect, compatibility, and source.
- Upgraded share images: added an "AI Debrief" badge and optional 1-line "AI Estimate" strip on the cover, rhythm pills on Memory Space, a 4-card cap for fallback Self-Portrait dossier cards with a crisp 2-column placard grid, and bilingual kind labels on Your New World.

## 0.9.13 — 2026.12.25

### 中文

- 分享组图默认顺序对齐插件章节：`01 封面` → `02 记忆空间` → `03 你的用法` → `04 AI 的表现` → `05 社会互动` → `06 AI 的信` → `07 自画像` → `08 自由复盘` → `09 你的新世界`。
- 「AI 的信」礼物区新增「AI 写信时顺带送上的礼物」小标题，并在标题右侧加入圆润小指针图标。
- 「你的新世界」升级双语形态标签（`Workflow 工作流`、`Skill 技能`、`Technique 技巧`），并将卡片小标题收口为「场景示例」「使用方法」「作用」。

### English

- Aligned the default share deck order with plugin chapters: Overview → Memory Space → Your Usage → AI Performance → Society → AI Letter → Self-Portrait → Free Review → Your New World.
- Added the "Gifts from AI with this letter" header and a subtle rounded pointer icon in the AI Letter gifts section.
- Refined Your New World labels to "Scenario", "How to use", and "Effect" alongside bilingual Chinese kind labels.

## 0.9.12 — 2026.12.25

### 中文

- 自由复盘扩容：`cards` 提示词上限放宽至 15 张（强调有真实亮点才生成、不凑数），分享长图单页顺延拉长至最多 5 张卡片，不破坏原版式。
- 新增「延伸统计」（`extraStats`）开放 JSON 协议与卡片渲染：插件端支持 `本机统计` / `AI 估算` 标签与悬停 `?` 查看统计口径，长图端保持精简不显示口径说明，旧复盘完全兼容。

### English

- Expanded Free Review capacity: prompt guidance allows up to 15 artifact cards when supported by real material (ceiling, not a quota), and share long-image pagination extends vertically to up to 5 cards per page without breaking layout.
- Added the open `extraStats` JSON schema and card rendering: the plugin displays `Local` / `AI Estimate` badges with hover `?` methodology tooltips, while share images omit definition notes; legacy reviews remain fully compatible.

## 0.9.11 — 2026.12.25

### 中文

- 分享面板与长图按钮优化：标题精简为「分享本次复盘」并去掉多余副标题；补上主按钮样式使「保存 N 张长图」实心突出，并动态显示张数。
- 细节与用词打磨：「AI 的信」末尾（P.S. 后）新增柔和呼吸态竖条光标，移除礼物气泡左侧月牙边；「自我观察」「怎么试」等文案收口为「自画像」「使用方法」等更自然的书面语。

### English

- Share panel polish: shortened the header to "Share This Review", removed the redundant subtitle, added primary button styling for the save action, and displayed the live card count in the Chinese save button.
- Visual and copy refinement: added a subtle breathing vertical caret at the end of the AI letter P.S., removed the rounded left-border crescent on gift popovers, and updated "How to try" to "How to use".

## 0.9.10 — 2026.12.24 · Mneme Pro

### 中文

- 细节视觉与代码清理：移除 `03 · AI 的信` 邀请态残留的冗余副标并清理 3 组未使用的旧样式；修复插件界面、分享卡片、弹窗引用块与离线 HTML 导出中共 10 处「圆角叠加左边粗线」导致的边角月牙瑕疵，统一改为左侧直角对齐。

### English

- Visual polish and cleanup: removed the leftover subtitle line in the `03 · Letter from AI` invite state and pruned 3 unused CSS rule blocks; fixed 10 rounded-corner left-border crescent artifacts across the plugin UI, share cards, modal quote blocks, and offline HTML export by squaring the accented left edge.

## 0.9.9 — 2026.12.24 · Mneme Pro

### 中文

- 精简复盘阅读界面视觉噪音：移除 `03 · AI 的信` 眉标后的冗余提示与五步副标题多余分隔词；封面卡隐藏「查看详细总评 ↓」和「查看覆盖范围 ↓」提示（点击封面大卡片仍可静默展开总评）；修复弹窗内维度标签的默认按钮多余边框，并将「机理说明」升级为统一的柔和卡片样式。

### English

- Reduced visual clutter in the review reader: removed the trailing metadata line on the `03 · Letter from AI` header and trimmed extra step subtitle separators; hid the `View full summary ↓` and `View coverage ↓` hints on the cover card (clicking the card still silently toggles the full summary); fixed the stray default button border on the modal dimension label; and styled `How it came about` as a matching soft card.

## 0.9.8 — 2026.12.24 · Mneme Pro

### 中文

- 协调全端 Melete 徽章比例与留白：题头徽章由容器 `76px` 内置 `44px` 改为 `72px` 撑满容器（窄屏 `52px`），复盘封面徽章由 `46px` 调至 `54px`，分享长图页脚徽章由 `54px` 微收至 `48px`，离线 HTML 顶栏徽章由 `38px` 调至 `46px`，并轻融主题色以降低视觉负担。

### English

- Harmonized Melete emblem proportions across the plugin UI, share deck, and offline HTML export: the hero emblem now fills its `72px` slot (`52px` on narrow screens) instead of rendering at `44px` inside `76px`, the review cover emblem grew from `46px` to `54px`, the share footer emblem slimmed from `54px` to `48px`, and the offline HTML header mark rose from `38px` to `46px` with a calmer ink tint.

## 0.9.7 — 2026.12.24 · Mneme Pro

### 中文

- 将 Melete 徽章升级为纯矢量精修母版（严格同心双环、平滑手工贝塞尔曲线，透明底 `currentColor` 自适应深浅色），并同步更新透明底 `icon-180.png`、插件界面与离线 HTML 导出，消除旧描边锯齿，内联图标体积精简约 20 KB。

### English

- Refined the Melete emblem with a clean hand-drawn vector master (strictly concentric double rings, smooth Bézier curves, transparent `currentColor` for light/dark adaptation), updating `icon-180.png`, the plugin UI, and offline HTML export while removing jagged edges and trimming ~20 KB from inline SVG assets.

## 0.9.6 — 2026.12.24 · Mneme Pro

### 中文

- 更换 Melete 新徽章（参照 CC0 雕塑《仕女与鹤、松鼠》头部沉思侧影），同步到插件界面、透明底 `icon-180.png`、分享长图封面与离线 HTML 导出，深浅色自适应。
- 自画像没有展签卡片时，点云写生台始终居中显示；复盘原话锚词校验放宽至 2–14 字；某域返回卡片全部未通过核对时自动重试一次并记入未完成域；AI 的信小礼物第二阶段失败或为空时自动重试一次。
- 复盘记录默认打开 `01 记忆空间`（无可用记忆骨架时回退 `02 协作复盘`）；记忆空间上限放宽为主线 4 条（节点 8 个）、支线 8 条、碎片 10 条、未完线头 6 条。
- 档案盒（支线）与碎片（旁支小笺）统一改为等高可点击卡片，点击弹出详情弹窗查看完整原话、出处与本地钉住/隐藏/注脚。
- 全局移除大圆角卡片的单边粗「月牙边」，统一等宽细描边，修复窄屏离线 HTML 顶栏溢出；自由复盘统一底盘并改用 4 个低饱和辅助色点缀，提示词补充「语言像真人写的。」

### English

- Introduced the new Melete emblem (a monochrome contemplative profile inspired by *Female Figure with Crane and Squirrel*, CC0 1.0), synced across plugin UI, transparent `icon-180.png`, share-deck cover, and offline HTML export.
- Self-portrait sketch stand stays centered when no placards are present; quote anchor matching is relaxed to 2–14 chars; filtered-empty domains retry once before recording `skippedDomains`; Letter from AI retries Stage 2 gifts once on failure or empty output.
- Review Records now opens on `01 Memory Space` by default (falling back to `02 Collaboration`); caps raised to 4 main threads (8 beats), 8 drawers, 10 scraps, and 6 open ends.
- Drawers and scraps share equal-height clickable cards opening a detail modal with full quotes, sources, and local pin/hide/note actions.
- Removed thick single-side rounded "crescent" borders in favor of uniform 1px borders, fixed narrow-screen HTML header overflow, unified Free Review cards with a 4-hue accent cycle, and added a "write like a real person" cue.

## 0.9.5 — 2026.12.23 · Mneme Pro

### 中文

- 复盘记录分为五步。记忆空间梳理主线、支线、随手记和未完线头，支持本机钉住、隐藏和注脚。
- 协作卡片先给核心判断，可点开查看出处与分析。双列有空位且材料足够时，从已有记录补一张卡，无需再调用模型。
- AI 的信可按完整复盘或公开记录写作，右栏可查看原话旁注和线稿礼物。礼物跟随浅深色，既有记录也可按需补写。
- 自画像以点云写生台和短展签开场，下方档案说明判断、机制、建议与边界。自由复盘沿用主题配色，底色、AI 小传和便笺在「全部」筛选下可见。
- 分享长图每组最多九张，离线 HTML 采用五步静态布局。关闭自我观察后，公开导出会过滤私密记忆条目。九语 README 与本期同步。

### English

- Review Records has five steps. Memory Space organizes main threads, side projects, scraps, and loose ends, with local pinning, hiding, and notes.
- Collaboration cards lead with a judgment and open to sources and analysis. A two-column gap can be filled from existing evidence when there is enough material, without another model call.
- Letter from AI can draw on the full review or public records. The rail holds source notes and outline gifts that follow the light or dark theme. You can also draft a letter for an existing review.
- Self-portrait opens with a point-cloud sketch stand and short placards, followed by a dossier with judgments, mechanisms, suggestions, and limits. Free Review follows the active palette, and Taste Profile, AI Sketch, and Memo appear under All.
- Share-image sets run to nine pages and offline HTML uses a static five-step layout. Public exports filter private memory when Self-observation is off. All nine READMEs reflect this edition.

## 0.9.0 — 2026.12.21 · Prisma Max

### 中文

- 自由复盘在材料充足时，稳健模式通常生成 6–9 张卡，旗舰模式生成 8–12 张。瀑布流按实际卡高排列，展开、筛选或调整窗口时自动重排。
- 新增独立「自画像」席位（不占普通卡片配额）：每期随机抽取 2 个可选创作方向并降低近期重复权重；支持自绘纯静态小像 SVG（严格白名单校验，异常自动降级保留正文）与可选「留给以后的留言」（仅作当期作品保存，提供手动复制按钮，不会自动注入后续提示）。
- 自画像底部附实测「当期模型落款」：由宿主按实际返回或所选配置写入，区分共同参与者与仅负责复盘的执笔读者，并保留历史参与者标签；关闭「显示已验证来源」导出时自动隐藏模型、提供方、宿主与参与者信息。
- 新增独立「便笺」席位（可选 0–1 张，不占普通卡片配额）：夹在卡片末尾的纸条，聚焦一件不与普通短评重复的具体小事，页面内可展开「当时的瞬间」。
- 修复自画像落款居中错位、引用双引号重复与同款署名重复问题；同步更新各端默认版本标识与 README 版本说明。

### English

- With enough material, Free Review aims for 6–9 cards in Balanced mode and 8–12 in Flagship mode. Masonry uses measured card heights and reflows when you expand, filter, or resize.
- Added an independent Self-Portrait seat (separate from the ordinary card quota): draws 2 optional creative directions per review with reduced repeat weight for recent forms, supports an optional sanitized static SVG vignette (gracefully keeping prose if rejected), and an optional note for later (saved strictly as part of the issue with a manual Copy button, never auto-injected into future prompts).
- Added a verified model colophon at the foot of the Self-Portrait, stamped by the host from actual response or host-selected metadata, distinguishing collaborator vs reviewer-only roles and listing recorded participants. Turning off verified sources during export hides model, provider, host, and participant details.
- Added an independent Memo seat (optional 0–1 closing slip, separate from the card quota): focuses on a single concrete moment distinct from ordinary note cards, with an expandable moment quote in the interactive view.
- Fixed colophon text alignment, duplicate quotation marks on evidence chips, and duplicate signoff labels; synced release fallback labels and README edition headers.

## 0.8.0 — 2026.12.21 · Prisma Max

### 中文
- 新增 6 件万花筒官方器物：`promiseLedger`（对账簿）、`decisionMatrix`（权衡矩阵）、`evidenceIndex`（证据索引，中性显示出处数）、`circadianDial`（节律罗盘，仅用真实 24 小时统计）、`palimpsest`（重写本，自动计算版本差异）与 `marginNotes`（批注稿纸）。
- 修复深色与浅色模式下的可读性问题：离线 HTML 深色模式现正确切换编辑纸感器物底色；修复思维导图、流程图、光谱尺等在浅色模式下的硬编码深色底色与文字对比度。
- 所有器物卡片改为完全不透明表面，在文明背景下文字清晰可读；悬停时增加轻微跟随鼠标的光效（尊重系统减少动效偏好）。

### English
- Added 6 official kaleidoscope artifacts: `promiseLedger`, `decisionMatrix`, `evidenceIndex` (neutral source counts without punitive labels), `circadianDial` (single-ring real 24h counts only), `palimpsest` (automatic version diff), and `marginNotes`.
- Fixed light/dark mode contrast across existing artifacts: offline HTML dark mode now switches editorial card surfaces properly; removed hardcoded dark fills/text in mindmap, flow, and spectrum cards for crisp light-mode readability.
- Made all artifact cards fully opaque over civilization backgrounds and added a subtle mouse-following hover sheen (disabled when reduced motion is preferred).

## 0.7.1 — 2026.12.21 · Prisma Max

### 中文
- 首页「更多」默认折叠。展开后，可用两个胶囊按钮选择自由复盘模式，选择会自动保存。
- 切换四个主页面时，导航标签保持原位。复盘记录的日期选择和分享与导出位于同一顶栏，窄屏时移到下一行。

### English
- Home’s More section starts collapsed. Expand it to choose a free reflection mode using two pill buttons. Your choice is saved automatically.
- The four main tabs stay in place as you switch pages. The review date picker and Share & Export sit in the same navbar and move to the next row in narrow panels.

## 0.7.0 — 2026.12.21 · Prisma Max

### 中文
- **修复分享长图被拼接成少张超长图的问题**：点击「保存长图」时，现在按**每页分享页独立导出一张高清 PNG**（9 页就是 `-01.png` 到 `-09.png` 9 张），不再把多页纵向拼接成 2 张超长图导致清晰度被压缩；多页保存提示同步显示实际导出张数。
- **万花筒官方器物库新增 9 件新器物（独立纸本/墨本编辑气质）**：`ingredients`（协作配料表，定性主辅料 + 致敏原提示）、`cutout`（取舍切口 / 题外一孔）、`applause`（借来的掌声 / 词义对照，支持 SOLO 去附和与替它辩一句）、`credits`（片尾字幕）、`domino`（一句话的多米诺）、`volvelle`（同字异物私人词典）、`echo`（跨轮回响 / 认领联）、`erasurePoem`（删剩下的诗）、`weatherMap`（协作天气图，浅底气象传真图 + 站点互动 + `未见下文` 诚实虚尾）。全器物支持深浅双色、单朱红强调色、窄侧栏自适应与零 JS 离线 HTML 导出。
- **首页「更多」简化与创作模式档位**：点一次「更多」直接展开全部选项（移除嵌套的「高级」二级折叠），并新增「自由复盘创作模式」：默认**稳健**（鼓励约 25% 自创器物），可选**旗舰自由策展**（鼓励约 25–50% 自创器物，适合强模型）。
- **选材优先级、空轨诚实规则与 SVG 输出前体检**：自由复盘提示词优先挑选「反直觉 + 证据性强」的瞬间，记录未拍到后续时标注 `pending / 未见下文` 绝不脑补；新增 `validateCustomSvgQuality` 校验自创 SVG 画布、图形数量并将极端纯黑/纯白归一化为 `currentColor`，确保深浅模式都可读。

### English
- **Fixed share PNGs being stitched into fewer ultra-tall strips**: Saving share images now exports **one crisp PNG per visible share page** (e.g., 9 share pages export as `-01.png` through `-09.png`), preventing vertical stitching that caused compression and blurry text. The save toast now reports the exact exported image count.
- **9 new official Kaleidoscope artifacts with editorial light/dark styling**: Added `ingredients` (qualitative recipe label + allergen note), `cutout` (notch / punch-hole trade-offs), `applause` (SOLO echo muting + defence note), `credits` (end credits), `domino` (chain reaction tiles), `volvelle` (multi-sense personal lexicon), `echo` (cross-turn seam / claim slip), `erasurePoem` (found erasure poem), and `weatherMap` (meteorological fax chart with interactive station pins and honest `pending` dashed tails). All artifacts support Light/Dark paper-and-ink palettes, single restrained accent, narrow-sidebar responsiveness, and zero-JS offline HTML export.
- **Flattened Home "More" & creation mode toggle**: Clicking "More" once now reveals all options directly (no nested "Advanced" fold), including **Free reflection mode**: **Balanced** (default, encourages ~25% custom artifacts) or **Flagship curation** (encourages ~25–50% custom artifacts for stronger models).
- **Editorial priority, honest gaps & SVG quality check**: Prompts prioritize counterintuitive, strongly evidenced moments and mark unrecorded outcomes as `pending` instead of guessing. Added `validateCustomSvgQuality` to reject empty/tiny SVGs and normalize pure black/white fills to `currentColor` for safe Light/Dark contrast.

## 0.6.0 — 2026.12.20 · Prisma Max

> **破坏性变更 / Breaking Change**：由于本轮进行了结构瘦身、移除了早期旧格式兼容路径，对外期号由 `Prisma Pro` 升级为 **`Melete 2026.12.20 · Prisma Max`**。从本版起以 Prisma Pro 数据格式为起始基线，不再兼容早期旧版排版；历史文件不会被自动删除，列表也不会白屏，打开时会温和提示重新生成或手动删除。**如需保留早期复盘的完整排版，请先将其导出为离线详细 HTML 或长图。**

### 中文
- **版本升级说明（Pro → Max）**：本版在 Prisma Pro 精修基础上完成兼容包袱瘦身（移除早期 `!modern`、`self_letter` 等旧格式UI渲染分支，仅保留防白屏提示与删除入口），因此由 `Pro` 级升级为 **`Max` 级**（`Melete 2026.12.20 · Prisma Max`）。
- **长图分享三层分工与去重**：有 `shareMoment` 切片时，精简长图省去重复的 `eventTitle`，只保留「标题 → 发现/代价 → 原话现场」三层；提示词明确要求 `shareLine` 不再复述 `shareMoment` 原话，并去掉「用户回复 / 你回复」等冗余前缀。
- **原话标签口语化（九语同步）**：`当时拍板 / 当时交锋` 等改为直白人话：`当时你是这么说的`、`当时 AI 是这么做的`、`当时你是这么对外的`、`你当时这么写`、`当时原话`。
- **隐私提醒排版修复**：修复分享栏右侧「展开」按钮被长文案挤压成竖排折行的问题（补充 `white-space: nowrap; flex-shrink: 0`）。

### English
- **Edition upgrade (Pro → Max)**: Alongside the Prisma Pro polish, this release slims down legacy pre-Prisma UI rendering branches (`!modern`, `self_letter` display fallback) while keeping a safe non-crash notice and delete action. Because of this structural cleanup, the edition moves from `Pro` to **`Max`** (`Melete 2026.12.20 · Prisma Max`).
- **Breaking change**: Starting with Prisma Max, earlier legacy review layouts are no longer rendered. Existing files are never auto-deleted and never crash the list—opening one shows a gentle notice to regenerate or delete. **Export any older review to offline HTML or PNG before upgrading if you want to keep its legacy layout.**
- **Share card 3-layer separation**: When `shareMoment` is present, concise long-image cards omit the redundant `eventTitle` so each card shows **Title → Takeaway → Verbatim moment** without repeating the same quote; prompts instruct `shareLine` not to re-quote `shareMoment` and trim redundant "User replied" prefixes.
- **Plain-language moment tags (9 languages)**: Updated tags to direct everyday phrasing: "What you said", "What AI did", "What went out", "What you wrote", and "From the chat".
- **Privacy bar fix**: Prevented the Share panel's "Expand" button from wrapping vertically next to long privacy notices (`white-space: nowrap; flex-shrink: 0`).

## 0.5.1 — 2026.12.20 · Prisma Pro

### 中文
- 自我观察信封：有信件可打开时，标题下方新增「点击启封」提示与轻微火漆悬停反馈，移除报告顶栏冗余的「新世界 ↗」按钮。
- 常规复盘阅读节奏与四域口气：每域默认最多展示 4 张卡，其余收进底部「展开其余 N 条观察（完整档案）」；点击方向标签可跨档案筛选高亮，卡片徽章附极简图谱形状（两端 / 分布 / 出现）。取消单一「……者」标题模具，改为 4–16 字起伏节奏；H 域个别代价/盲区卡与 I 域拆封后可直白点破；A 域改用去术语查账视角并在展开详情后显示审查模型；右栏标签按域区分（A 域正面卡显示「也别急着夸」）。
- 自由复盘（万花筒）排版修复与去打卡感：修复 `box-sizing: border-box` 与 `height: 100%` 导致的每行上下重叠，12 列网格自动行配平消除右侧空洞，翻转牌改用 Grid 叠放避免长文裁切，筛选不再串卡；提示词改为随机抽选候选形态与 4–6 张控量，新增自动居中排布的 `flow` 关系流转图解卡并优化边标签留白。
- README 精简：九语 README 统一表述为支持九种语言，不再单独点名韩语。

### English
- Self-observation envelope: adds a subtle "Click to open" hint with gentle wax-seal hover feedback when a letter is ready, and removes the redundant top-bar "New World ↗" shortcut.
- Review pacing & domain voices: caps each domain view at 4 cards with a collapsible full archive below; direction pills filter across archived cards and badges show subtle lens-shape tags. Replaced the single noun-label title template with varied 4–16 CJK-char (or equivalent) pacing, allowed occasional candid notes on H cost/blind-spot cards and caring-blunt framing inside the sealed I domain, shifted domain A to plain-language evidence auditing (reviewer model shown inside expanded details), and localized per-domain side-rail headings (including "Hold the applause" on positive AI findings).
- Free reflection (Kaleidoscope) fixes & variety: fixed vertical row overlap (`box-sizing: border-box` + removed `height: 100%`), balanced 12-column rows to eliminate orphan holes, switched flip cards to Grid stacking so tall text never clips, stabilized state keys when filtering, narrowed prompt menus to a drawn subset targeting 4–6 cards, and added auto-laid-out `flow` diagrams with centered rows and edge-label pills.
- README cleanup: simplified language notes to simply state nine languages across all READMEs without singling out Korean.

## 0.5.0 — 2026.12.20 · Prisma Pro

### 中文
- 自由复盘升级为 **Prisma Pro 互动万花筒**：采用「直白搭档」口吻，置顶「品味、喜好和怎么拍板」底色主卡，每次复盘在画册分层 / 齐底 Bento / 真瀑布流中随机 3 选 1 落盘固定；支持思维导图、状态仪表、审美瞬间前后对照、3D 翻转反差牌、松紧光谱尺、关键落点点阵、分工天平、避雷清单、可展开时间轴、原话邮票、短评，以及白名单静态 SVG 定制图解卡（无脚本、无外链，异常自动退化）。
- 扉页瘦身并改为 10 种单重心非对仗结构（书名式、本人短原话、只留一问、单个意象等），详细总评收紧为 2–3 句并默认折叠在「查看详细总评 ↓」。
- 输入去肥留肉并采用单一版本：仅使用公共三域（H/A/S）事件与精选脱敏短原话，绝不包含「自我观察」；关闭「自我观察」导出时仍保留自由复盘并诚实提示可能含公开短原话。
- 「启用 AI 自由复盘」从首页高级折叠区移至**设置页**，旁附 `i` 隐私风险提示；离线详细 HTML 与分享 PNG 自动将互动卡渲染为静态展开态信息图（最多 4 张，按完整卡片排页）。旧报告 `blocks` 继续无损兼容。

### English
- Upgraded Free reflection into **Prisma Pro interactive kaleidoscope**: candid partner voice, pinned baseline card (taste, preferences, how you decide), blind-box 3-way layout persisted per review (Editorial / Bento / Masonry), plus interactive mindmap, state meters, before/after layout mock, 3D flip card, spectrum ruler, dot matrix, split bar, checklist pills, expandable timeline, quote stamp, notes, and sanitized static-SVG custom diagrams (no scripts, no external URLs, graceful fallback).
- Slimmed the review cover to 10 single-focus non-antithetical structures (book title, user quote, open question, single image, etc.), with the concise 2–3 sentence overview tucked inside a collapsible toggle.
- Switched to a single-version, quote-rich public input: uses only redacted events and curated short quotes from the three public domains (H/A/S), never Self-Observation. Public exports still keep Free reflection with a transparent reminder that short public quotes may appear.
- Moved **Enable AI free reflection** from Home → More → Advanced into **Settings** with an `i` privacy note; offline HTML and share PNGs render interactive cards as static expanded infographics (up to 4 full-card pages). Legacy `blocks` reviews remain fully compatible.

## 0.4.0 — 2026.12.20

### 中文
- 新增「自由复盘」页：位于「给自己的信」之后、与四个维度同级，在同一次复盘润色流程中基于本次范围一并生成（不改变 DSH / Codex 各自隔离读取边界，也不将私密自我观察写入自由页），支持组合式安全排版、未知版式退化为基础正文、有依据的可选固定展示模块与「由你选用的 AI 生成」标注。默认开启，可在「更多 → 高级」关闭；关闭、无内容或失败时不留空页、不阻断常规报告。
- 更新分享明信片与离线 HTML 导出：封面主标题改为「我和 AI 的……」并随范围（兼容中文「最近 30 天」）变化，副标题显示按生成时区固定的实际日期（缺时区旧报告确定性按 UTC 解释）；自由复盘能放下用全篇，超出 4 张优先 `shareBlocks` 或按 `priority` 选取完整段落并保持阅读顺序，不硬截句、不丢尾页；仅含标题或混入 `blocks` 的固定卡不算有效正文；详细 HTML 的 `methodIdeas.url` 以纯文本展示，保持唯一 `melete-skill` GitHub 外链。
- 强化公开导出隐私边界：润色生成的自由复盘仅基于公开 H/A/S 卡片并标记 `public-isolated`；公开导出剥离密信与私密引用，无公开来源标记的旧报告保守省略自由页。
- 许可证切换与第三方声明：自 `v0.4.0` 起，本插件作者自研代码许可证从 Apache-2.0 切换为 **MITNC-1.0**（自定义源码可用许可，`LicenseRef-MITNC-1.0`，取自 `the-shop/mitnc@c60939f`，见 `LICENSE`）；外部协作者（`Clever530`）既有中断与诊断相关贡献保留原 Apache-2.0 许可与署名（见 `LICENSE-APACHE-2.0` 与 `NOTICE`）；此前按 Apache-2.0 发布的旧版原授权不受影响；照见图谱保持 CC BY 4.0，并补齐 `NOTICE` 中内置 React 运行时（MIT）与「你的新世界」背景照片（CC BY 2.0 / CC0 1.0 / 公有领域）的第三方许可与署名。

### English
- Added **Free reflection** as a scrollable sibling tab after Self-observation, generated in the same single review run while preserving Magpie's isolated DSH/Codex read boundaries and keeping private self-observations out of public exports. Supports composable safe blocks, plain-prose fallback on unsupported layouts, an optional grounded profile card, and "Generated by the AI you chose" attribution. On by default and toggleable in **More → Advanced**; leaves no blank page and never blocks the standard report when off, empty, or failed.
- Updated share postcards and offline HTML exports: localized "Me and AI…" cover headlines (including CJK day labels) with timezone-fixed dates (legacy reports without timezone deterministically use UTC); Free reflection keeps full text within 4 pages, otherwise uses `shareBlocks` or whole-block `priority` selection preserving reading order without truncation or dropped tails; heading-only or card-in-`blocks` payloads are rejected; `methodIdeas.url` renders as plain text in offline HTML keeping only the single `melete-skill` GitHub link.
- Hardened public export privacy: polish-generated Free reflection uses public `H/A/S` cards only (marked `public-isolated`); public exports strip `self_letter` and private citations, and legacy reports without a trusted public source omit the Free reflection section.
- License switch & notices: starting from `v0.4.0`, Melete author-owned code switched from Apache-2.0 to **MITNC-1.0** (custom source-available license, `LicenseRef-MITNC-1.0`, from `the-shop/mitnc@c60939f`, see `LICENSE`). Prior external contributions (`Clever530`) remain under Apache-2.0 (see `LICENSE-APACHE-2.0` and `NOTICE`), prior Apache-2.0 releases retain their original authorization, Lens remains CC BY 4.0, and `NOTICE` now accurately attributes bundled React (MIT) and Your New World background photos (CC BY 2.0 / CC0 1.0 / Public Domain).

## 0.3.8 — 2026.12.20

- 分享长图不再在双标题卡片中重复显示事件句，内页页码不再与右上角日月纹样重叠，超长复盘导出长图时自动分卷保存，避免画布超限空白或请求过大；详细离线 HTML 保留双标题与正文的分段空行，九种语言均完整显示各域标题。 选择英文后，设置中的更新日志只显示英文。
- Share long images no longer repeat the event title in dual-title cards, interior page numbers no longer overlap the sun/moon emblem, and extra-tall exports split safely into parts to avoid blank canvases or oversized uploads. Detailed offline HTML now preserves paragraph breaks in dual-title cards and localizes H/A/S domain headings across all 9 languages. Settings now shows English-only release notes when English is selected.

## 0.3.7 — 2026.12.20 · 明辨 Plus

- 首页「开始复盘」与「更多」上下对齐、等宽，展开选项时按钮保持原位，窄侧栏中的时间和模型面板也能完整显示。 离线 HTML 报告在小屏幕上会折行显示长标题和标签，跳转到章节后导航不再遮住标题。
- On the home screen, Start review and More now stack at the same width. Expanding More keeps the start button in place, and date and model panels fit narrow sidebars. Offline HTML reports wrap long headings and tabs on small screens. Navigation no longer covers section headings after a jump.

## 0.3.6 — 2026.12.16 · 明辨 Plus

加班时看到 RonnyHe提到总结今年的AI使用，我瞬间慌了，需要加快我发布的速度。不能再继续打磨了。

> While working overtime, I saw RonnyHe mention summarizing this year's AI use. I panicked for a moment — I need to speed up my release. I cannot keep polishing it any longer.

- Review cards now carry two titles: `eventTitle` keeps the original event sentence, while `title` is a “[degree/quality] + [role/type]” judgment that may describe character, psychology, or a stable type, within the bounds of evidence. `body` is assembled by code as eventTitle, a blank line, then the analysis; both title and body are checked, a bad title pair gets one card-level repair, and the event title is never substituted for the judgment. Existing reviews are unchanged and still readable.
- Completed progress steps now show a green check, the active step shows a writing-pen cue. The setup area matches the range/model selectors; expanded More fills the right column when there is room and stretches to the same height. The cross-card previous/next pager is gone.
- A single verified quotation is now enough for an event-level card; frequency or trend claims still prefer multiple sources. Prompts ask to cover every direction with even one solid clue.
- DSH no longer repeats the host on AI-performance cards and reads a reply's model from its own message source, so the actual model (for example `codex/gpt-6-luna`) is shown instead of “model unconfirmed”. AGY gets the same identity display; Magpie keeps its multi-source summary.
- Method cards give How to try the visual priority, add a concrete example for judging the result, and drop time estimates. The library stays at 28 methods.
- Long-image sharing, Markdown, JSON, and detailed HTML use the same title pair and the same opening paragraph. A real review generated at 00:28 passed: all 10 cards had a separate eventTitle, 10/10 bodies began with it verbatim, and all titles were type judgments. Existing reviews were left alone.
- All four releases share the identity Melete 2026.12.16 · 明辨 Plus (plus/benefit: 益（Plus）); this repository is version 0.3.6. The publishing rule now requires complete Chinese and English CHANGELOG and Release Notes for every GitHub update, checked against GitHub before and after publication.

## 0.3.5 — 2026.12.16

- Progress now uses a green check for completed sources and a writing-pen cue for the active one. The setup area matches the selectors, expanded More fills the space beside it when one-column width allows, and the cross-card pager is gone.
- Method cards give How to try the visual priority, include an example for judging the result, and no longer show time estimates.

- Observation cards now show an evidence-based judgment above the original event and its analysis. Both titles are retained in saved reviews and exports.
- The share panel now exports one long PNG, keeps evidence in the detailed HTML, and drops the contradictory privacy promise. Review cards show a short “View basis” link; Settings exposes share defaults. Your New World can follow a chosen review, save methods, and show model-suggested GitHub/community methods from that review.

## 0.3.4 — 2026.12.15

- Fix the "view original context" button on a card evidence so it opens the matching passage, and restore the missing citation-link and page-turner styling in the public plugin builds.

## 0.3.3 — 2026.12.15

- Review cards now open with a clear judgment instead of repeating the event; the concrete event becomes the first sentence of the body. A card expands in place to show why it happens, the evidence, and the full detail; the side drawer, footer citations/marks, and the crescent side accent are gone.
- The home page drops the Voices heading so the quotes start higher and fill the space; the Tools & environment appendix now sits just above the coverage details.
- Judgment labels and direction criteria now read in plain language ("What supports the judgment" / "Another explanation"); prompts ask for a neutral stance but an explicit conclusion when the evidence warrants it, and name AI the way the output language normally does.
- The waiting page now refreshes every 0.4 seconds, distinguishes scanning from reading, shows the active source-agent phase and per-source status, and labels organizing, synthesis, polishing, and saving.
- The homepage voices board now shows AI and friend cards in a near-even mix. The extra subtitle and add-card form are gone, and the cards fill the available height on wide screens.
- Time and model capsules now line up at the same width, all eight civilization compasses are more ornate, and dragging the top title area moves the DSH window again.
- Show live reading progress while local records are read. The count comes from local code and adds no model calls.
- Merge signed-in plugin providers from Magpie’s `plugin-providers.json` into the summary provider list alongside `providers.json`.

## 0.3.2 — 2026.12.12

- After interrupting a debrief, the panel reliably follows the next review you start.
- You can now interrupt a running debrief without saving a partial review and start again right away. When a debrief fails, safe diagnostic details (failing stage, HTTP status, or error code) appear under the friendly error message.
- On the home page, figures turn and flee as you follow them, then ease back when the pointer moves away.
- Thanks to @Clever530 for the original debrief cancellation and diagnostics implementation and tests.

## 0.3.1 — 2026.12.10

- Review references are checked against their source text before saving. The in-app changelog uses English if the selected translation is unavailable.
- Ensure the local exports directory exists before revealing or opening it, falling back to the exports directory if a target file was moved or removed.
- Add complete Korean (`한국어`) support across the interface, sidebar entry (`복기`), review prompts, 16-method catalog, offline interactive HTML export, and all 62 Voices entries.
- Add 9-language built-in changelogs (`CHANGELOG.md` + `changelog/<lang>.md`) that automatically match your active plugin language and fall back to English.
- Smooth the Sun/Moon sky orbit into a continuous arc with horizon fade-in/out, eliminating noon/midnight jumps and 6:00/18:00 hard cuts.
- Speed up review generation with memory-only short evidence references (`[E01]` + short anchor verification, backward compatible), shared prefix ordering across the three public domains for provider Prefix Cache (keeping Self-observation strictly user-only), and local incremental session digest caching (cleared on Delete All).

## 0.3.0 — 2026.12.09 Kairos Pro

- Review one selected source or combine DSH and Codex with isolated source reading and source-linked citations.
- Streamline the home screen with an interactive Time Capsule, Model Capsule for switching the summary provider, and the eight-civilization "Entering Time-Space" transition.
- Unify sharing and export into a single panel with "Export detailed interactive HTML", default-on Self-observation checkbox, and cross-platform folder reveal on Windows, macOS, and Linux.
- Quiet the background and align the default 75/25 Random civilization theme, three-layer About display, and built-in Changelog reader.
