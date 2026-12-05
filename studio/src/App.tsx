import React, { useEffect, useRef, useState } from 'react';
import {
  Sword,
  Zap,
  Skull,
  Sparkles,
  BarChart3,
  Box,
  Upload,
  RotateCcw,
  Compass,
  MessageSquare,
  Layout,
} from 'lucide-react';
import { DEFAULT_PROJECT } from './data/defaultProject';
import type { ForgeProject } from './types/forge';
import { ItemsEditor } from './components/ItemsEditor';
import { SkillsEditor } from './components/SkillsEditor';
import { EnemiesEditor } from './components/EnemiesEditor';
import { SynergiesEditor } from './components/SynergiesEditor';
import { CombatSimView } from './components/CombatSimView';
import { DungeonArchitectView } from './components/DungeonArchitectView';
import { DialogueQuestView } from './components/DialogueQuestView';
import { UiLayoutForgeView } from './components/UiLayoutForgeView';
import { UnityExportView } from './components/UnityExportView';

type TabKey =
  | 'items'
  | 'skills'
  | 'enemies'
  | 'synergies'
  | 'simulator'
  | 'dungeon'
  | 'dialogue'
  | 'uilayout'
  | 'unity';

const STORAGE_KEY = 'unity_game_forge_project_v1';

export function App() {
  const [project, setProject] = useState<ForgeProject>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as ForgeProject;
    } catch {
      // ignore parse errors
    }
    return DEFAULT_PROJECT;
  });

  const [tab, setTab] = useState<TabKey>('simulator');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    } catch {
      // ignore storage quota errors
    }
  }, [project]);

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ForgeProject;
        if (parsed.items && parsed.skills && parsed.enemies) {
          setProject(parsed);
        }
      } catch {
        alert('Invalid GameForge JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetStarter = () => {
    if (confirm('Reset project to the Ashbound Chronicles starter dataset?')) {
      setProject(DEFAULT_PROJECT);
    }
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">⚒️</div>
          <div>
            <div className="brand-title">Unity Game Forge</div>
            <input
              className="project-name-input"
              value={project.projectName}
              onChange={(e) =>
                setProject({ ...project, projectName: e.target.value })
              }
            />
          </div>
        </div>

        <nav className="nav-tabs">
          <button
            className={`nav-tab ${tab === 'items' ? 'active' : ''}`}
            onClick={() => setTab('items')}
          >
            <Sword size={15} /> Items ({project.items.length})
          </button>
          <button
            className={`nav-tab ${tab === 'skills' ? 'active' : ''}`}
            onClick={() => setTab('skills')}
          >
            <Zap size={15} /> Skills ({project.skills.length})
          </button>
          <button
            className={`nav-tab ${tab === 'enemies' ? 'active' : ''}`}
            onClick={() => setTab('enemies')}
          >
            <Skull size={15} /> Enemies ({project.enemies.length})
          </button>
          <button
            className={`nav-tab ${tab === 'synergies' ? 'active' : ''}`}
            onClick={() => setTab('synergies')}
          >
            <Sparkles size={15} /> Synergies ({project.synergies.length})
          </button>
          <button
            className={`nav-tab ${tab === 'simulator' ? 'active' : ''}`}
            onClick={() => setTab('simulator')}
          >
            <BarChart3 size={15} /> Combat Lab
          </button>
          <button
            className={`nav-tab ${tab === 'dungeon' ? 'active' : ''}`}
            onClick={() => setTab('dungeon')}
          >
            <Compass size={15} /> Dungeon 3D
          </button>
          <button
            className={`nav-tab ${tab === 'dialogue' ? 'active' : ''}`}
            onClick={() => setTab('dialogue')}
          >
            <MessageSquare size={15} /> Quests &amp; Dialogue
          </button>
          <button
            className={`nav-tab ${tab === 'uilayout' ? 'active' : ''}`}
            onClick={() => setTab('uilayout')}
          >
            <Layout size={15} /> UI Layout
          </button>
          <button
            className={`nav-tab ${tab === 'unity' ? 'active' : ''}`}
            onClick={() => setTab('unity')}
          >
            <Box size={15} /> Unity Bridge
          </button>
        </nav>

        <div className="topbar-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: 'none' }}
            onChange={handleImportJson}
          />
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => fileInputRef.current?.click()}
            title="Import JSON"
          >
            <Upload size={14} /> Import
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={resetStarter}
            title="Reset to starter data"
          >
            <RotateCcw size={14} /> Reset
          </button>
        </div>
      </header>

      <main className="main-content">
        {tab === 'items' && (
          <ItemsEditor
            items={project.items}
            onChange={(items) => setProject({ ...project, items })}
          />
        )}
        {tab === 'skills' && (
          <SkillsEditor
            skills={project.skills}
            onChange={(skills) => setProject({ ...project, skills })}
          />
        )}
        {tab === 'enemies' && (
          <EnemiesEditor
            enemies={project.enemies}
            skills={project.skills}
            items={project.items}
            onChange={(enemies) => setProject({ ...project, enemies })}
          />
        )}
        {tab === 'synergies' && (
          <SynergiesEditor
            synergies={project.synergies}
            onChange={(synergies) => setProject({ ...project, synergies })}
          />
        )}
        {tab === 'simulator' && (
          <CombatSimView
            project={project}
            onHeroChange={(heroPreset) => setProject({ ...project, heroPreset })}
          />
        )}
        {tab === 'dungeon' && <DungeonArchitectView project={project} />}
        {tab === 'dialogue' && (
          <DialogueQuestView
            project={project}
            onUpdateDialogues={(dialogues) => setProject({ ...project, dialogues })}
            onUpdateQuests={(quests) => setProject({ ...project, quests })}
          />
        )}
        {tab === 'uilayout' && (
          <UiLayoutForgeView
            project={project}
            onUpdateUiLayout={(uiLayout) => setProject({ ...project, uiLayout })}
          />
        )}
        {tab === 'unity' && <UnityExportView project={project} />}
      </main>
    </div>
  );
}

export default App;
