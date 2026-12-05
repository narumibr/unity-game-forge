import React, { useState } from 'react';
import { Plus, Trash2, Copy, Search } from 'lucide-react';
import type { ForgeItem, ItemSlot, Rarity } from '../types/forge';

interface Props {
  items: ForgeItem[];
  onChange: (items: ForgeItem[]) => void;
}

const RARITIES: Rarity[] = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
const SLOTS: ItemSlot[] = ['Weapon', 'Armor', 'Relic', 'Consumable'];

const RARITY_COLORS: Record<Rarity, string> = {
  Common: 'badge-common',
  Uncommon: 'badge-uncommon',
  Rare: 'badge-rare',
  Epic: 'badge-epic',
  Legendary: 'badge-legendary',
};

export const ItemsEditor: React.FC<Props> = ({ items, onChange }) => {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id ?? '');
  const [search, setSearch] = useState('');
  const [tagInput, setTagInput] = useState('');

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  const selected = items.find((i) => i.id === selectedId) ?? items[0];

  const updateItem = (patch: Partial<ForgeItem>) => {
    if (!selected) return;
    onChange(items.map((i) => (i.id === selected.id ? { ...i, ...patch } : i)));
  };

  const addNew = () => {
    const id = `item_${Date.now().toString().slice(-5)}`;
    const newItem: ForgeItem = {
      id,
      name: 'New Relic',
      rarity: 'Rare',
      slot: 'Relic',
      cost: 150,
      description: 'Describe what this item does in your game.',
      tags: ['Fire'],
      stats: { attack: 10 },
    };
    onChange([...items, newItem]);
    setSelectedId(id);
  };

  const duplicate = (item: ForgeItem) => {
    const id = `${item.id}_copy_${Date.now().toString().slice(-3)}`;
    const copy: ForgeItem = {
      ...item,
      id,
      name: `${item.name} (Copy)`,
      tags: [...item.tags],
      stats: { ...item.stats },
    };
    onChange([...items, copy]);
    setSelectedId(id);
  };

  const remove = (id: string) => {
    const next = items.filter((i) => i.id !== id);
    onChange(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? '');
  };

  const addTag = () => {
    if (!selected || !tagInput.trim()) return;
    const clean = tagInput.trim();
    if (!selected.tags.includes(clean)) {
      updateItem({ tags: [...selected.tags, clean] });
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
              placeholder="Search items or tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="btn btn-primary btn-sm" onClick={addNew}>
            <Plus size={14} /> New
          </button>
        </div>

        <div className="item-list">
          {filtered.map((item) => (
            <div
              key={item.id}
              className={`list-card ${selected?.id === item.id ? 'active' : ''}`}
              onClick={() => setSelectedId(item.id)}
            >
              <div className="list-card-top">
                <span className="list-card-title">{item.name}</span>
                <span className={`badge ${RARITY_COLORS[item.rarity]}`}>{item.rarity}</span>
              </div>
              <div className="list-card-sub">
                <span>{item.slot}</span>
                <span>• {item.cost}g</span>
                {item.tags.length > 0 && <span>• {item.tags.join(', ')}</span>}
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
              <div className="row-actions">
                <button className="btn btn-ghost btn-sm" onClick={() => duplicate(selected)}>
                  <Copy size={14} /> Duplicate
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(selected.id)}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>

            <div className="grid-2">
              <label className="field">
                <span>Item ID (Unity Key)</span>
                <input
                  value={selected.id}
                  onChange={(e) => updateItem({ id: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Name</span>
                <input
                  value={selected.name}
                  onChange={(e) => updateItem({ name: e.target.value })}
                />
              </label>
              <label className="field">
                <span>Rarity</span>
                <select
                  value={selected.rarity}
                  onChange={(e) => updateItem({ rarity: e.target.value as Rarity })}
                >
                  {RARITIES.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Slot</span>
                <select
                  value={selected.slot}
                  onChange={(e) => updateItem({ slot: e.target.value as ItemSlot })}
                >
                  {SLOTS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Gold Cost</span>
                <input
                  type="number"
                  value={selected.cost}
                  onChange={(e) => updateItem({ cost: Number(e.target.value) })}
                />
              </label>
            </div>

            <label className="field">
              <span>Description</span>
              <textarea
                rows={2}
                value={selected.description}
                onChange={(e) => updateItem({ description: e.target.value })}
              />
            </label>

            <div className="section-box">
              <h3>Stat Modifiers</h3>
              <div className="grid-3">
                {(['hp', 'attack', 'defense', 'speed', 'critChance', 'critMultiplier'] as const).map(
                  (stat) => (
                    <label className="field" key={stat}>
                      <span>{stat}</span>
                      <input
                        type="number"
                        step={stat.includes('crit') ? '0.05' : '1'}
                        value={selected.stats[stat] ?? 0}
                        onChange={(e) =>
                          updateItem({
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
              <h3>Synergy Tags</h3>
              <div className="tag-row">
                {selected.tags.map((t) => (
                  <span key={t} className="tag-chip">
                    {t}
                    <button
                      onClick={() =>
                        updateItem({ tags: selected.tags.filter((x) => x !== t) })
                      }
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="inline-add">
                <input
                  placeholder="Add tag (e.g. Fire, Poison, Crit)..."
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
          <div className="empty-state">Select or create an item to edit.</div>
        )}
      </div>
    </div>
  );
};
