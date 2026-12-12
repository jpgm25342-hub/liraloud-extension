export const FLOATING_HUD_CSS = `
:host {
  all: initial;
  position: fixed;
  z-index: 2147483647;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  color: #e2e8f0;
  user-select: none;
  -webkit-font-smoothing: antialiased;
}

.ll-hud-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: rgba(11, 15, 25, 0.92);
  border: 1px solid rgba(99, 102, 241, 0.35);
  border-radius: 9999px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.6), 0 0 15px -2px rgba(99, 102, 241, 0.25);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.ll-drag-handle {
  cursor: grab;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2px 4px;
  border-radius: 4px;
}
.ll-drag-handle:active {
  cursor: grabbing;
}

.ll-hud-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  background: rgba(19, 27, 46, 0.7);
  border: 1px solid rgba(255, 255, 255, 0.08);
  color: #f1f5f9;
  border-radius: 9999px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: all 120ms ease;
  white-space: nowrap;
}
.ll-hud-btn:hover {
  background: rgba(99, 102, 241, 0.25);
  border-color: rgba(99, 102, 241, 0.5);
  color: #ffffff;
}
.ll-hud-btn:active {
  transform: scale(0.96);
}

.ll-hud-btn.ll-btn-primary {
  background: #6366f1;
  border-color: #4f46e5;
  color: #ffffff;
  font-weight: 600;
}
.ll-hud-btn.ll-btn-primary:hover {
  background: #4f46e5;
}

.ll-hud-btn[aria-pressed="true"] {
  background: rgba(245, 158, 11, 0.2);
  border-color: #f59e0b;
  color: #fbbf24;
}

.ll-hud-btn-icon {
  padding: 6px 8px;
}

.ll-hud-popover {
  position: absolute;
  bottom: calc(100% + 12px);
  left: 50%;
  transform: translateX(-50%);
  width: 310px;
  background: #0b0f19;
  border: 1px solid rgba(99, 102, 241, 0.4);
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 20px 30px -10px rgba(0, 0, 0, 0.7), 0 0 20px rgba(99, 102, 241, 0.2);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.ll-hud-popover.ll-hidden {
  display: none !important;
}

.ll-pop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  font-size: 13px;
  color: #f8fafc;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: 8px;
}

.ll-field-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.ll-field-label {
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #94a3b8;
  display: flex;
  justify-content: space-between;
}

.ll-select {
  width: 100%;
  background: #131b2e;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 6px;
  color: #f8fafc;
  padding: 6px 8px;
  font-size: 12px;
  outline: none;
}
.ll-select:focus {
  border-color: #6366f1;
}

.ll-slider {
  width: 100%;
  accent-color: #6366f1;
  cursor: pointer;
}

.ll-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ll-toggle-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ll-toggle-title {
  font-size: 12px;
  font-weight: 500;
  color: #f1f5f9;
}
.ll-toggle-sub {
  font-size: 10px;
  color: #64748b;
}

.ll-switch {
  position: relative;
  display: inline-block;
  width: 36px;
  height: 20px;
  flex-shrink: 0;
}
.ll-switch input {
  opacity: 0;
  width: 0;
  height: 0;
}
.ll-slider-round {
  position: absolute;
  cursor: pointer;
  top: 0; left: 0; right: 0; bottom: 0;
  background-color: #1e293b;
  transition: 150ms;
  border-radius: 20px;
}
.ll-slider-round:before {
  position: absolute;
  content: "";
  height: 14px;
  width: 14px;
  left: 3px;
  bottom: 3px;
  background-color: white;
  transition: 150ms;
  border-radius: 50%;
}
input:checked + .ll-slider-round {
  background-color: #6366f1;
}
input:checked + .ll-slider-round:before {
  transform: translateX(16px);
}

.ll-privacy-pill {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 9999px;
  background: rgba(16, 185, 129, 0.15);
  border: 1px solid rgba(16, 185, 129, 0.3);
  color: #34d399;
}

.ll-privacy-banner {
  background: rgba(239, 68, 68, 0.15);
  border: 1px solid rgba(239, 68, 68, 0.4);
  color: #fca5a5;
  font-size: 11px;
  padding: 6px 8px;
  border-radius: 6px;
  line-height: 1.3;
}
`;
