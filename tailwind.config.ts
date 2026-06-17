import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // ===== 8-Bit Nostalgia (zip1) 调色板 =====
        surface: "#fff8f7",
        "surface-dim": "#ecd5d2",
        "surface-bright": "#fff8f7",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#fff0ef",
        "surface-container": "#ffe9e7",
        "surface-container-high": "#fae3e0",
        "surface-container-highest": "#f4dddb",
        "surface-variant": "#f4dddb",
        "on-surface": "#251917",
        "on-surface-variant": "#58413f",
        "inverse-surface": "#3b2d2c",
        "inverse-on-surface": "#ffedeb",
        outline: "#8b716e",
        "outline-variant": "#dfbfbc",
        "surface-tint": "#aa3431",
        // 主色：暗红
        primary: "#6a0109",
        "on-primary": "#ffffff",
        "primary-container": "#8b1d1d",
        "on-primary-container": "#ff9c94",
        "primary-fixed": "#ffdad6",
        "primary-fixed-dim": "#ffb3ad",
        "on-primary-fixed": "#410003",
        "on-primary-fixed-variant": "#891c1c",
        "inverse-primary": "#ffb3ad",
        // 次色
        secondary: "#5e5f54",
        "on-secondary": "#ffffff",
        "secondary-container": "#e0e1d2",
        "on-secondary-container": "#626458",
        "secondary-fixed": "#e3e3d5",
        "secondary-fixed-dim": "#c7c7b9",
        "on-secondary-fixed": "#1b1c14",
        "on-secondary-fixed-variant": "#46483d",
        // 第三色
        tertiary: "#00364b",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#004e6a",
        "on-tertiary-container": "#86bedf",
        "tertiary-fixed": "#c3e8ff",
        "tertiary-fixed-dim": "#95ceef",
        "on-tertiary-fixed": "#001e2c",
        "on-tertiary-fixed-variant": "#004c68",
        // 错误
        error: "#ba1a1a",
        "on-error": "#ffffff",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",
        // 背景
        background: "#fff8f7",
        "on-background": "#251917",
        // 难度色（绿/黄/橙/红）—— 与 COLOR_HEX 同步，明度交替保证四档可辨
        "difficulty-easy": "#15803d",
        "difficulty-medium": "#eab308",
        "difficulty-hard": "#ea580c",
        "difficulty-hell": "#b91c1c",
        // 像素彩带配色
        "confetti-green": "#4ade80",
        "confetti-yellow": "#ffeb3b",
        "confetti-orange": "#dc6830",
        "confetti-red": "#ba1a1a",
        // 纯黑（描边与硬阴影）
        ink: "#000000",
      },
      borderRadius: {
        none: "0",
        DEFAULT: "0",
        sm: "0",
        md: "0",
        lg: "0",
        xl: "0",
        "2xl": "0",
        "3xl": "0",
        full: "9999px", // 仅留给爱心/圆点
      },
      spacing: {
        "tile-gap": "8px",
        unit: "4px",
        gutter: "16px",
        "container-padding": "16px",
        "section-margin": "32px",
        "block-size": "64px",
      },
      fontFamily: {
        // 像素/标题字体（ZCOOL KuaiLe 代理像素中文）
        pixel: ['var(--font-zcool)', '"ZCOOL KuaiLe"', '"Microsoft YaHei"', "sans-serif"],
        tile: ['var(--font-zcool)', '"ZCOOL KuaiLe"', '"Microsoft YaHei"', "sans-serif"],
        "headline-lg": ['var(--font-zcool)', '"ZCOOL KuaiLe"', "sans-serif"],
        "headline-lg-mobile": ['var(--font-zcool)', '"ZCOOL KuaiLe"', "sans-serif"],
        "headline-md": ['var(--font-zcool)', '"ZCOOL KuaiLe"', "sans-serif"],
        // 等宽标签字体
        mono: ['var(--font-space-mono)', '"Space Mono"', "monospace"],
        "label-mono": ['var(--font-space-mono)', '"Space Mono"', "monospace"],
        "label-bold": ['var(--font-space-mono)', '"Space Mono"', '"PingFang SC"', "monospace"],
        // 正文兜底
        body: ['"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans SC"', "sans-serif"],
        "body-md": ['"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans SC"', "sans-serif"],
        "body-lg": ['"PingFang SC"', '"Microsoft YaHei"', '"Noto Sans SC"', "sans-serif"],
      },
      fontSize: {
        "pixel-xs": ["10px", { lineHeight: "1.2", fontWeight: "700" }],
        "pixel-sm": ["12px", { lineHeight: "1.2", fontWeight: "700" }],
        "pixel-md": ["16px", { lineHeight: "1.2", fontWeight: "700" }],
        "pixel-lg": ["24px", { lineHeight: "1.2", fontWeight: "700" }],
        "pixel-xl": ["32px", { lineHeight: "1.1", fontWeight: "700" }],
        "tile-md": ["16px", { lineHeight: "1.2", fontWeight: "600" }],
        "tile-lg": ["18px", { lineHeight: "1.2", fontWeight: "600" }],
        "headline-lg": ["48px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "800" }],
        "headline-lg-mobile": ["32px", { lineHeight: "1.1", fontWeight: "800" }],
        "headline-md": ["24px", { lineHeight: "1.2", fontWeight: "700" }],
        "body-lg": ["18px", { lineHeight: "1.7", fontWeight: "500" }],
        "body-md": ["16px", { lineHeight: "1.6", fontWeight: "500" }],
        "label-mono": ["14px", { lineHeight: "1.0", fontWeight: "700" }],
      },
      boxShadow: {
        // 像素硬阶梯阴影（无模糊）
        pixel: "4px 4px 0 0 #000",
        "pixel-sm": "2px 2px 0 0 #000",
        "pixel-lg": "6px 6px 0 0 #000",
        "pixel-active": "2px 2px 0 0 #000",
      },
    },
  },
  plugins: [],
};
export default config;
