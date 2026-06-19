# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- 🖼️ **截图分享（保存成绩卡到本地）**：通关结算页「分享成绩」升级为生成一张 8-bit 风格成绩卡图片并保存到本地。纯 Canvas 手绘（零依赖），包含主题/章节关卡/星星/用时/品牌标识，支持桌面 Chrome `download`、iOS Safari `share(files)`、`window.open` 长按保存、文本复制四级回退。
- 📦 新增 `src/lib/shareCard.ts`：纯 Canvas 成绩卡绘制 + 导出/保存工具（`drawScoreCard` + `saveScoreCard`，含 iOS 回退链）。
- 🎉 **内容扩展至 80 关 / 7 章节**：全量替换关卡数据为用户精修版 80 关——童年物件🌱 / 网络文化📱 / 文化考古🏛️ / 地理人文🗺️ / 文化记忆📺 / 当代生活💼 / 硬核挑战🔥（解锁星数 0/15/30/45/60/75/90）。

### Changed

- 🗂️ 章节图标统一为纯 emoji 渲染：`page.tsx` 移除 `<img>` 分支、`types.ts` 移除 `Chapter.icon` 字段。
- 🔢 `useProgress` 兜底默认值 `DEFAULT_TOTAL` 从 40 改为 80，与 `levels-index.json.totalLevels` 对齐。
- 📤 通关结算页分享按钮文案改为「保存成绩卡」，含 loading 状态。

### Added (本次升级)

- 🎨 **8-bit 像素复古视觉系统（Retro-Brutalism）**：米色底 + 暗红主色 + 纯黑硬阶梯阴影（`4px 4px 0`）+ 直角无圆角 + 按下下沉 2px 物理反馈 + 扫描线质感，统一首页/棋盘/结算/弹窗。
- 🔤 **像素字体体系**：标题/词块用 ZCOOL KuaiLe（`--font-zcool`），标签/数字用 Space Mono（`--font-space-mono`），经 `next/font/google` 引入。
- 🎉 **通关庆祝彩带**：新增 `Confetti.tsx`，移植 WebGL shader 的透明全屏覆盖层，仅在通关结算时挂载、离场即销毁，无 WebGL 自动静默降级。
- 🔀 **数据轮换（会话级随机池）**：「继续挑战 / 下一关」改为在「已解锁」关卡池内随机抽取，优先未通关、再优先非最近玩过（`recentLevels` 去重），进度按「已通关数量」统计。
- 🧩 新增 `rng.ts`（mulberry32 种子 RNG + seededShuffle）与 `rotation.ts`（顺序池/不重复纯逻辑）。
- ⏱️ 结算页展示真实用时（替换原随机假用时）。

### Changed (本次升级)

- 🏗️ `/play/[level]/page.tsx` 改为极薄包装层，渲染 `<PlayLevel key={levelNum} />`，下沉全部游戏逻辑到新组件 `PlayLevel.tsx`。
- 🎨 全部组件（GameBoard / WordTile / MistakeBar / DailyProgress / GroupReveal / HowToPlayModal / ResultScreen / 首页）替换为像素风，移除原 macaron 紫粉渐变与 glossy/glass 类。
- 🔢 关卡总数统一读 `levels-index.json.totalLevels`，去除 `40` 硬编码。
- 🗂️ `GlobalProgress` 扩展 `playOrder / orderCursor / recentLevels`（旧存档惰性迁移，向后兼容）。

### Fixed (本次升级)

- 🐛 **修复「继续挑战」点击无反应**：通关后 `getNextLevel` 可能抽到当前关，`router.push` 到相同 URL 时页面 `key` 不变、组件不重挂载，结算页一直停留。`getNextLevel` 新增 `exclude` 参数强制排除当前关；`PlayLevel.handleContinue` 传入当前关号，并对「已无其它可玩关卡」做原地重开兜底。
- 🎨 **修复元素颜色与文字撞色看不清**：重设四档配色（深绿 `#15803d` / 金黄 `#eab308` / 橙 `#ea580c` / 红 `#b91c1c`，明度交替保证一眼可辨），并新增 `COLOR_TEXT` 前景色映射——金黄档配深字 `#1a1a1a`、其余配白字，根治金底白字 / 撞色问题；同步覆盖 GameBoard 已解组横幅、GroupReveal 组标签、ResultScreen 星块、HowToPlayModal 序号与难度块、「差一个」提示。`tailwind.config` 难度色与 `COLOR_HEX` 对齐。
- 🔤 **优化正文可读性**：`body` 默认字体由装饰性手写体改为系统无衬线体（PingFang SC / 微软雅黑 / Noto Sans SC），开启抗锯齿与 `optimizeLegibility`，正文字重提至 450/500、加大行高（body-lg 1.7 / body-md 1.6）；标题与词块仍显式走像素字体。
- 🐛 **根治「继续挑战 / 下一关」无法进入下一关的顽固 bug**：同动态段路由切关时组件不重挂载，导致 `status:'won'` 残留与 `completeLevel` 提前触发污染进度。改用 `key={levelNum}` 强制全新挂载，状态机彻底隔离。
- 🐛 **修复随机池可能落到锁定关卡**：getNextLevel 仅在已解锁池内抽取，避免「继续挑战」跳到锁定关被踢回首页。
- 🐛 `useLevel` 增加 `AbortController`，取消过期 fetch，防止快速切关竞态。
- 🧹 移除全部调试 `console.log`。

### Added

- ✅ 无限关卡闯关模式（4个章节，共40关）
- ✅ 星星评分系统（0-3星）
- ✅ 每日进度追踪
- ✅ 本地存储进度保存
- ✅ 首次游戏说明弹窗（HowToPlayModal）
- ✅ 词块选中态（紫色背景、白色文字、放大效果）
- ✅ 顶部难度颜色提示条（绿/黄/橙/红）
- ✅ 选中数量实时提示
- ✅ 机会条样式改进（爱心图标）
- ✅ 错误时词块抖动动画
- ✅ 差一个提示功能
- ✅ 组解开庆祝动画（GroupReveal）
- ✅ 结果弹窗（ResultScreen）
- ✅ 分享功能（Web Share API / 剪贴板）

### Fixed

- ✅ 下一关跳转问题 - 修复游戏状态未重置导致新关卡无法初始化
- ✅ 难度标签颜色不一致 - 统一绿色难度标签颜色为 `#3d9e6a`
- ✅ 按钮样式问题 - 修复禁用状态文字与背景对比度不足
- ✅ 按钮类型问题 - 添加 `type="button"` 防止表单提交
- ✅ 每日关卡限制 - 修改为 999，实际上取消每日限制
- ✅ 构建缓存问题 - 清理缓存后重新构建

### Changed

- ✅ 从每日一题模式改造为无限关卡闯关模式
- ✅ 路由结构调整：`/puzzle/[date]/` → `/play/[level]/`
- ✅ 数据文件结构调整：`public/puzzles/` → `public/levels/`
- ✅ 类型定义重构：添加关卡、章节、全局进度等类型
- ✅ 字体配置优化：使用本地字体，移除在线字体链接

### Technical Improvements

- ✅ 使用 Next.js 14 App Router
- ✅ 实现自定义 Hooks：useGameState、useLevel、useProgress
- ✅ 添加 Neon Macaron Juice 设计系统颜色配置
- ✅ 使用 framer-motion 实现流畅动画
- ✅ 响应式设计，移动端优先（390px 基准）
- ✅ 完整的 TypeScript 类型支持

### Known Issues

- ✅ 截图分享已实现（纯 Canvas 成绩卡保存到本地）
- ⚠️ 像素中文字体依赖 Google Fonts（ZCOOL KuaiLe），离线环境回退到本地黑体字族

## [0.1.0] - 2026-06-17

### Added

- 项目初始化
- 基础游戏功能实现
- 初始关卡数据（40关）
- 基础 UI 组件
