const fs = require('fs');

const newCSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  --font-family: 'Inter', sans-serif;
}

/* ==================================================
   THEMES
   ================================================== */
[data-theme="dark"] {
  --bg-color: #08090f;
  --text-main: #f0f0f5;
  --text-muted: #a0a2b8;
  --accent-color: #8b5cf6;
  --accent-glow: rgba(139, 92, 246, 0.5);
  --warning-color: #f59e0b;
  --done-color: #10b981;
  --danger-color: #ef4444;

  /* Restored column glass */
  --glass-surface: rgba(20, 22, 35, 0.72);
  --glass-border: rgba(255, 255, 255, 0.10);
  --glass-shadow: rgba(0, 0, 0, 0.25);
  
  /* Task Card Surface */
  --card-bg: rgba(30, 31, 45, 0.92);
  --card-shadow: rgba(0, 0, 0, 0.20);
  
  --input-bg: rgba(0, 0, 0, 0.3);
  --hover-overlay: rgba(255, 255, 255, 0.05);
}

[data-theme="light"] {
  --bg-color: #eef1f8;
  --text-main: #0f172a;
  --text-muted: #475569;
  --accent-color: #6d28d9;
  --accent-glow: rgba(109, 40, 217, 0.3);
  --warning-color: #b45309;
  --done-color: #047857;
  --danger-color: #b91c1c;

  --glass-surface: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(0, 0, 0, 0.10);
  --glass-shadow: rgba(15, 23, 42, 0.15);
  
  --card-bg: rgba(255, 255, 255, 0.82);
  --card-shadow: rgba(15, 23, 42, 0.10);
  
  --input-bg: rgba(255, 255, 255, 0.5);
  --hover-overlay: rgba(0, 0, 0, 0.03);
}

body, .app-container, .column, .task-card, .filter-bar, .app-header, button, input {
  transition: background-color 0.25s ease-out, color 0.25s ease-out, border-color 0.25s ease-out, box-shadow 0.25s ease-out;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  margin: 0;
  font-family: var(--font-family);
  background-color: var(--bg-color);
  color: var(--text-main);
  overflow-x: hidden;
  min-height: 100vh;
  font-size: 15px; /* 14-16px */
}

/* Base structural fixes */
.app-container {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  padding: 24px 0; /* Let margin 0 auto center it */
  background: transparent;
}

.app-content {
  position: relative;
  z-index: 2; /* IMPORTANT Z-INDEX FIX */
  width: min(1400px, calc(100% - 48px)); /* RESTORE NORMAL SCALE */
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.app-header, .filter-bar, .board-container, .task-card {
  position: relative;
}

/* ==================================================
   3D SCENE BACKGROUNDS
   ================================================== */
.digital-environment {
  position: fixed;
  inset: 0;
  z-index: 0; /* IMPORTANT Z-INDEX FIX */
  pointer-events: none; /* MUST NOT BLOCK DRAG */
  overflow: hidden;
}

.scene-layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.5s ease-in-out;
}
.scene-layer.active {
  opacity: 1;
}

/* 1. AURORA FLOW */
[data-theme="dark"] .aurora-layer {
  background: 
    radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.22), transparent 35%),
    radial-gradient(circle at 80% 60%, rgba(6, 182, 212, 0.16), transparent 35%),
    var(--bg-color);
}
[data-theme="light"] .aurora-layer {
  background: 
    radial-gradient(circle at 20% 20%, rgba(124, 58, 237, 0.12), transparent 35%),
    radial-gradient(circle at 80% 60%, rgba(6, 182, 212, 0.08), transparent 35%),
    var(--bg-color);
}

.aurora-flow-element {
  position: absolute;
  border-radius: 50%;
  filter: blur(50px);
  opacity: 0.25;
}
.aurora-1 {
  width: 50vw; height: 50vh;
  background: #7c3aed;
  top: 10%; left: -10%;
  animation: auroraMove1 30s ease-in-out infinite alternate;
}
.aurora-2 {
  width: 60vw; height: 60vh;
  background: #06b6d4;
  bottom: 0%; right: -10%;
  animation: auroraMove2 35s ease-in-out infinite alternate-reverse;
}
.aurora-3 {
  width: 40vw; height: 40vh;
  background: #8b5cf6;
  top: 40%; left: 40%;
  animation: auroraMove3 28s ease-in-out infinite alternate;
}

@keyframes auroraMove1 {
  0% { transform: translate(0, 0); }
  100% { transform: translate(30vw, 20vh); }
}
@keyframes auroraMove2 {
  0% { transform: translate(0, 0); }
  100% { transform: translate(-40vw, -10vh); }
}
@keyframes auroraMove3 {
  0% { transform: translate(0, 0); }
  100% { transform: translate(20vw, -30vh); }
}

/* 2. ORBITAL SPACE */
.orbital-layer {
  perspective: 1200px;
  transform-style: preserve-3d;
  background: var(--bg-color);
}
.orbital-ring {
  position: absolute;
  top: 50%; left: 50%;
  border: 1px solid rgba(139, 92, 246, 0.15);
  border-radius: 50%;
  transform-style: preserve-3d;
  animation: orbitRotate 40s linear infinite;
}
.ring-1 { width: 80vw; height: 80vw; margin: -40vw 0 0 -40vw; transform: rotateX(70deg) translateZ(-200px); }
.ring-2 { width: 60vw; height: 60vw; margin: -30vw 0 0 -30vw; transform: rotateX(60deg) rotateY(20deg) translateZ(-100px); animation-duration: 30s; animation-direction: reverse; }
.orbital-sphere {
  position: absolute;
  border-radius: 50%;
  background: radial-gradient(circle at 30% 30%, var(--accent-color), transparent);
  box-shadow: 0 0 20px var(--accent-glow);
}
.sphere-1 { width: 100px; height: 100px; top: -50px; left: calc(50% - 50px); transform: rotateX(-90deg); }
.sphere-2 { width: 60px; height: 60px; top: calc(50% - 30px); right: -30px; transform: rotateX(-90deg) rotateY(-90deg); }
.sphere-3 { width: 40px; height: 40px; bottom: -20px; left: calc(50% - 20px); transform: rotateX(-90deg); }

@keyframes orbitRotate {
  0% { transform: rotateX(70deg) rotateZ(0deg); }
  100% { transform: rotateX(70deg) rotateZ(360deg); }
}

/* 3. LIQUID GLASS */
.liquid-layer {
  background: linear-gradient(135deg, var(--bg-color), rgba(139, 92, 246, 0.1));
}
.liquid-glass-container {
  position: absolute;
  inset: 0;
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.18), 0 20px 60px rgba(0,0,0,0.1);
  overflow: hidden;
}
.liquid-blob {
  position: absolute;
  border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%;
  background: rgba(139, 92, 246, 0.4);
  animation: liquidMorph 15s ease-in-out infinite alternate;
  filter: blur(20px);
}
.liquid-blob.blob-1 { width: 40vw; height: 40vw; top: 10%; left: 20%; animation-delay: 0s; }
.liquid-blob.blob-2 { width: 50vw; height: 50vw; bottom: -10%; right: 10%; background: rgba(6, 182, 212, 0.3); animation-delay: -5s; }

@keyframes liquidMorph {
  0% { transform: scale(1) rotate(0deg); border-radius: 40% 60% 70% 30% / 40% 50% 60% 50%; }
  100% { transform: scale(1.1) rotate(180deg); border-radius: 70% 30% 50% 50% / 30% 30% 70% 70%; }
}

@media (prefers-reduced-motion: reduce) {
  .digital-environment *, .task-card, .drop-placeholder {
    animation: none !important;
    transition: none !important;
  }
}

/* ==================================================
   HEADER
   ================================================== */
.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 16px;
  border-bottom: 1px solid var(--glass-border);
  flex-wrap: wrap;
  gap: 16px;
}

.branding h1 {
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  margin: 0;
  background: linear-gradient(90deg, #c084fc, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.branding .subtitle {
  font-weight: 400;
  font-size: 0.9rem;
  color: var(--text-muted);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 24px;
}

.data-health {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-main);
  background: var(--glass-surface);
  backdrop-filter: blur(8px);
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid var(--glass-border);
  box-shadow: inset 0 1px 1px var(--hover-overlay), 0 2px 8px var(--glass-shadow);
}

.health-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background-color: var(--accent-color);
  box-shadow: 0 0 8px var(--accent-glow);
}

/* BUTTONS */
.history-controls {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.scene-switcher {
  display: flex;
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  border-radius: 6px;
  overflow: hidden;
  margin-right: 16px;
}
.scene-btn {
  background: transparent;
  border: none;
  border-right: 1px solid var(--glass-border);
  color: var(--text-muted);
  padding: 6px 12px;
  font-family: var(--font-family);
  font-size: 0.85rem;
  cursor: pointer;
}
.scene-btn:last-child {
  border-right: none;
}
.scene-btn.active {
  background: var(--hover-overlay);
  color: var(--text-main);
}

.history-controls button:not(.scene-btn) {
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  color: var(--text-main);
  padding: 6px 12px;
  border-radius: 6px;
  cursor: pointer;
  font-family: var(--font-family);
  font-size: 0.85rem;
  font-weight: 500;
}

.history-controls button:not(.scene-btn):hover:not(:disabled) {
  background: var(--hover-overlay);
}

.history-controls button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.reset-btn {
  color: var(--danger-color) !important;
  border-color: rgba(239, 68, 68, 0.3) !important;
}

/* ==================================================
   FILTER BAR
   ================================================== */
.filter-bar {
  display: flex;
  gap: 24px;
  align-items: center;
  background: var(--glass-surface);
  padding: 12px 20px;
  border-radius: 12px;
  backdrop-filter: blur(16px) saturate(120%);
  -webkit-backdrop-filter: blur(16px) saturate(120%);
  border: 1px solid var(--glass-border);
  flex-wrap: wrap;
  box-shadow: 0 8px 24px var(--glass-shadow);
}

.search-box input {
  background: var(--input-bg);
  border: 1px solid var(--glass-border);
  color: var(--text-main);
  padding: 8px 16px;
  border-radius: 6px;
  font-family: var(--font-family);
  width: 280px;
}

.search-box input:focus {
  outline: none;
  border-color: var(--accent-color);
  box-shadow: 0 0 0 2px var(--accent-glow);
}

.assignee-filter {
  display: flex;
  align-items: center;
  gap: 12px;
}
.filter-label { font-size: 0.85rem; color: var(--text-muted); }
.assignee-badges { display: flex; gap: 6px; flex-wrap: wrap; }
.assignee-badge {
  background: var(--glass-surface);
  border: 1px solid var(--glass-border);
  color: var(--text-muted);
  padding: 4px 12px;
  border-radius: 14px;
  font-size: 0.8rem;
  cursor: pointer;
}
.assignee-badge.active {
  background: var(--accent-color);
  color: #fff;
  border-color: var(--accent-color);
}
.overdue-filter { margin-left: auto; }
.toggle-label {
  display: flex; align-items: center; gap: 8px; font-size: 0.85rem; cursor: pointer; color: var(--text-muted);
}
.toggle-label input { accent-color: var(--accent-color); }

/* ==================================================
   BOARD & COLUMNS
   ================================================== */
.board-container {
  display: flex;
  gap: 20px;
  flex: 1;
  overflow-x: auto;
  padding-bottom: 20px;
  min-height: 500px; /* RESTORE PROPER HEIGHT */
}

.column {
  flex: 1;
  min-width: 300px;
  background: var(--glass-surface);
  backdrop-filter: blur(18px) saturate(130%);
  -webkit-backdrop-filter: blur(18px) saturate(130%);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  box-shadow: 0 20px 50px var(--glass-shadow);
  display: flex;
  flex-direction: column;
}

.column.at-capacity { border-color: var(--warning-color); }

.column-header {
  padding: 16px;
  border-bottom: 1px solid var(--glass-border);
}

.column-header h2 {
  font-size: 1.1rem; /* 16-18px */
  font-weight: 600;
  margin-bottom: 4px;
}
.column-header .stats { font-size: 0.85rem; color: var(--text-muted); }

.wip-limit {
  margin-top: 8px;
  font-size: 0.8rem;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
  display: inline-block;
  background: var(--glass-border);
}
.column.at-capacity .wip-limit {
  background: rgba(245, 158, 11, 0.2);
  color: var(--warning-color);
}

.column-content {
  padding: 16px;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.column-content.drag-over {
  background-color: var(--hover-overlay);
}
.column-content.drag-over .drop-placeholder { display: block; }

/* ==================================================
   DROP PLACEHOLDER
   ================================================== */
@keyframes placeholderPulse {
  0% { opacity: 0.6; box-shadow: 0 0 10px rgba(124, 58, 237, 0.1); }
  50% { opacity: 1; box-shadow: 0 0 25px rgba(124, 58, 237, 0.2); }
  100% { opacity: 0.6; box-shadow: 0 0 10px rgba(124, 58, 237, 0.1); }
}

.drop-placeholder {
  display: none;
  height: 80px;
  border: 2px dashed rgba(124, 58, 237, 0.8);
  border-radius: 8px;
  background: rgba(124, 58, 237, 0.10);
  box-shadow: 0 0 25px rgba(124, 58, 237, 0.20);
  text-align: center;
  line-height: 80px;
  color: #c084fc;
  font-size: 0.85rem;
  font-weight: 600;
  animation: placeholderPulse 2.5s ease-in-out infinite;
}

/* ==================================================
   TASK CARDS
   ================================================== */
.task-card {
  background: var(--card-bg);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  padding: 16px;
  cursor: grab;
  box-shadow: 0 8px 24px var(--card-shadow);
  transform-style: preserve-3d;
  position: relative;
  /* Do not transition transform here so JS mousemove works instantly */
  transition: opacity 0.2s ease-out, box-shadow 0.2s ease-out, border-color 0.2s ease-out;
}

.task-card.dragging {
  opacity: 0.85 !important;
  transform: perspective(900px) scale(1.03) translateZ(20px) !important;
  box-shadow: 0 25px 50px rgba(0, 0, 0, 0.7), 0 0 20px var(--accent-glow) !important;
  cursor: grabbing !important;
  z-index: 100;
  border-color: var(--accent-color);
}

.task-card.done { border-left: 4px solid var(--done-color); }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.task-id {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--text-main);
  background: var(--glass-border);
  padding: 2px 6px;
  border-radius: 4px;
}

.warning-badge {
  color: var(--warning-color);
  font-size: 1.1rem;
  cursor: help;
}

.task-title {
  font-size: 1rem; /* 14-16px */
  font-weight: 600;
  margin-bottom: 6px;
  line-height: 1.3;
}

.task-desc {
  font-size: 0.85rem; /* 12-14px */
  color: var(--text-muted);
  margin-bottom: 16px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
}

.assignee {
  display: flex; align-items: center; gap: 6px; color: var(--text-muted);
}
.assignee-icon {
  display: inline-block; width: 22px; height: 22px;
  background: var(--glass-border); color: var(--text-main);
  border-radius: 50%; text-align: center; line-height: 22px;
  font-size: 0.7rem; font-weight: 600;
}

.meta { display: flex; flex-direction: column; align-items: flex-end; gap: 2px; }
.hours { font-weight: 600; color: var(--text-main); }
.due-date { color: var(--warning-color); font-weight: 500; opacity: 0.9; }
.task-card.done .due-date { color: var(--text-muted); }

/* MOBILE */
.mobile-tabs {
  display: flex;
  background: var(--glass-surface);
  border-radius: 8px;
  padding: 4px;
  border: 1px solid var(--glass-border);
}
.tab-btn {
  flex: 1; background: transparent; border: none; color: var(--text-muted);
  padding: 10px; font-family: var(--font-family); font-size: 0.9rem;
  border-radius: 6px; cursor: pointer;
}
.tab-btn.active { background: var(--hover-overlay); color: var(--text-main); }

@media (max-width: 899px) {
  .app-container { padding: 16px; }
  .app-header { flex-direction: column; align-items: flex-start; gap: 12px; }
  .header-actions { width: 100%; justify-content: space-between; gap: 12px; }
  .filter-bar { flex-direction: column; align-items: stretch; gap: 16px; }
  .search-box input { width: 100%; }
  
  .board-container {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-rows: 1fr;
    overflow: hidden;
  }
  .column {
    grid-column: 1; grid-row: 1;
    min-width: 100%;
    opacity: 0; pointer-events: none;
    transform: scale(0.98) translateY(10px);
    transition: opacity 0.2s ease-out, transform 0.2s ease-out;
    z-index: 1; height: 0; overflow: hidden;
  }
  .column.mobile-active {
    opacity: 1; pointer-events: auto; transform: scale(1) translateY(0);
    z-index: 2; height: auto; overflow: visible;
  }
}
\`;
fs.writeFileSync('src/index.css', newCSS);
console.log('CSS re-written');
