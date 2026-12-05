import React, { useState } from 'react';
import { MessageSquare, ScrollText, Plus, Trash2, Play, RotateCcw } from 'lucide-react';
import type {
  DialogueChoice,
  DialogueNode,
  ForgeDialogue,
  ForgeProject,
  ForgeQuest,
} from '../types/forge';

interface Props {
  project: ForgeProject;
  onUpdateDialogues: (dialogues: ForgeDialogue[]) => void;
  onUpdateQuests: (quests: ForgeQuest[]) => void;
}

export const DialogueQuestView: React.FC<Props> = ({
  project,
  onUpdateDialogues,
  onUpdateQuests,
}) => {
  const dialogues = project.dialogues ?? [];
  const quests = project.quests ?? [];

  const [subMode, setSubMode] = useState<'dialogues' | 'quests'>('dialogues');
  const [selectedDlgId, setSelectedDlgId] = useState<string>(dialogues[0]?.id ?? '');
  const [selectedQuestId, setSelectedQuestId] = useState<string>(quests[0]?.id ?? '');

  // Playtest state
  const [simNodeId, setSimNodeId] = useState<string | null>(null);
  const [simEvents, setSimEvents] = useState<string[]>([]);

  const selectedDlg = dialogues.find((d) => d.id === selectedDlgId) ?? dialogues[0];
  const selectedQuest = quests.find((q) => q.id === selectedQuestId) ?? quests[0];

  const updateDlg = (patch: Partial<ForgeDialogue>) => {
    if (!selectedDlg) return;
    onUpdateDialogues(
      dialogues.map((d) => (d.id === selectedDlg.id ? { ...d, ...patch } : d))
    );
  };

  const addDialogue = () => {
    const id = `dlg_${Date.now().toString().slice(-4)}`;
    const next: ForgeDialogue = {
      id,
      title: 'New NPC Encounter',
      npcName: 'Mysterious Merchant',
      startNodeId: 'node_1',
      nodes: [
        {
          id: 'node_1',
          speaker: 'Mysterious Merchant',
          text: 'Care to trade before entering the depths?',
          choices: [
            { id: 'c_1', text: 'Show me your wares.', nextNodeId: '' },
          ],
        },
      ],
    };
    onUpdateDialogues([...dialogues, next]);
    setSelectedDlgId(id);
    setSimNodeId(null);
  };

  const addNode = () => {
    if (!selectedDlg) return;
    const nodeId = `node_${selectedDlg.nodes.length + 1}`;
    const nextNode: DialogueNode = {
      id: nodeId,
      speaker: selectedDlg.npcName,
      text: 'New dialogue line...',
      choices: [{ id: `c_${Date.now().toString().slice(-3)}`, text: 'Continue', nextNodeId: '' }],
    };
    updateDlg({ nodes: [...selectedDlg.nodes, nextNode] });
  };

  const updateNode = (nodeId: string, patch: Partial<DialogueNode>) => {
    if (!selectedDlg) return;
    updateDlg({
      nodes: selectedDlg.nodes.map((n) => (n.id === nodeId ? { ...n, ...patch } : n)),
    });
  };

  const addChoice = (nodeId: string) => {
    if (!selectedDlg) return;
    const node = selectedDlg.nodes.find((n) => n.id === nodeId);
    if (!node) return;
    const choice: DialogueChoice = {
      id: `ch_${Date.now().toString().slice(-4)}`,
      text: 'New response...',
      nextNodeId: '',
    };
    updateNode(nodeId, { choices: [...node.choices, choice] });
  };

  const startPlaytest = () => {
    if (!selectedDlg) return;
    setSimNodeId(selectedDlg.startNodeId);
    setSimEvents([`Started "${selectedDlg.title}" with ${selectedDlg.npcName}.`]);
  };

  const pickChoice = (ch: DialogueChoice) => {
    const logs = [`Player: "${ch.text}"`];
    if (ch.startQuestId) {
      const q = quests.find((x) => x.id === ch.startQuestId);
      logs.push(`Quest Started: ${q ? q.title : ch.startQuestId}`);
    }
    if (ch.grantXp) logs.push(`Gained +${ch.grantXp} XP`);
    if (ch.grantItemId) {
      const it = project.items.find((x) => x.id === ch.grantItemId);
      logs.push(`Received Item: ${it ? it.name : ch.grantItemId}`);
    }
    setSimEvents((prev) => [...prev, ...logs]);
    setSimNodeId(ch.nextNodeId ? ch.nextNodeId : '__END__');
  };

  const addQuest = () => {
    const id = `quest_${Date.now().toString().slice(-4)}`;
    const next: ForgeQuest = {
      id,
      title: 'New Bounty',
      giverNpc: 'Elder Varn',
      description: 'Hunt down the dungeon threat.',
      targetEnemyId: project.enemies[0]?.id ?? '',
      targetCount: 1,
      rewardXp: 150,
      rewardGold: 75,
      rewardItemId: '',
    };
    onUpdateQuests([...quests, next]);
    setSelectedQuestId(id);
  };

  const updateQuest = (patch: Partial<ForgeQuest>) => {
    if (!selectedQuest) return;
    onUpdateQuests(
      quests.map((q) => (q.id === selectedQuest.id ? { ...q, ...patch } : q))
    );
  };

  const activeSimNode =
    selectedDlg && simNodeId && simNodeId !== '__END__'
      ? selectedDlg.nodes.find((n) => n.id === simNodeId)
      : null;

  return (
    <div className="form-stack">
      <div className="mode-bar">
        <button
          className={`btn btn-sm ${subMode === 'dialogues' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setSubMode('dialogues')}
        >
          <MessageSquare size={14} /> Dialogues ({dialogues.length})
        </button>
        <button
          className={`btn btn-sm ${subMode === 'quests' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setSubMode('quests')}
        >
          <ScrollText size={14} /> Quests ({quests.length})
        </button>
      </div>

      {subMode === 'dialogues' ? (
        <div className="split-layout">
          <div className="list-pane">
            <div className="pane-header">
              <span className="pane-title">Dialogues</span>
              <button className="btn btn-primary btn-sm" onClick={addDialogue}>
                <Plus size={14} /> New
              </button>
            </div>
            <div className="item-list">
              {dialogues.map((d) => (
                <div
                  key={d.id}
                  className={`list-card ${selectedDlg?.id === d.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedDlgId(d.id);
                    setSimNodeId(null);
                  }}
                >
                  <div className="list-card-top">
                    <span className="list-card-title">{d.title}</span>
                    <span className="badge badge-rare">{d.nodes.length} nodes</span>
                  </div>
                  <div className="list-card-sub">NPC: {d.npcName}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-pane">
            {selectedDlg ? (
              <div className="form-stack">
                <div className="detail-header">
                  <div>
                    <h2>{selectedDlg.title}</h2>
                    <code className="id-pill">{selectedDlg.id}</code>
                  </div>
                  <div className="row-actions">
                    <button className="btn btn-primary btn-sm" onClick={startPlaytest}>
                      <Play size={14} /> Playtest Conversation
                    </button>
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={() => {
                        const next = dialogues.filter((d) => d.id !== selectedDlg.id);
                        onUpdateDialogues(next);
                        setSelectedDlgId(next[0]?.id ?? '');
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {simNodeId && (
                  <div className="section-box playtest-box">
                    <div className="section-head">
                      <h3>Interactive Dialogue Simulator</h3>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={startPlaytest}
                      >
                        <RotateCcw size={13} /> Restart
                      </button>
                    </div>

                    {activeSimNode ? (
                      <div className="sim-dialogue-card">
                        <div className="sim-speaker">{activeSimNode.speaker}</div>
                        <p className="sim-text">{activeSimNode.text}</p>
                        <div className="sim-choices">
                          {activeSimNode.choices.map((ch) => {
                            const missingItem =
                              ch.requiredItemId &&
                              !project.heroPreset.equippedItemIds.includes(ch.requiredItemId);
                            return (
                              <button
                                key={ch.id}
                                className="btn btn-secondary btn-sm sim-choice-btn"
                                disabled={Boolean(missingItem)}
                                onClick={() => pickChoice(ch)}
                              >
                                {ch.text}
                                {missingItem ? ' (Requires item in Hero loadout)' : ''}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="muted">Conversation ended.</div>
                    )}

                    <div className="combat-log" style={{ marginTop: 10 }}>
                      {simEvents.map((ev, i) => (
                        <div key={i} className="log-line log-system">
                          <span>{ev}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid-3">
                  <label className="field">
                    <span>Title</span>
                    <input
                      value={selectedDlg.title}
                      onChange={(e) => updateDlg({ title: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>NPC Name</span>
                    <input
                      value={selectedDlg.npcName}
                      onChange={(e) => updateDlg({ npcName: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Start Node</span>
                    <select
                      value={selectedDlg.startNodeId}
                      onChange={(e) => updateDlg({ startNodeId: e.target.value })}
                    >
                      {selectedDlg.nodes.map((n) => (
                        <option key={n.id} value={n.id}>
                          {n.id}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="section-head">
                  <h3>Dialogue Nodes ({selectedDlg.nodes.length})</h3>
                  <button className="btn btn-secondary btn-sm" onClick={addNode}>
                    <Plus size={14} /> Add Node
                  </button>
                </div>

                {selectedDlg.nodes.map((node) => (
                  <div key={node.id} className="section-box">
                    <div className="section-head">
                      <code className="id-pill">{node.id}</code>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => addChoice(node.id)}
                      >
                        <Plus size={13} /> Add Choice
                      </button>
                    </div>
                    <div className="grid-2" style={{ marginBottom: 8 }}>
                      <label className="field">
                        <span>Speaker</span>
                        <input
                          value={node.speaker}
                          onChange={(e) => updateNode(node.id, { speaker: e.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Line</span>
                        <input
                          value={node.text}
                          onChange={(e) => updateNode(node.id, { text: e.target.value })}
                        />
                      </label>
                    </div>

                    <div className="form-stack">
                      {node.choices.map((ch, idx) => (
                        <div key={ch.id} className="choice-edit-row">
                          <input
                            placeholder="Choice text..."
                            value={ch.text}
                            onChange={(e) => {
                              const nextChoices = [...node.choices];
                              nextChoices[idx] = { ...ch, text: e.target.value };
                              updateNode(node.id, { choices: nextChoices });
                            }}
                          />
                          <select
                            value={ch.nextNodeId}
                            onChange={(e) => {
                              const nextChoices = [...node.choices];
                              nextChoices[idx] = { ...ch, nextNodeId: e.target.value };
                              updateNode(node.id, { choices: nextChoices });
                            }}
                          >
                            <option value="">[End Conversation]</option>
                            {selectedDlg.nodes.map((target) => (
                              <option key={target.id} value={target.id}>
                                → {target.id}
                              </option>
                            ))}
                          </select>
                          <select
                            value={ch.startQuestId ?? ''}
                            onChange={(e) => {
                              const nextChoices = [...node.choices];
                              nextChoices[idx] = {
                                ...ch,
                                startQuestId: e.target.value || undefined,
                              };
                              updateNode(node.id, { choices: nextChoices });
                            }}
                          >
                            <option value="">No Quest</option>
                            {quests.map((q) => (
                              <option key={q.id} value={q.id}>
                                Start: {q.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">Select or create a dialogue.</div>
            )}
          </div>
        </div>
      ) : (
        <div className="split-layout">
          <div className="list-pane">
            <div className="pane-header">
              <span className="pane-title">Quests</span>
              <button className="btn btn-primary btn-sm" onClick={addQuest}>
                <Plus size={14} /> New
              </button>
            </div>
            <div className="item-list">
              {quests.map((q) => (
                <div
                  key={q.id}
                  className={`list-card ${selectedQuest?.id === q.id ? 'active' : ''}`}
                  onClick={() => setSelectedQuestId(q.id)}
                >
                  <div className="list-card-top">
                    <span className="list-card-title">{q.title}</span>
                    <span className="badge badge-uncommon">{q.rewardXp} XP</span>
                  </div>
                  <div className="list-card-sub">
                    Giver: {q.giverNpc} • {q.rewardGold}g
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="detail-pane">
            {selectedQuest ? (
              <div className="form-stack">
                <div className="detail-header">
                  <div>
                    <h2>{selectedQuest.title}</h2>
                    <code className="id-pill">{selectedQuest.id}</code>
                  </div>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => {
                      const next = quests.filter((q) => q.id !== selectedQuest.id);
                      onUpdateQuests(next);
                      setSelectedQuestId(next[0]?.id ?? '');
                    }}
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>

                <div className="grid-2">
                  <label className="field">
                    <span>Title</span>
                    <input
                      value={selectedQuest.title}
                      onChange={(e) => updateQuest({ title: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Giver NPC</span>
                    <input
                      value={selectedQuest.giverNpc}
                      onChange={(e) => updateQuest({ giverNpc: e.target.value })}
                    />
                  </label>
                  <label className="field">
                    <span>Target Enemy</span>
                    <select
                      value={selectedQuest.targetEnemyId ?? ''}
                      onChange={(e) =>
                        updateQuest({ targetEnemyId: e.target.value || undefined })
                      }
                    >
                      <option value="">None</option>
                      {project.enemies.map((en) => (
                        <option key={en.id} value={en.id}>
                          {en.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="field">
                    <span>Target Count</span>
                    <input
                      type="number"
                      min={1}
                      value={selectedQuest.targetCount}
                      onChange={(e) => updateQuest({ targetCount: Number(e.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span>Reward XP</span>
                    <input
                      type="number"
                      value={selectedQuest.rewardXp}
                      onChange={(e) => updateQuest({ rewardXp: Number(e.target.value) })}
                    />
                  </label>
                  <label className="field">
                    <span>Reward Gold</span>
                    <input
                      type="number"
                      value={selectedQuest.rewardGold}
                      onChange={(e) => updateQuest({ rewardGold: Number(e.target.value) })}
                    />
                  </label>
                </div>

                <label className="field">
                  <span>Reward Item</span>
                  <select
                    value={selectedQuest.rewardItemId ?? ''}
                    onChange={(e) =>
                      updateQuest({ rewardItemId: e.target.value || undefined })
                    }
                  >
                    <option value="">None</option>
                    {project.items.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name} ({it.rarity})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Description</span>
                  <textarea
                    rows={2}
                    value={selectedQuest.description}
                    onChange={(e) => updateQuest({ description: e.target.value })}
                  />
                </label>
              </div>
            ) : (
              <div className="empty-state">Select or create a quest.</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
