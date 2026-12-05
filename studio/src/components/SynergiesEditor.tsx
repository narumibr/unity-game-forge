import React, { useState } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import type { ForgeSynergy } from '../types/forge';

interface Props {
  synergies: ForgeSynergy[];
  onChange: (synergies: ForgeSynergy[]) => void;
}

export const SynergiesEditor: React.FC<Props> = ({ synergies, onChange }) => {
  const [selectedId, setSelectedId] = useState<string>(synergies[0]?.id ?? '');
  const [tagInput, setTagInput] = useState('');

  const selected = synergies.find((s) => s.id === selectedId) ?? synergies[0];

  const updateSyn = (patch: Partial<ForgeSynergy>) => {
    if (!selected) return;
    onChange(synergies.map((s) => (s.id === selected.id ? { ...s, ...patch } : s)));
  };

  const addNew = () => {
    const id = `syn_${Date.now().toString().slice(-5)}`;
    const next: ForgeSynergy = {
      id,
      name: 'New Tag Combo',
      requiredTags: ['Fire', 'Crit'],
      bonusStats: { critChance: 0.1 },
      bonusDamagePercent: 15,
      description: 'Triggers when both Fire and Crit tags are active.',
    };
    onChange([...synergies, next]);
    setSelectedId(id);
  };

  const remove = (id: string) => {
    const next = synergies.filter((s) => s.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const addTag = () => {
    if (!selected || !tagInput.trim()) return;
    const clean = tagInput.trim();
    if (!selected.requiredTags.includes(clean)) {
      updateSyn({ requiredTags: [...selected.requiredTags, clean] });
    }
    setTagInput('');
  };

  return (
    <div className="split-layout">
      <div className="list-pane">
        <div className="pane-header">
          <span className="pane-title">
            <Sparkles size={14} /> Roguelike Synergies
          </span>
          <button className="btn btn-primary btn-sm" onClick={addNew}>
            <Plus size={14} /> New
          </button>
        </div>

        <div className="item-list">
          {synergies.map((syn) => (
            <div
              key={syn.id}
              className={`list-card ${selected?.id === syn.id ? 'active' : ''}`}
              onClick={() => setSelectedId(syn.id)}
            >
              <div className="list-card-top">
                <span className="list-card-title">{syn.name}</span>
                <span className="badge badge-epic">+{syn.bonusDamagePercent}% DMG</span>
              </div>
              <div className="list-card-sub">
                <span>Requires: {syn.requiredTags.join(' + ')}</span>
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
                <span>Synergy ID</span>
                <input value={selected.id} onChange={(e) => updateSyn({ id: e.target.value })} />
              </label>
              <label className="field">
                <span>Name</span>
                <input value={selected.name} onChange={(e) => updateSyn({ name: e.target.value })} />
              </label>
              <label className="field">
                <span>Bonus Damage (%)</span>
                <input
                  type="number"
                  value={selected.bonusDamagePercent}
                  onChange={(e) => updateSyn({ bonusDamagePercent: Number(e.target.value) })}
                />
              </label>
            </div>

            <div className="section-box">
              <h3>Required Tags (All must be present in Hero Build)</h3>
              <div className="tag-row">
                {selected.requiredTags.map((t) => (
                  <span key={t} className="tag-chip">
                    {t}
                    <button
                      onClick={() =>
                        updateSyn({
                          requiredTags: selected.requiredTags.filter((x) => x !== t),
                        })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="inline-add">
                <input
                  placeholder="Add required tag..."
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTag()}
                />
                <button className="btn btn-secondary btn-sm" onClick={addTag}>
                  Add Tag
                </button>
              </div>
            </div>

            <div className="section-box">
              <h3>Bonus Stats</h3>
              <div className="grid-3">
                {(['hp', 'attack', 'defense', 'speed', 'critChance', 'critMultiplier'] as const).map(
                  (stat) => (
                    <label className="field" key={stat}>
                      <span>{stat}</span>
                      <input
                        type="number"
                        step={stat.includes('crit') ? '0.05' : '1'}
                        value={selected.bonusStats[stat] ?? 0}
                        onChange={(e) =>
                          updateSyn({
                            bonusStats: { ...selected.bonusStats, [stat]: Number(e.target.value) },
                          })
                        }
                      />
                    </label>
                  )
                )}
              </div>
            </div>

            <label className="field">
              <span>Description</span>
              <textarea
                rows={2}
                value={selected.description}
                onChange={(e) => updateSyn({ description: e.target.value })}
              />
            </label>
          </div>
        ) : (
          <div className="empty-state">Select or create a synergy rule.</div>
        )}
      </div>
    </div>
  );
};
