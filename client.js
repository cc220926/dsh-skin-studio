window.__ModuleLoader__.load({
  id: "dsh-skin-studio",
  factory: (require) => {
    const jsx = require("react/jsx-runtime").jsx;
    const jsxs = require("react/jsx-runtime").jsxs;
    const React = require("react");
    const { useSyncExternalStore, useRef, useState } = React;

    // ── 颜色工具 ───────────────────────────────────────────────────────
    function mix(a, amount, b) { return `color-mix(in oklch, ${a} ${amount}%, ${b})`; }

    // ── 皮肤模型：亮暗两套 × 6 基础色（全部不透明，保证内层可读）──
    // base = { accent, background, foreground, surface, inlineCode, sidebar }
    function buildThemeTokens(c) {
      return {
        "--dsw-alias-bg-base": c.background,
        "--dsw-alias-bg-layer-1": c.surface,
        "--dsw-alias-bg-layer-2": mix(c.foreground, 5, c.surface),
        "--dsw-alias-bg-layer-3": mix(c.foreground, 8, c.surface),
        "--dsw-alias-bg-overlay": c.surface,
        "--dsw-alias-border-l1": mix(c.foreground, 12, c.background),
        "--dsw-alias-border-l2": mix(c.foreground, 20, c.background),
        "--dsw-alias-border-l3": mix(c.foreground, 28, c.background),
        "--dsw-alias-border-l4": mix(c.foreground, 36, c.background),
        "--dsw-alias-brand-primary": c.accent,
        "--dsw-alias-button-info-fill": c.accent,
        "--dsw-alias-button-info-hover": mix(c.accent, 86, c.foreground),
        "--dsw-alias-label-primary": c.foreground,
        "--dsw-alias-label-secondary": mix(c.foreground, 62, c.background),
        "--dsw-alias-label-tertiary": mix(c.foreground, 50, c.background),
        "--dsw-alias-label-caption": mix(c.foreground, 42, c.background),
        "--dsw-alias-label-dimmed": mix(c.foreground, 30, c.background),
        "--dsw-alias-markdown-code-block": c.inlineCode,
        "--dsw-alias-markdown-inline-code": c.inlineCode,
        "--dsw-alias-state-business-primary": c.accent,
        "--dsw-alias-state-business-tertiary": mix(c.accent, 12, c.background),
        "--dsw-alias-interactive-bg-hover": mix(c.foreground, 6, c.background),
        "--dsw-alias-interactive-bg-active": mix(c.foreground, 10, c.background),
        "--dsw-specific-sidebar-fill": c.sidebar,
        "--dsw-specific-sidebar-nav-item-active": mix(c.foreground, 10, c.sidebar),
        "--dsw-specific-sidebar-nav-item-hover": mix(c.foreground, 6, c.sidebar),
        "--dsw-specific-sidebar-nav-item-active-accent": mix(c.accent, 12, c.sidebar),
        "--dsw-specific-bubble": mix(c.accent, 10, c.background),
        "--dsw-specific-bubble-highlight": mix(c.accent, 20, c.background),
        "--dsw-specific-input-major": c.surface,
        "--dsw-specific-menu": c.surface,
        "--dsw-static-deepseek-500": c.accent,
        "--dsw-static-deepseek-200": mix(c.accent, 36, c.background)
      };
    }

    // ── 内置皮肤（亮暗两套，手调对比度，全部不透明）──────────────────
    const SKINS = [
      { id: "qq-blue", name: "QQ 蓝", light: { accent: "#12b7f5", background: "#eaf6fd", foreground: "#14283a", surface: "#ffffff", inlineCode: "#eef6fb", sidebar: "#eef6fb" }, dark: { accent: "#12b7f5", background: "#0a101f", foreground: "#e9eef9", surface: "#101a30", inlineCode: "#0d1426", sidebar: "#0d1426" } },
      { id: "starry-night", name: "星空", light: { accent: "#3b6bd6", background: "#e8edf8", foreground: "#1a2540", surface: "#ffffff", inlineCode: "#eceff6", sidebar: "#eef1f9" }, dark: { accent: "#7dc8ff", background: "#0a1122", foreground: "#eef3fc", surface: "#16233a", inlineCode: "#1c2a42", sidebar: "#0d1626" } },
      { id: "graphite", name: "石墨", light: { accent: "#6b7280", background: "#f4f4f5", foreground: "#1c1c20", surface: "#ffffff", inlineCode: "#e9e9ec", sidebar: "#ececef" }, dark: { accent: "#b9bdc8", background: "#0f0f11", foreground: "#ededf0", surface: "#17171a", inlineCode: "#141417", sidebar: "#141417" } },
      { id: "forest", name: "森林", light: { accent: "#16a34a", background: "#eef7f0", foreground: "#14331f", surface: "#ffffff", inlineCode: "#e6f2e8", sidebar: "#e8f4ea" }, dark: { accent: "#34d37b", background: "#0a120d", foreground: "#e7f5eb", surface: "#101a13", inlineCode: "#0c1510", sidebar: "#0c1510" } },
      { id: "sunset", name: "落日", light: { accent: "#9333ea", background: "#f8f2fd", foreground: "#2a1a3a", surface: "#ffffff", inlineCode: "#f0e8f8", sidebar: "#f2ebfa" }, dark: { accent: "#c084fc", background: "#150f1f", foreground: "#f4edfc", surface: "#1d152b", inlineCode: "#181022", sidebar: "#181022" } },
      { id: "qq2007", name: "QQ 2007", light: { accent: "#21a9c1", background: "#eaf3f8", foreground: "#17283a", surface: "#ffffff", inlineCode: "#eef2f5", sidebar: "#f0f6fa" }, dark: { accent: "#5fd3ea", background: "#0c1620", foreground: "#e6eef4", surface: "#16222e", inlineCode: "#1e2c3a", sidebar: "#0f1b26" } },
      { id: "paper", name: "纸感", light: { accent: "#b45309", background: "#faf7f1", foreground: "#2e2a22", surface: "#ffffff", inlineCode: "#f4efe5", sidebar: "#f4efe5" }, dark: { accent: "#d97706", background: "#171310", foreground: "#f0e9e0", surface: "#211c16", inlineCode: "#1c1712", sidebar: "#1c1712" } }
    ];

    // ── 持久化 + store ────────────────────────────────────────────────
    const STORAGE_KEY = "dsh-skin-studio";
    const SCHEMA_VERSION = 5;
    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return null;
        const p = JSON.parse(raw);
        if (p && p.schemaVersion === SCHEMA_VERSION) return p;
        return null;
      } catch (_) { return null; }
    }
    function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ schemaVersion: SCHEMA_VERSION, skin: state.skin, customThemes: state.customThemes, wallpaper: state.wallpaper, opacity: state.opacity, blur: state.blur, palette: state.palette })); } catch (_) {} }
    let state = { skin: "system", customThemes: [], wallpaper: null, opacity: 0.55, blur: 0, palette: {} };
    const listeners = new Set();
    const store = {
      getSnapshot: () => state,
      subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); },
      set: (next) => { state = next; for (const fn of [...listeners]) fn(); }
    };
    (function () { const s = loadState(); if (s) state = { ...state, ...s }; })();

    function skinDefById(id) {
      return SKINS.find(s => s.id === id) || state.customThemes.find(s => s.id === id) || null;
    }
    const PALETTE_FIELDS = ["accent", "foreground", "surface", "inlineCode"];

    // ── 多语言 ─────────────────────────────────────────────────────────
    const SETTINGS_NS = "settings.skin-studio";
    const zh = {
      "skin.title": "皮肤",
      "skin.default": "默认",
      "skin.delete": "删除",
      "skin.editor": "调色（实时预览，跟随亮暗自动切换）",
      "palette.accent": "强调色",
      "palette.foreground": "文字",
      "palette.surface": "表面",
      "palette.inlineCode": "代码",
      "bg.title": "背景图片",
      "bg.choose": "选择图片",
      "bg.remove": "移除图片",
      "bg.opacity": "透明度",
      "bg.blur": "模糊",
      "bg.hint": "图片显示在主内容区与侧边栏的半透明底上，消息、输入框等内层表面保持不透明以保证文字可读。",
      "error.type": "仅支持 PNG / JPG / JPEG / WebP",
      "error.size": "图片不能超过 2MB",
      "error.read": "无法读取图片"
    };
    const en = {
      "skin.title": "Skins",
      "skin.default": "Default",
      "skin.delete": "Delete",
      "skin.editor": "Palette (live preview, follows light/dark)",
      "palette.accent": "Accent",
      "palette.foreground": "Text",
      "palette.surface": "Surface",
      "palette.inlineCode": "Code",
      "bg.title": "Wallpaper",
      "bg.choose": "Choose image",
      "bg.remove": "Remove",
      "bg.opacity": "Opacity",
      "bg.blur": "Blur",
      "bg.hint": "The image shows through the translucent main canvas and sidebar; inner surfaces stay opaque for readability.",
      "error.type": "PNG / JPG / JPEG / WebP only",
      "error.size": "Image must be under 2MB",
      "error.read": "Cannot read image"
    };

    // ── 壁纸：只透「外框 + 侧边栏」，内层保持不透明（正确架构）──────
    const BUILTIN_BASE = { light: "#ffffff", dark: "#151517" };
    function toRgba(color, alpha) {
      const hex = /^#([0-9a-f]{6})$/i.exec(String(color).trim());
      if (hex) {
        const n = parseInt(hex[1], 16);
        return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
      }
      return `color-mix(in srgb, ${color} ${Math.round(alpha * 100)}%, transparent)`;
    }
    function resolveBase(scheme) {
      const def = skinDefById(state.skin);
      if (def && def[scheme] && typeof def[scheme].background === "string") return def[scheme].background;
      return BUILTIN_BASE[scheme];
    }

    // ── 设置页样式 ────────────────────────────────────────────────────
    const BASE_CSS = `
.dsh-skin-studio-group { border-bottom: 1px solid var(--dsw-alias-border-l2); padding: 16px 0; display: flex; flex-direction: column; gap: 12px; }
.dsh-skin-studio-title { color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 22px; }
.dsh-skin-studio-hint { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 18px; }
.dsh-skin-studio-grid { display: flex; flex-wrap: wrap; gap: 10px; }
.dsh-skin-card { box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: 6px; width: 96px; padding: 4px; border-radius: 10px; border: 2px solid transparent; background: transparent; cursor: pointer; font: inherit; }
.dsh-skin-card.selected { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-interactive-bg-hover); }
.dsh-skin-swatch { width: 100%; height: 52px; border-radius: 8px; box-sizing: border-box; padding: 8px; display: flex; flex-direction: column; justify-content: center; gap: 6px; }
.dsh-skin-swatch-line { height: 7px; border-radius: 4px; }
.dsh-skin-label { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 16px; white-space: nowrap; }
.dsh-skin-label.selected { color: var(--dsw-alias-label-primary); }
.dsh-skin-delete { margin-top: 2px; border: none; background: transparent; color: var(--dsw-alias-state-error-primary); cursor: pointer; font: inherit; font-size: 12px; padding: 0; }
.dsh-skin-editor { display: flex; flex-wrap: wrap; gap: 12px; }
.dsh-skin-color-row { display: flex; align-items: center; gap: 8px; }
.dsh-skin-color-row span { color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 20px; }
.dsh-skin-color-row input[type="color"] { width: 36px; height: 28px; padding: 0; border: 1px solid var(--dsw-alias-border-l2); border-radius: 6px; background: transparent; cursor: pointer; }
.dsh-skin-action-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.dsh-skin-btn { height: 32px; padding: 0 14px; border-radius: 8px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-button-elevated-fill, transparent); color: var(--dsw-alias-label-primary); cursor: pointer; font: inherit; font-size: 13px; }
.dsh-skin-btn.danger { color: var(--dsw-alias-state-error-primary); }
.dsh-skin-preview { width: 72px; height: 44px; object-fit: cover; border-radius: 6px; border: 1px solid var(--dsw-alias-border-l2); }
.dsh-skin-slider-row { display: flex; align-items: center; gap: 10px; min-width: 240px; }
.dsh-skin-slider-row span { color: var(--dsw-alias-label-secondary); font-size: 13px; white-space: nowrap; }
.dsh-skin-slider-row span.val { width: 44px; text-align: right; font-size: 12px; }
.dsh-skin-slider-row input[type="range"] { flex: 1; accent-color: var(--dsw-alias-brand-primary); }
`;

    // ── 皮肤 + 调色组件 ────────────────────────────────────────────────
    function SkinRow({ t, setSkin, setColor, deleteCustom }) {
      const s = useSyncExternalStore(store.subscribe, store.getSnapshot);
      const activeDef = skinDefById(s.skin);
      const all = [...SKINS, ...s.customThemes];
      const effLight = activeDef ? { ...activeDef.light, ...s.palette } : null;
      const effDark = activeDef ? { ...activeDef.dark, ...s.palette } : null;
      const editable = activeDef && activeDef.light && activeDef.dark;
      return jsxs("div", { className: "dsh-skin-studio-group", children: [
        jsx("div", { className: "dsh-skin-studio-title", children: t("skin.title") }),
        jsxs("div", { className: "dsh-skin-studio-grid", children: [
          jsxs("button", { key: "system", type: "button", className: "dsh-skin-card" + (s.skin === "system" ? " selected" : ""), onClick: () => setSkin("system"), children: [
            jsx("div", { className: "dsh-skin-swatch", style: { background: "linear-gradient(90deg,#f4f4f5 50%,#1c1c20 50%)" } }),
            jsx("span", { className: "dsh-skin-label" + (s.skin === "system" ? " selected" : ""), children: t("skin.default") })
          ] }),
          all.map(def => {
            const selected = s.skin === def.id;
            return jsxs("button", { key: def.id, type: "button", className: "dsh-skin-card" + (selected ? " selected" : ""), onClick: () => setSkin(def.id), children: [
              jsx("div", { className: "dsh-skin-swatch", style: { background: def.dark.background }, children: [
                jsx("div", { className: "dsh-skin-swatch-line", style: { width: "70%", background: def.dark.foreground, opacity: 0.85 } }),
                jsx("div", { className: "dsh-skin-swatch-line", style: { width: "45%", background: def.dark.accent } }),
                jsx("div", { className: "dsh-skin-swatch-line", style: { width: "55%", background: def.dark.surface, opacity: 0.7 } })
              ] }),
              jsx("span", { className: "dsh-skin-label" + (selected ? " selected" : ""), children: def.name }),
              def.id.startsWith("custom-") ? jsx("span", { className: "dsh-skin-delete", role: "button", onClick: (ev) => { ev.stopPropagation(); deleteCustom(def.id); }, children: t("skin.delete") }) : null
            ] });
          })
        ] }),
        editable ? jsxs("div", { children: [
          jsx("div", { className: "dsh-skin-title", children: t("skin.editor") }),
          jsxs("div", { className: "dsh-skin-editor", children: PALETTE_FIELDS.map(f => jsxs("label", { key: f, className: "dsh-skin-color-row", children: [
            jsx("span", { children: t("palette." + f) }),
            jsx("input", { type: "color", value: effDark[f], onChange: (e) => setColor(f, e.target.value) })
          ] }) ) })
        ] }) : null
      ] });
    }

    // ── 背景图片组件 ──────────────────────────────────────────────────
    // 多档压缩：优先保质量，超 2MB（localStorage 配额）再逐级降档
    function compressWallpaper(img, isPng) {
      const render = (maxSide, quality, format) => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        const x = c.getContext("2d");
        x.drawImage(img, 0, 0, c.width, c.height);
        return c.toDataURL(format, quality);
      };
      const tries = isPng
        ? [() => render(1600, undefined, "image/png"), () => render(1600, 0.8, "image/jpeg"), () => render(1000, 0.7, "image/jpeg"), () => render(800, 0.6, "image/jpeg")]
        : [() => render(1600, 0.75, "image/jpeg"), () => render(1000, 0.6, "image/jpeg"), () => render(800, 0.5, "image/jpeg")];
      for (const fn of tries) {
        try { const url = fn(); if (url.length <= 2000000) return url; } catch (_) {}
      }
      return tries[tries.length - 1]();
    }
    function WallpaperRow({ t, setWallpaper, setOpacity, setBlur }) {
      const s = useSyncExternalStore(store.subscribe, store.getSnapshot);
      const inputRef = useRef(null);
      const [fileError, setFileError] = useState("");
      const onFile = (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = "";
        if (!file) return;
        if (!/\.(png|jpe?g|webp)$/i.test(file.name)) { setFileError(t("error.type")); return; }
        if (file.size > 2 * 1024 * 1024) { setFileError(t("error.size")); return; }
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = String(reader.result);
          const img = new Image();
          img.onload = () => {
            const scaled = compressWallpaper(img, dataUrl.startsWith("data:image/png"));
            setWallpaper(scaled);
            setFileError("");
          };
          img.onerror = () => setFileError(t("error.read"));
          img.src = dataUrl;
        };
        reader.onerror = () => setFileError(t("error.read"));
        reader.readAsDataURL(file);
      };
      return jsxs("div", { className: "dsh-skin-studio-group", children: [
        jsx("div", { className: "dsh-skin-studio-title", children: t("bg.title") }),
        jsxs("div", { className: "dsh-skin-action-row", children: [
          s.wallpaper ? jsx("img", { src: s.wallpaper, alt: "", className: "dsh-skin-preview" }) : null,
          jsx("button", { type: "button", className: "dsh-skin-btn", onClick: () => inputRef.current?.click(), children: t("bg.choose") }),
          s.wallpaper ? jsx("button", { type: "button", className: "dsh-skin-btn danger", onClick: () => setWallpaper(null), children: t("bg.remove") }) : null,
          jsx("input", { ref: inputRef, type: "file", accept: ".png,.jpg,.jpeg,.webp", style: { display: "none" }, onChange: onFile })
        ] }),
        jsxs("div", { className: "dsh-skin-slider-row", children: [
          jsx("span", { children: t("bg.opacity") }),
          jsx("input", { type: "range", min: 0, max: 100, step: 1, value: Math.round(s.opacity * 100), onChange: (e) => setOpacity(Number(e.target.value)) }),
          jsx("span", { className: "val", children: Math.round(s.opacity * 100) + "%" })
        ] }),
        jsxs("div", { className: "dsh-skin-slider-row", children: [
          jsx("span", { children: t("bg.blur") }),
          jsx("input", { type: "range", min: 0, max: 60, step: 1, value: s.blur, onChange: (e) => setBlur(Number(e.target.value)) }),
          jsx("span", { className: "val", children: s.blur + "px" })
        ] }),
        jsx("div", { className: "dsh-skin-hint", children: t("bg.hint") }),
        fileError ? jsx("div", { style: { color: "var(--dsw-alias-state-error-primary)", fontSize: 12 }, children: fileError }) : null
      ] });
    }

    // ── apply ──────────────────────────────────────────────────────────
    const inject = ["slots", "theme", "locale"];

    function apply(ctx) {
      if (typeof document === "undefined") return;

      // 皮肤用 overrideTokens（{light, dark} 跟随系统，无 adopt 竞态）
      let skinDispose = null;
      const applySkin = () => {
        skinDispose?.(); skinDispose = null;
        const def = skinDefById(state.skin);
        if (!def || state.skin === "system") return;
        const light = { ...def.light, ...state.palette };
        const dark = { ...def.dark, ...state.palette };
        const lt = buildThemeTokens(light);
        const dt = buildThemeTokens(dark);
        const pairs = {};
        for (const k of Object.keys(lt)) {
          // 有壁纸时，外框/侧边栏交给壁纸层（半透明），皮肤层不再抢
          if (state.wallpaper && (k === "--dsw-alias-bg-base" || k === "--dsw-specific-sidebar-fill")) continue;
          pairs[k] = { light: lt[k], dark: dt[k] };
        }
        skinDispose = ctx.theme.overrideTokens("dsh-skin-studio:skin", pairs);
      };
      applySkin();

      // 壁纸层：固定背景 + 只透外框/侧边栏
      let wallpaperEl = null;
      let wallpaperDispose = null;
      const applyWallpaper = () => {
        if (!state.wallpaper) {
          wallpaperEl?.remove(); wallpaperEl = null;
          wallpaperDispose?.(); wallpaperDispose = null;
          applySkin(); // 恢复皮肤自己的外框/侧边栏
          return;
        }
        if (!wallpaperEl || !document.body.contains(wallpaperEl)) {
          wallpaperEl = document.createElement("div");
          wallpaperEl.setAttribute("aria-hidden", "true");
          wallpaperEl.style.cssText = "position:fixed;inset:0;z-index:-1;pointer-events:none;background-size:cover;background-position:center;background-repeat:no-repeat;";
          document.body.prepend(wallpaperEl);
        }
        wallpaperEl.style.backgroundImage = `url("${state.wallpaper}")`;
        wallpaperEl.style.filter = state.blur > 0 ? `blur(${state.blur}px)` : "none";

        const alpha = Math.min(1, Math.max(0, state.opacity));
        const sidebarAlpha = Math.min(1, alpha + 0.1);
        wallpaperDispose?.();
        wallpaperDispose = ctx.theme.overrideTokens("dsh-skin-studio:wallpaper", {
          "--dsw-alias-bg-base": { light: toRgba(resolveBase("light"), alpha), dark: toRgba(resolveBase("dark"), alpha) },
          "--dsw-specific-sidebar-fill": { light: toRgba(resolveBase("light"), sidebarAlpha), dark: toRgba(resolveBase("dark"), sidebarAlpha) }
        });
      };
      applyWallpaper();

      // 动作集
      const setSkin = (id) => {
        const target = skinDefById(id);
        if (id !== "system" && !target) return;
        store.set({ ...state, skin: id, palette: {} });
        saveState();
        applySkin();
        if (state.wallpaper) applyWallpaper();
      };
      const deleteCustom = (id) => {
        const customThemes = state.customThemes.filter(c => c.id !== id);
        const skin = state.skin === id ? "system" : state.skin;
        store.set({ ...state, customThemes, skin, palette: {} });
        saveState();
        applySkin();
        if (state.wallpaper) applyWallpaper();
      };
      const setColor = (key, value) => {
        const def = skinDefById(state.skin);
        if (!def) return;
        const palette = { ...state.palette, [key]: value };
        store.set({ ...state, palette });
        saveState();
        applySkin();
      };
      const setWallpaper = (url) => {
        store.set({ ...state, wallpaper: url });
        saveState();
        applySkin();
        applyWallpaper();
      };
      const setOpacity = (pct) => {
        const opacity = Math.min(1, Math.max(0, pct / 100));
        store.set({ ...state, opacity }); saveState(); applyWallpaper();
      };
      const setBlur = (px) => {
        const blur = Math.min(60, Math.max(0, px));
        store.set({ ...state, blur }); saveState(); applyWallpaper();
      };

      // 设置页：settings.general.item（一进设置就可见）
      const styleTag = document.createElement("style");
      styleTag.dataset.plugin = "dsh-skin-studio";
      styleTag.dataset.pluginCss = "dsh-skin-studio/base.css";
      styleTag.textContent = BASE_CSS;
      document.head.appendChild(styleTag);

      ctx.effect(() => ctx.locale.register(SETTINGS_NS, { zh, en }), "dsh-skin-studio: locale dictionaries");

      ctx.slots.inject("settings.general.item", () => ctx.slots.register({
        name: "settings.general.item", id: "skin-studio", order: 20,
        locale: SETTINGS_NS,
        inject: () => ({ setSkin, setColor, deleteCustom })
      }, SkinRow));
      ctx.slots.inject("settings.general.item", () => ctx.slots.register({
        name: "settings.general.item", id: "skin-studio-wallpaper", order: 30,
        locale: SETTINGS_NS,
        inject: () => ({ setWallpaper, setOpacity, setBlur })
      }, WallpaperRow));

      ctx.effect(() => () => {
        skinDispose?.();
        wallpaperDispose?.();
        wallpaperEl?.remove();
        styleTag.remove();
      }, "dsh-skin-studio: cleanup");
    }

    return { apply, inject };
  }
});
