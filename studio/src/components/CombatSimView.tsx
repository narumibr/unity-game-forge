import React, { useMemo, useState } from 'react';
import { Play, Swords, Shield, Flame, Activity, Layers, Plus, Trash2 } from 'lucide-react';
import type { ForgeProject, HeroPreset } from '../types/forge';
import {
  resolveHeroBuild,
  runGauntletSimulation,
  runMonteCarloSimulation,
  type GauntletSummary,
  type SimulationSummary,
} from '../engine/combatSimulator';

interface Props {
  project: ForgeProject;
  onHeroChange: (hero: HeroPreset) => void;
}

type SimMode = 'single' | 'run';

export const CombatSimView: React.FC<Props> = ({ project, onHeroChange }) => {
  const [mode, setMode] = useState<SimMode>('single');
  const [selectedEnemyId, setSelectedEnemyId] = useState<string>(
    project.enemies[0]?.id ?? ''
  );
  const [runFloorEnemyIds, setRunFloorEnemyIds] = useState<string[]>(() =>
    project.enemies.map((e) => e.id)
  );
  const [restHealPercent, setRestHealPercent] = useState<number>(20);
  const [iterations, setIterations] = useState<number>(2000);

  const [singleResult, setSingleResult] = useState<SimulationSummary | null>(() =>
    project.enemies[0]
      ? runMonteCarloSimulation(project, project.enemies[0].id, 2000)
      : null
  );
  const [runResult, setRunResult] = useState<GauntletSummary | null>(() =>
    project.enemies.length > 0
      ? runGauntletSimulation(
          project,
          project.enemies.map((e) => e.id),
          20,
          2000
        )
      : null
  );

  const hero = project.heroPreset;
  const resolved = useMemo(() => resolveHeroBuild(hero, project), [hero, project]);

  const toggleItem = (id: string) => {
    const exists = hero.equippedItemIds.includes(id);
    onHeroChange({
      ...hero,
      equippedItemIds: exists
        ? hero.equippedItemIds.filter((x) => x !== id)
        : [...hero.equippedItemIds, id],
    });
  };

  const toggleSkill = (id: string) => {
    const exists = hero.skillIds.includes(id);
    onHeroChange({
      ...hero,
      skillIds: exists
        ? hero.skillIds.filter((x) => x !== id)
        : [...hero.skillIds, id],
    });
  };

  const runSim = () => {
    if (mode === 'single') {
      const targetId = selectedEnemyId || project.enemies[0]?.id;
      if (!targetId) return;
      setSingleResult(runMonteCarloSimulation(project, targetId, iterations));
    } else {
      if (runFloorEnemyIds.length === 0) return;
      setRunResult(
        runGauntletSimulation(project, runFloorEnemyIds, restHealPercent, iterations)
      );
    }
  };

  const addFloor = () => {
    const fallbackId = project.enemies[0]?.id;
    if (!fallbackId) return;
    setRunFloorEnemyIds([...runFloorEnemyIds, fallbackId]);
  };

  const maxBucket = singleResult
    ? Math.max(1, ...singleResult.hpRemainingBuckets)
    : 1;

  return (
    <div className="sim-layout">
      <div className="sim-left">
        <div className="section-box">
          <h3>Hero Base Stats</h3>
          <div className="grid-3">
            {(['hp', 'attack', 'defense', 'speed', 'critChance', 'critMultiplier'] as const).map(
              (stat) => (
                <label className="field" key={stat}>
                  <span>{stat}</span>
                  <input
                    type="number"
                    step={stat.includes('crit') ? '0.05' : '1'}
                    value={hero.baseStats[stat]}
                    onChange={(e) =>
                      onHeroChange({
                        ...hero,
                        baseStats: { ...hero.baseStats, [stat]: Number(e.target.value) },
                      })
                    }
                  />
                </label>
              )
            )}
          </div>
        </div>

        <div className="section-box">
          <h3>Equipped Items & Relics</h3>
          <div className="check-grid">
            {project.items.map((item) => (
              <label key={item.id} className="check-chip">
                <input
                  type="checkbox"
                  checked={hero.equippedItemIds.includes(item.id)}
                  onChange={() => toggleItem(item.id)}
                />
                <span>{item.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="section-box">
          <h3>Equipped Skills</h3>
          <div className="check-grid">
            {project.skills.map((skill) => (
              <label key={skill.id} className="check-chip">
                <input
                  type="checkbox"
                  checked={hero.skillIds.includes(skill.id)}
                  onChange={() => toggleSkill(skill.id)}
                />
                <span>{skill.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="section-box resolved-box">
          <h3>Resolved Build + Synergies</h3>
          <div className="stat-pills">
            <span>HP: <b>{resolved.stats.hp}</b></span>
            <span>ATK: <b>{resolved.stats.attack}</b></span>
            <span>DEF: <b>{resolved.stats.defense}</b></span>
            <span>SPD: <b>{resolved.stats.speed}</b></span>
            <span>CRIT: <b>{Math.round(resolved.stats.critChance * 100)}%</b></span>
            <span>MULT: <b>{resolved.stats.critMultiplier.toFixed(2)}x</b></span>
          </div>
          {resolved.activeSynergies.length > 0 ? (
            <div className="synergy-alerts">
              {resolved.activeSynergies.map((s) => (
                <div key={s.id} className="synergy-active">
                  <Flame size={14} />
                  <span>
                    <b>{s.name}</b> (+{s.bonusDamagePercent}% DMG) — {s.description}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">No tag synergies active for this loadout.</p>
          )}
        </div>
      </div>

      <div className="sim-right">
        <div className="mode-bar">
          <button
            className={`btn btn-sm ${mode === 'single' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('single')}
          >
            <Swords size={14} /> Single Fight (1v1)
          </button>
          <button
            className={`btn btn-sm ${mode === 'run' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('run')}
          >
            <Layers size={14} /> Roguelike Run (Multi-Floor)
          </button>
        </div>

        {mode === 'single' ? (
          <div className="sim-controls">
            <label className="field">
              <span>Target Enemy</span>
              <select
                value={selectedEnemyId}
                onChange={(e) => setSelectedEnemyId(e.target.value)}
              >
                {project.enemies.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name} ({e.tier} • Lv.{e.level} • {e.stats.hp} HP)
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Simulations</span>
              <select
                value={iterations}
                onChange={(e) => setIterations(Number(e.target.value))}
              >
                <option value={500}>500 fights</option>
                <option value={2000}>2,000 fights</option>
                <option value={5000}>5,000 fights</option>
                <option value={10000}>10,000 fights</option>
              </select>
            </label>

            <button className="btn btn-primary run-btn" onClick={runSim}>
              <Play size={16} /> Run Simulation
            </button>
          </div>
        ) : (
          <div className="section-box">
            <div className="section-head">
              <h3>Dungeon Floor Sequence</h3>
              <button className="btn btn-secondary btn-sm" onClick={addFloor}>
                <Plus size={14} /> Add Floor
              </button>
            </div>

            <div className="floor-list">
              {runFloorEnemyIds.map((enemyId, idx) => (
                <div key={idx} className="floor-row">
                  <span className="floor-badge">Floor {idx + 1}</span>
                  <select
                    value={enemyId}
                    onChange={(e) => {
                      const next = [...runFloorEnemyIds];
                      next[idx] = e.target.value;
                      setRunFloorEnemyIds(next);
                    }}
                  >
                    {project.enemies.map((en) => (
                      <option key={en.id} value={en.id}>
                        {en.name} ({en.tier} • {en.stats.hp} HP)
                      </option>
                    ))}
                  </select>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      setRunFloorEnemyIds(runFloorEnemyIds.filter((_, i) => i !== idx))
                    }
                    disabled={runFloorEnemyIds.length <= 1}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <div className="run-footer-controls">
              <label className="field">
                <span>Rest Heal Between Floors (%)</span>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={restHealPercent}
                  onChange={(e) => setRestHealPercent(Number(e.target.value))}
                />
              </label>

              <label className="field">
                <span>Simulations</span>
                <select
                  value={iterations}
                  onChange={(e) => setIterations(Number(e.target.value))}
                >
                  <option value={500}>500 runs</option>
                  <option value={2000}>2,000 runs</option>
                  <option value={5000}>5,000 runs</option>
                </select>
              </label>

              <button className="btn btn-primary run-btn" onClick={runSim}>
                <Play size={16} /> Simulate Run
              </button>
            </div>
          </div>
        )}

        {mode === 'single' && singleResult && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">
                  <Swords size={14} /> Win Rate
                </div>
                <div
                  className={`kpi-value ${
                    singleResult.winRate >= 70
                      ? 'good'
                      : singleResult.winRate >= 40
                      ? 'warn'
                      : 'bad'
                  }`}
                >
                  {singleResult.winRate.toFixed(1)}%
                </div>
                <div className="kpi-sub">
                  {singleResult.wins}W / {singleResult.losses}L ({singleResult.iterations} runs)
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">
                  <Activity size={14} /> Avg Turns
                </div>
                <div className="kpi-value">{singleResult.avgTurns.toFixed(1)}</div>
                <div className="kpi-sub">
                  Avg DPS/Turn: {singleResult.avgDps.toFixed(1)}
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">
                  <Shield size={14} /> Avg HP Left (Win)
                </div>
                <div className="kpi-value">
                  {Math.round(singleResult.avgHeroHpRemainingOnWin)}
                </div>
                <div className="kpi-sub">
                  of {singleResult.resolvedHero.stats.hp} Max HP
                </div>
              </div>
            </div>

            <div className="section-box">
              <h3>Hero HP Remaining Distribution (on Wins)</h3>
              <div className="histogram">
                {singleResult.hpRemainingBuckets.map((count, i) => {
                  const heightPct = (count / maxBucket) * 100;
                  return (
                    <div
                      key={i}
                      className="hist-col"
                      title={`${i * 10}-${(i + 1) * 10}% HP: ${count} wins`}
                    >
                      <div className="hist-bar-wrap">
                        <div className="hist-bar" style={{ height: `${heightPct}%` }} />
                      </div>
                      <span className="hist-label">{i * 10}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="section-box">
              <h3>Sample Fight Log (Run #1)</h3>
              <div className="combat-log">
                {singleResult.sampleLog.map((entry, idx) => (
                  <div key={idx} className={`log-line log-${entry.actor.toLowerCase()}`}>
                    <span className="log-turn">T{entry.turn}</span>
                    <span>{entry.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {mode === 'run' && runResult && (
          <>
            <div className="kpi-grid">
              <div className="kpi-card">
                <div className="kpi-label">
                  <Layers size={14} /> Full Run Clear Rate
                </div>
                <div
                  className={`kpi-value ${
                    runResult.clearRate >= 60
                      ? 'good'
                      : runResult.clearRate >= 30
                      ? 'warn'
                      : 'bad'
                  }`}
                >
                  {runResult.clearRate.toFixed(1)}%
                </div>
                <div className="kpi-sub">
                  {runResult.fullClears} / {runResult.iterations} full clears
                </div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">
                  <Activity size={14} /> Avg Floors Cleared
                </div>
                <div className="kpi-value">
                  {runResult.avgFloorsCleared.toFixed(2)}
                </div>
                <div className="kpi-sub">of {runResult.floors.length} floors</div>
              </div>

              <div className="kpi-card">
                <div className="kpi-label">
                  <Shield size={14} /> Hero Max HP
                </div>
                <div className="kpi-value">{runResult.resolvedHero.stats.hp}</div>
                <div className="kpi-sub">+{restHealPercent}% rest heal/floor</div>
              </div>
            </div>

            <div className="section-box">
              <h3>Survival Rate by Floor</h3>
              <div className="floor-bars">
                {runResult.floors.map((f) => (
                  <div key={f.floor} className="floor-bar-row">
                    <span className="floor-bar-label">
                      F{f.floor}: {f.enemyName}
                    </span>
                    <div className="floor-bar-track">
                      <div
                        className="floor-bar-fill"
                        style={{ width: `${f.survivalRate}%` }}
                      />
                    </div>
                    <span className="floor-bar-pct">
                      {f.survivalRate.toFixed(1)}% (avg {Math.round(f.avgHpAfterFloor)} HP)
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="section-box">
              <h3>Sample Run Log (Run #1)</h3>
              <div className="combat-log">
                {runResult.sampleLog.map((entry, idx) => (
                  <div key={idx} className={`log-line log-${entry.actor.toLowerCase()}`}>
                    <span className="log-turn">
                      {entry.actor === 'System' ? '•' : `T${entry.turn}`}
                    </span>
                    <span>{entry.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
