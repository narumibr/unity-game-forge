import React, { useState } from 'react';
import { Layout, Eye, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { ForgeProject, ForgeUiLayout, UiAnchor, UiPanelLayout } from '../types/forge';

interface Props {
  project: ForgeProject;
  onUpdateUiLayout: (layout: ForgeUiLayout) => void;
}

export const DEFAULT_UI_LAYOUT: ForgeUiLayout = {
  presetName: 'Bottom Tactical Dock',
  accentColor: '#f5d15c',
  panelOpacity: 0.92,
  hudPanel: { anchor: 'top-left', offsetX: 14, offsetY: 14, width: 410, height: 158 },
  combatBar: { anchor: 'bottom-center', offsetX: 0, offsetY: 14, width: 760, height: 195 },
  dialogueBox: { anchor: 'bottom-center', offsetX: 0, offsetY: 18, width: 600, height: 240 },
};

const UI_PRESETS: Record<string, ForgeUiLayout> = {
  'Bottom Tactical Dock': DEFAULT_UI_LAYOUT,
  'Compact Corner HUD': {
    presetName: 'Compact Corner HUD',
    accentColor: '#38bdf8',
    panelOpacity: 0.9,
    hudPanel: { anchor: 'top-left', offsetX: 12, offsetY: 12, width: 350, height: 144 },
    combatBar: { anchor: 'bottom-right', offsetX: 16, offsetY: 16, width: 520, height: 210 },
    dialogueBox: { anchor: 'bottom-left', offsetX: 16, offsetY: 16, width: 500, height: 220 },
  },
  'Wide Streamer Bar': {
    presetName: 'Wide Streamer Bar',
    accentColor: '#a78bfa',
    panelOpacity: 0.88,
    hudPanel: { anchor: 'top-right', offsetX: 14, offsetY: 14, width: 390, height: 150 },
    combatBar: { anchor: 'bottom-center', offsetX: 0, offsetY: 10, width: 920, height: 170 },
    dialogueBox: { anchor: 'bottom-center', offsetX: 0, offsetY: 16, width: 640, height: 220 },
  },
};

type PanelKey = 'hudPanel' | 'combatBar' | 'dialogueBox';

const ANCHOR_OPTIONS: UiAnchor[] = [
  'top-left',
  'top-right',
  'bottom-center',
  'bottom-left',
  'bottom-right',
  'center',
];

function computeRect(panel: UiPanelLayout, vw = 1280, vh = 720) {
  const w = Math.min(panel.width, vw - 24);
  const h = Math.min(panel.height, vh - 24);
  let x = 0;
  let y = 0;

  switch (panel.anchor) {
    case 'top-left':
      x = panel.offsetX;
      y = panel.offsetY;
      break;
    case 'top-right':
      x = vw - w - panel.offsetX;
      y = panel.offsetY;
      break;
    case 'bottom-left':
      x = panel.offsetX;
      y = vh - h - panel.offsetY;
      break;
    case 'bottom-right':
      x = vw - w - panel.offsetX;
      y = vh - h - panel.offsetY;
      break;
    case 'bottom-center':
      x = (vw - w) * 0.5 + panel.offsetX;
      y = vh - h - panel.offsetY;
      break;
    case 'center':
      x = (vw - w) * 0.5 + panel.offsetX;
      y = (vh - h) * 0.5 + panel.offsetY;
      break;
  }
  return { x, y, w, h };
}

function overlapsCenterArena(r: { x: number; y: number; w: number; h: number }) {
  // 3D combat focus area in 1280x720: center 420x240 region
  const arena = { x: 430, y: 200, w: 420, h: 240 };
  return (
    r.x < arena.x + arena.w &&
    r.x + r.w > arena.x &&
    r.y < arena.y + arena.h &&
    r.y + r.h > arena.y
  );
}

export const UiLayoutForgeView: React.FC<Props> = ({ project, onUpdateUiLayout }) => {
  const layout = project.uiLayout ?? DEFAULT_UI_LAYOUT;
  const [selectedPanel, setSelectedPanel] = useState<PanelKey>('combatBar');
  const [previewMode, setPreviewMode] = useState<'combat' | 'dialogue'>('combat');

  const activePanel = layout[selectedPanel];
  const hudRect = computeRect(layout.hudPanel);
  const combatRect = computeRect(layout.combatBar);
  const dialogueRect = computeRect(layout.dialogueBox);
  const activeCenterObstructed =
    previewMode === 'combat'
      ? overlapsCenterArena(combatRect)
      : overlapsCenterArena(dialogueRect);

  const updatePanel = (patch: Partial<UiPanelLayout>) => {
    onUpdateUiLayout({
      ...layout,
      presetName: 'Custom',
      [selectedPanel]: { ...activePanel, ...patch },
    });
  };

  return (
    <div className="split-layout">
      <div className="panel" style={{ flex: '0 0 340px' }}>
        <div className="panel-header">
          <h3>
            <Layout size={16} /> UI Layout Forge
          </h3>
        </div>

        <div className="form-group">
          <label>Layout Preset</label>
          <div className="subtabs" style={{ flexWrap: 'wrap', gap: '0.35rem' }}>
            {Object.keys(UI_PRESETS).map((name) => (
              <button
                key={name}
                className={`btn btn-sm ${layout.presetName === name ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => onUpdateUiLayout(UI_PRESETS[name])}
              >
                {name}
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Target Panel</label>
          <div className="subtabs" style={{ gap: '0.35rem' }}>
            <button
              className={`btn btn-sm ${selectedPanel === 'hudPanel' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setSelectedPanel('hudPanel')}
            >
              Hero HUD
            </button>
            <button
              className={`btn btn-sm ${selectedPanel === 'combatBar' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => {
                setSelectedPanel('combatBar');
                setPreviewMode('combat');
              }}
            >
              Combat Bar
            </button>
            <button
              className={`btn btn-sm ${selectedPanel === 'dialogueBox' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => {
                setSelectedPanel('dialogueBox');
                setPreviewMode('dialogue');
              }}
            >
              Dialogue Box
            </button>
          </div>
        </div>

        <div className="form-group">
          <label>Anchor</label>
          <select
            className="input"
            value={activePanel.anchor}
            onChange={(e) => updatePanel({ anchor: e.target.value as UiAnchor })}
          >
            {ANCHOR_OPTIONS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label>Width ({activePanel.width}px)</label>
            <input
              type="range"
              min={260}
              max={1080}
              step={10}
              value={activePanel.width}
              onChange={(e) => updatePanel({ width: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Height ({activePanel.height}px)</label>
            <input
              type="range"
              min={110}
              max={420}
              step={5}
              value={activePanel.height}
              onChange={(e) => updatePanel({ height: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Offset X ({activePanel.offsetX}px)</label>
            <input
              type="range"
              min={-200}
              max={200}
              step={2}
              value={activePanel.offsetX}
              onChange={(e) => updatePanel({ offsetX: Number(e.target.value) })}
            />
          </div>
          <div className="form-group">
            <label>Offset Y ({activePanel.offsetY}px)</label>
            <input
              type="range"
              min={0}
              max={200}
              step={2}
              value={activePanel.offsetY}
              onChange={(e) => updatePanel({ offsetY: Number(e.target.value) })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="form-group">
            <label>Opacity ({Math.round(layout.panelOpacity * 100)}%)</label>
            <input
              type="range"
              min={0.55}
              max={0.98}
              step={0.01}
              value={layout.panelOpacity}
              onChange={(e) =>
                onUpdateUiLayout({ ...layout, panelOpacity: Number(e.target.value) })
              }
            />
          </div>
          <div className="form-group">
            <label>Accent Color</label>
            <input
              type="color"
              value={layout.accentColor}
              onChange={(e) => onUpdateUiLayout({ ...layout, accentColor: e.target.value })}
              style={{ width: '100%', height: '34px', cursor: 'pointer' }}
            />
          </div>
        </div>
      </div>

      <div className="panel" style={{ flex: 1 }}>
        <div className="panel-header" style={{ justifyContent: 'space-between' }}>
          <h3>
            <Eye size={16} /> 1280×720 Unity Viewport Preview
          </h3>
          <div className="row-actions" style={{ gap: '0.4rem' }}>
            <button
              className={`btn btn-sm ${previewMode === 'combat' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPreviewMode('combat')}
            >
              Combat View
            </button>
            <button
              className={`btn btn-sm ${previewMode === 'dialogue' ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setPreviewMode('dialogue')}
            >
              Dialogue View
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            marginBottom: '0.65rem',
            fontSize: '0.84rem',
            color: activeCenterObstructed ? '#fbbf24' : '#4ade80',
          }}
        >
          {activeCenterObstructed ? <AlertTriangle size={15} /> : <CheckCircle2 size={15} />}
          {activeCenterObstructed
            ? 'Warning: Panel overlaps the 3D Combat Arena center (may cover floating damage text).'
            : '3D Combat Arena center is clear — Hero, Enemy & Floating Text remain fully visible.'}
        </div>

        <div
          style={{
            position: 'relative',
            width: '100%',
            aspectRatio: '16 / 9',
            background:
              'radial-gradient(circle at 50% 44%, #1e293b 0%, #0f172a 65%, #090d16 100%)',
            borderRadius: '10px',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            overflow: 'hidden',
          }}
        >
          {/* 3D Arena Safe Zone indicator */}
          <div
            style={{
              position: 'absolute',
              left: `${(430 / 1280) * 100}%`,
              top: `${(200 / 720) * 100}%`,
              width: `${(420 / 1280) * 100}%`,
              height: `${(240 / 720) * 100}%`,
              border: '1px dashed rgba(56, 189, 248, 0.45)',
              borderRadius: '8px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(148, 163, 184, 0.75)',
              fontSize: '0.75rem',
              pointerEvents: 'none',
            }}
          >
            <div>3D Arena &amp; Floating Text Zone</div>
            <div style={{ color: '#f59e0b', fontWeight: 700, marginTop: '0.2rem' }}>
              -81 CRIT!  •  +59 HP
            </div>
          </div>

          {/* Hero HUD Preview */}
          <div
            onClick={() => setSelectedPanel('hudPanel')}
            style={{
              position: 'absolute',
              left: `${(hudRect.x / 1280) * 100}%`,
              top: `${(hudRect.y / 720) * 100}%`,
              width: `${(hudRect.w / 1280) * 100}%`,
              height: `${(hudRect.h / 720) * 100}%`,
              background: `rgba(18, 24, 38, ${layout.panelOpacity})`,
              border:
                selectedPanel === 'hudPanel'
                  ? `2px solid ${layout.accentColor}`
                  : '1px solid rgba(148,163,184,0.35)',
              borderRadius: '6px',
              padding: '0.45rem 0.6rem',
              cursor: 'pointer',
              overflow: 'hidden',
              fontSize: '0.7rem',
            }}
          >
            <div style={{ color: layout.accentColor, fontWeight: 700 }}>
              {project.heroPreset.name} (Lv.{project.heroPreset.level}) — HP: 295/295
            </div>
            <div style={{ color: '#cbd5e1', marginTop: '0.2rem' }}>
              ATK 51 | DEF 30 | SPD 15 | CRIT 36%
            </div>
            <div style={{ color: '#94a3b8', marginTop: '0.15rem' }}>
              Controls: WASD Move | E Talk | 1-3/Space Fight
            </div>
          </div>

          {/* Combat Bar Preview */}
          {previewMode === 'combat' && (
            <div
              onClick={() => setSelectedPanel('combatBar')}
              style={{
                position: 'absolute',
                left: `${(combatRect.x / 1280) * 100}%`,
                top: `${(combatRect.y / 720) * 100}%`,
                width: `${(combatRect.w / 1280) * 100}%`,
                height: `${(combatRect.h / 720) * 100}%`,
                background: `rgba(18, 24, 38, ${layout.panelOpacity})`,
                border:
                  selectedPanel === 'combatBar'
                    ? `2px solid ${layout.accentColor}`
                    : '1px solid rgba(148,163,184,0.35)',
                borderRadius: '6px',
                padding: '0.5rem 0.7rem',
                cursor: 'pointer',
                overflow: 'hidden',
                fontSize: '0.72rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  color: layout.accentColor,
                  fontWeight: 700,
                }}
              >
                <span>TACTICAL COMBAT — Turn 2</span>
                <span>Cinder Warden: 129/210 HP</span>
              </div>
              <div style={{ display: 'flex', gap: '0.35rem', marginTop: '0.4rem' }}>
                {['[1] Flame Slash', '[2] Toxic Strike', '[3] Aegis Guard', '[Space] Basic', '[Q] Auto'].map(
                  (btn) => (
                    <span
                      key={btn}
                      style={{
                        background: 'rgba(51, 65, 85, 0.85)',
                        padding: '0.22rem 0.45rem',
                        borderRadius: '4px',
                        fontSize: '0.66rem',
                        color: '#f8fafc',
                      }}
                    >
                      {btn}
                    </span>
                  )
                )}
              </div>
              <div style={{ color: '#94a3b8', marginTop: '0.35rem', fontSize: '0.66rem' }}>
                [T2] Vanguard Hero uses Flame Slash [CRIT] for 81 dmg.
              </div>
            </div>
          )}

          {/* Dialogue Box Preview */}
          {previewMode === 'dialogue' && (
            <div
              onClick={() => setSelectedPanel('dialogueBox')}
              style={{
                position: 'absolute',
                left: `${(dialogueRect.x / 1280) * 100}%`,
                top: `${(dialogueRect.y / 720) * 100}%`,
                width: `${(dialogueRect.w / 1280) * 100}%`,
                height: `${(dialogueRect.h / 720) * 100}%`,
                background: `rgba(18, 24, 38, ${layout.panelOpacity})`,
                border:
                  selectedPanel === 'dialogueBox'
                    ? `2px solid ${layout.accentColor}`
                    : '1px solid rgba(148,163,184,0.35)',
                borderRadius: '6px',
                padding: '0.55rem 0.75rem',
                cursor: 'pointer',
                overflow: 'hidden',
                fontSize: '0.72rem',
              }}
            >
              <div style={{ color: layout.accentColor, fontWeight: 700 }}>Elder Ash</div>
              <div style={{ color: '#e2e8f0', marginTop: '0.25rem' }}>
                &ldquo;The Cinder Vault stirs beneath our feet. Will you purge Malakor?&rdquo;
              </div>
              <div style={{ color: '#93c5fd', marginTop: '0.45rem' }}>
                [1] Accept Quest: Purge the Cinder Vault
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
