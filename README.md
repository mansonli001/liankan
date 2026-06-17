# 拾光连连看游戏

一款基于 Next.js 14 + TypeScript + Tailwind CSS 构建的拾光连连看词语联想游戏，采用 **8-bit 像素复古风（Retro-Brutalism）** 视觉。

**集齐年代词条，打捞岁月星光**

## 游戏玩法

1. **目标**：16个词分成4组，每组有一个隐藏关联
2. **操作**：点击选中词块，选满4个后点「连接」
3. **规则**：
   - 猜错不扣机会，但差3个以上才扣
   - 共4次机会，全部用完游戏结束
   - 完成所有4组即可通关，通关时洒落彩带庆祝

## 关卡轮换机制

- 40 关作为内容池，「继续挑战 / 下一关」会在**已解锁**关卡中**随机**抽取，优先未通关、再优先非最近玩过（不与近几关重复）。
- 章节按累计星星解锁，关卡进度按「已通关数量」统计。
- 关卡网格仍可视化每关星级并支持直达指定关卡。

## 难度等级

- 🟢 **简单**：绿色
- 🟡 **中等**：黄色  
- 🟠 **较难**：橙色
- 🔴 **地狱**：红色

## 技术栈

- **框架**：Next.js 14 (App Router)
- **语言**：TypeScript
- **样式**：Tailwind CSS 3（8-bit 像素调色板 + 黑边硬阴影工具类）
- **字体**：ZCOOL KuaiLe（像素标题/词块）+ Space Mono（等宽标签），经 `next/font/google`
- **动画**：framer-motion + 原生 WebGL（通关彩带）
- **状态管理**：React Hooks + localStorage 持久化

## 项目结构

```
src/
├── app/                    # Next.js 应用目录
│   ├── layout.tsx         # 根布局
│   ├── page.tsx           # 首页（章节地图）
│   └── play/[level]/      # 游戏页面
├── components/            # UI 组件
│   ├── PlayLevel.tsx      # 单关游戏容器（被 key 重挂载，根治切关 bug）
│   ├── GameBoard.tsx      # 游戏棋盘
│   ├── WordTile.tsx       # 词块组件
│   ├── MistakeBar.tsx     # 机会条（像素爱心）
│   ├── ResultScreen.tsx   # 结果弹窗（含通关彩带）
│   ├── Confetti.tsx       # 通关庆祝彩带（WebGL）
│   ├── DailyProgress.tsx  # 每日进度（像素阶梯）
│   ├── GroupReveal.tsx    # 组解开动画
│   └── HowToPlayModal.tsx # 教程弹窗
├── hooks/                 # 自定义 Hooks
│   ├── useGameState.ts    # 游戏状态管理
│   ├── useLevel.ts        # 关卡数据加载（AbortController 防竞态）
│   └── useProgress.ts     # 全局进度 + 关卡轮换
└── lib/                   # 工具库
    ├── types.ts           # 类型定义
    ├── gameLogic.ts       # 游戏逻辑
    ├── rng.ts             # 种子随机（mulberry32 + seededShuffle）
    ├── rotation.ts        # 关卡轮换纯逻辑
    └── copy.ts            # 文案配置
```

## 开发指南

### 安装依赖

```bash
npm install
```

### 开发模式

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 启动生产服务器

```bash
npm run start
```

## 游戏特色

- ✅ 40个精心设计的关卡 + 会话级随机轮换（不重复）
- ✅ 4个难度等级（简单/中等/较难/地狱）
- ✅ 8-bit 像素复古视觉 + 通关彩带庆祝
- ✅ 星星评分系统（0-3星）+ 真实用时统计
- ✅ 每日进度追踪
- ✅ 本地存储进度保存
- ✅ 流畅的动画效果与按下物理反馈
- ✅ 响应式设计，移动端优先

## 数据结构

### 关卡数据 (Level)

```typescript
interface Level {
  level: number           // 关卡号
  chapter: number         // 章节号
  chapterName: string     // 章节名称
  theme: string          // 关卡主题
  words: string[]        // 16个词
  groups: PuzzleGroup[]  // 4个答案组
}
```

### 进度数据 (GlobalProgress)

```typescript
interface GlobalProgress {
  currentLevel: number    // 当前进度关卡
  levelResults: Record<number, {
    status: 'won' | 'lost'
    mistakes: number
    stars: number         // 0-3星
    completedAt: string   // 完成时间
  }>
  totalStars: number      // 总星星数
  daily: {               // 每日进度
    date: string         // YYYYMMDD
    count: number        // 今日已玩关数
    maxDaily: number     // 每日上限
  }
  playOrder: number[]     // 会话级随机顺序快照
  orderCursor: number     // 顺序游标
  recentLevels: number[]  // 最近玩过（去重限长，用于不重复）
}
```

## 许可证

MIT License
