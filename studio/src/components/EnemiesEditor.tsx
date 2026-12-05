import React, { useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import type { EnemyTier, ForgeEnemy, ForgeItem, ForgeSkill } from '../types/forge';

interface Props {
  enemies: ForgeEnemy[];
  skills: ForgeSkill[];
  items: ForgeItem[];
  onChange: (enemies: ForgeEnemy[]) => void;
}

const TIERS: EnemyTier[] = ['Minion', 'Elite', 'Boss'];

export const EnemiesEditor: React.FC<Props> = ({ enemies, skills, items, onChange }) => {
  const [selectedId, setSelectedId] = useState<string>(enemies[0]?.id ?? '');
  const [search, setSearch] = useState('');

  const filtered = enemies.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase())
  );
  const selected = enemies.find((e) => e.id === selectedId) ?? enemies[0];

  const updateEnemy = (patch: Partial<ForgeEnemy>) => {
    if (!selected) return;
    onChange(enemies.map((e) => (e.id === selected.id ? { ...e, ...patch } : e)));
  };

  const addNew = () => {
    const id = `enemy_${Date.now().toString().slice(-5)}`;
    const next: ForgeEnemy = {
      id,
      name: 'New Dungeon Foe',
      tier: 'Minion',
      level: 3,
      xpReward: 60,
      goldReward: 30,
      stats: {
        hp: 120,
        attack: 15,
        defense: 6,
        speed: 10,
        critChance: 0.08,
        critMultiplier: 1.5,
      },
      skillIds: [],
      lootTable: [],
      tags: ['Monster'],
    };
    onChange([...enemies, next]);
    setSelectedId(id);
  };

  const remove = (id: string) => {
    const next = enemies.filter((e) => e.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const toggleSkill = (skillId: string) => {
    if (!selected) return;
    const exists = selected.skillIds.includes(skillId);
    updateEnemy({
      skillIds: exists
        ? selected.skillIds.filter((s) => s !== skillId)
        : [...selected.skillIds, skillId],
    });
  };

  const addLootRow = () => {
    if (!selected || items.length === 0) return;
    updateEnemy({
      lootTable: [...selected.lootTable, { itemId: items[0].id, dropChance: 0.25 }],
    });
  };

  return (
    <div className="split-layout">
      <div className="list-pane">
        <div className="pane-header">
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="Search enemies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={addNew}>
            <Plus size={14} /> New
          </button>
        </div>

        <div className="item-list">
          {filtered.map((enemy) => (
            <div
              key={enemy.id}
              className={`list-card ${selected?.id === enemy.id ? 'active' : ''}`}
              onClick={() => setSelectedId(enemy.id)}
            >
              <div className="list-card-top">
                <span className="list-card-title">{enemy.name}</span>
                <span
                  className={`badge ${
                    enemy.tier === 'Boss'
                      ? 'badge-legendary'
                      : enemy.tier === 'Elite'
                      ? 'badge-epic'
                      : 'badge-common'
                  }`}
                >
                  {enemy.tier}
                </span>
              </div>
              <div className="list-card-sub">
                <span>Lv.{enemy.level}</span>
                <span>• {enemy.stats.hp} HP</span>
                <span>• {enemy.stats.attack} ATK</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="detail-pane">
        {selected ? (
          <div className="form-stack">
            <div className="detail-header">
              <div>
                <h2>{selected.name}</h2>
                <code className="id-pill">{selected.id}</code>
              </div>
              <button className="btn btn-danger btn-sm" onClick={() => remove(selected.id)}>
                <Trash2 size={14} /> Delete
              </button>
            </div>

            <div className="grid-2">
              <label className="field">
                <span>Enemy ID</span>
                <input value={selected.id} onChange={(e) => updateEnemy({ id: e.target.value })} />
              </label>
              <label className="field">
                <span>Name</span>
                <input value={selected.name} onChange={(e) => updateEnemy({ name: e.target.value })} />
              </label>
              <label className="field">
                <span>Tier</span>
                <select
                  value={selected.tier}
                  onChange={(e) => updateEnemy({ tier: e.target.value as EnemyTier })}
                >
                  {TIERS.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Level</span>
                <input
                  type="number"
                  value={selected.level}
                  onChange={(e) => updateEnemy({ level: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>XP Reward</span>
                <input
                  type="number"
                  value={selected.xpReward}
                  onChange={(e) => updateEnemy({ xpReward: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Gold Reward</span>
                <input
                  type="number"
                  value={selected.goldReward}
                  onChange={(e) => updateEnemy({ goldReward: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="section-box">
              <h3>Combat Stats</h3>
              <div className="grid-3">
                {(['hp', 'attack', 'defense', 'speed', 'critChance', 'critMultiplier'] as const).map(
                  (stat) => (
                    <label className="field" key={stat}>
                      <span>{stat}</span>
                      <input
                        type="number"
                        step={stat.includes('crit') ? '0.05' : '1'}
                        value={selected.stats[stat]}
                        onChange={(e) =>
                          updateEnemy({
                            stats: { ...selected.stats, [stat]: Number(e.target.value) },
                          })
                        }
                      />
                    </label>
                  )
                )}
              </div>
            </div>

            <div className="section-box">
              <h3>Assigned Skills</h3>
              <div className="check-grid">
                {skills.map((s) => (
                  <label key={s.id} className="check-chip">
                    <input
                      type="checkbox"
                      checked={selected.skillIds.includes(s.id)}
                      onChange={() => toggleSkill(s.id)}
                    />
                    <span>{s.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="section-box">
              <div className="section-head">
                <h3>Loot Table</h3>
                <button className="btn btn-secondary btn-sm" onClick={addLootRow}>
                  <Plus size={14} /> Add Drop
                </button>
              </div>
              {selected.lootTable.length === 0 ? (
                <p className="muted">No loot drops configured.</p>
              ) : (
                <div className="loot-rows">
                  {selected.lootTable.map((drop, idx) => (
                    <div key={idx} className="loot-row">
                      <select
                        value={drop.itemId}
                        onChange={(e) => {
                          const next = [...selected.lootTable];
                          next[idx] = { ...drop, itemId: e.target.value };
                          updateEnemy({ lootTable: next });
                        }}
                      >
                        {items.map((it) => (
                          <option key={it.id} value={it.id}>
                            {it.name} ({it.rarity})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.05"
                        min="0"
                        max="1"
                        value={drop.dropChance}
                        onChange={(e) => {
                          const next = [...selected.lootTable];
                          next[idx] = { ...drop, dropChance: Number(e.target.value) };
                          updateEnemy({ lootTable: next });
                        }}
                      />
                      <span className="muted">{Math.round(drop.dropChance * 100)}%</span>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() =>
                          updateEnemy({
                            lootTable: selected.lootTable.filter((_, i) => i !== idx),
                          })
                        }
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="empty-state">Select or create an enemy.</div>
        )}
      </div>
    </div>
  );
};
