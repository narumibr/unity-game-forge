import React, { useState } from 'react';
import { Plus, Trash2, Search } from 'lucide-react';
import type { ForgeSkill, SkillType, StatusEffectType } from '../types/forge';

interface Props {
  skills: ForgeSkill[];
  onChange: (skills: ForgeSkill[]) => void;
}

const SKILL_TYPES: SkillType[] = ['Active', 'Passive', 'Ultimate'];
const STATUS_EFFECTS: StatusEffectType[] = ['None', 'Burn', 'Poison', 'Stun', 'Shield', 'Lifesteal'];

export const SkillsEditor: React.FC<Props> = ({ skills, onChange }) => {
  const [selectedId, setSelectedId] = useState<string>(skills[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [tagInput, setTagInput] = useState('');

  const filtered = skills.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const selected = skills.find((s) => s.id === selectedId) ?? skills[0];

  const updateSkill = (patch: Partial<ForgeSkill>) => {
    if (!selected) return;
    onChange(skills.map((s) => (s.id === selected.id ? { ...s, ...patch } : s)));
  };

  const addNew = () => {
    const id = `skill_${Date.now().toString().slice(-5)}`;
    const next: ForgeSkill = {
      id,
      name: 'New Ability',
      type: 'Active',
      damageMultiplier: 1.5,
      cooldown: 2,
      manaCost: 10,
      statusEffect: 'None',
      statusPower: 0,
      statusDuration: 0,
      tags: ['Melee'],
      description: 'Deals 150% Attack damage.',
    };
    onChange([...skills, next]);
    setSelectedId(id);
  };

  const remove = (id: string) => {
    const next = skills.filter((s) => s.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const addTag = () => {
    if (!selected || !tagInput.trim()) return;
    const clean = tagInput.trim();
    if (!selected.tags.includes(clean)) {
      updateSkill({ tags: [...selected.tags, clean] });
    }
    setTagInput('');
  };

  return (
    <div className="split-layout">
      <div className="list-pane">
        <div className="pane-header">
          <div className="search-box">
            <Search size={14} />
            <input
              placeholder="Search skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={addNew}>
            <Plus size={14} /> New
          </button>
        </div>

        <div className="item-list">
          {filtered.map((s) => (
            <div
              key={s.id}
              className={`list-card ${selected?.id === s.id ? 'active' : ''}`}
              onClick={() => setSelectedId(s.id)}
            >
              <div className="list-card-top">
                <span className="list-card-title">{s.name}</span>
                <span className="badge badge-rare">{s.type}</span>
              </div>
              <div className="list-card-sub">
                <span>{(s.damageMultiplier * 100).toFixed(0)}% DMG</span>
                <span>• CD {s.cooldown}t</span>
                {s.statusEffect !== 'None' && <span>• {s.statusEffect}</span>}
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
                <span>Skill ID</span>
                <input value={selected.id} onChange={(e) => updateSkill({ id: e.target.value })} />
              </label>
              <label className="field">
                <span>Name</span>
                <input value={selected.name} onChange={(e) => updateSkill({ name: e.target.value })} />
              </label>
              <label className="field">
                <span>Type</span>
                <select
                  value={selected.type}
                  onChange={(e) => updateSkill({ type: e.target.value as SkillType })}
                >
                  {SKILL_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Damage Multiplier (1.5 = 150%)</span>
                <input
                  type="number"
                  step="0.05"
                  value={selected.damageMultiplier}
                  onChange={(e) => updateSkill({ damageMultiplier: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Cooldown (Turns)</span>
                <input
                  type="number"
                  value={selected.cooldown}
                  onChange={(e) => updateSkill({ cooldown: Number(e.target.value) })}
                />
              </label>
              <label className="field">
                <span>Mana / Energy Cost</span>
                <input
                  type="number"
                  value={selected.manaCost}
                  onChange={(e) => updateSkill({ manaCost: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="section-box">
              <h3>Status Effect</h3>
              <div className="grid-3">
                <label className="field">
                  <span>Effect</span>
                  <select
                    value={selected.statusEffect}
                    onChange={(e) =>
                      updateSkill({ statusEffect: e.target.value as StatusEffectType })
                    }
                  >
                    {STATUS_EFFECTS.map((ef) => (
                      <option key={ef} value={ef}>{ef}</option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span>Power (DMG / Shield / %)</span>
                  <input
                    type="number"
                    value={selected.statusPower}
                    onChange={(e) => updateSkill({ statusPower: Number(e.target.value) })}
                  />
                </label>
                <label className="field">
                  <span>Duration (Turns)</span>
                  <input
                    type="number"
                    value={selected.statusDuration}
                    onChange={(e) => updateSkill({ statusDuration: Number(e.target.value) })}
                  />
                </label>
              </div>
            </div>

            <label className="field">
              <span>Description</span>
              <textarea
                rows={2}
                value={selected.description}
                onChange={(e) => updateSkill({ description: e.target.value })}
              />
            </label>

            <div className="section-box">
              <h3>Synergy Tags</h3>
              <div className="tag-row">
                {selected.tags.map((t) => (
                  <span key={t} className="tag-chip">
                    {t}
                    <button
                      onClick={() =>
                        updateSkill({ tags: selected.tags.filter((x) => x !== t) })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="inline-add">
                <input
                  placeholder="Add tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTag()}
                />
                <button className="btn btn-secondary btn-sm" onClick={addTag}>
                  Add Tag
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="empty-state">Select or create a skill.</div>
        )}
      </div>
    </div>
  );
};
