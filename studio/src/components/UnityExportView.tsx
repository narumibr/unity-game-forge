import React, { useState } from 'react';
import { Download, Copy, Check, FileCode2 } from 'lucide-react';
import type { ForgeProject } from '../types/forge';
import {
  generateUnityJson,
  UNITY_COMBAT_CS,
  UNITY_IMPORTER_CS,
  UNITY_MODELS_CS,
} from '../engine/unityExport';

interface Props {
  project: ForgeProject;
}

type CodeTab = 'json' | 'models' | 'importer' | 'combat';

export const UnityExportView: React.FC<Props> = ({ project }) => {
  const [tab, setTab] = useState<CodeTab>('json');
  const [copied, setCopied] = useState(false);

  const jsonContent = generateUnityJson(project);

  const activeContent =
    tab === 'json'
      ? jsonContent
      : tab === 'models'
      ? UNITY_MODELS_CS
      : tab === 'importer'
      ? UNITY_IMPORTER_CS
      : UNITY_COMBAT_CS;

  const activeFilename =
    tab === 'json'
      ? 'gameforge-data.json'
      : tab === 'models'
      ? 'GameForgeModels.cs'
      : tab === 'importer'
      ? 'GameForgeImporter.cs'
      : 'GameForgeCombat.cs';

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyContent = async () => {
    await navigator.clipboard.writeText(activeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="export-layout">
      <div className="section-box">
        <h3>How to Connect to Unity (3 Steps)</h3>
        <ol className="steps-list">
          <li>
            Drop <code>GameForgeModels.cs</code> and <code>GameForgeCombat.cs</code> into{' '}
            <code>Assets/Scripts/GameForge/</code>.
          </li>
          <li>
            Drop <code>GameForgeImporter.cs</code> into{' '}
            <code>Assets/Editor/GameForgeImporter.cs</code>.
          </li>
          <li>
            Download <code>gameforge-data.json</code> and in Unity click{' '}
            <b>Tools → GameForge → Import JSON Database</b>. All your Items, Skills, Enemies &amp;
            Synergies will be populated into <code>Assets/GameForgeData/GameForgeDatabase.asset</code>!
          </li>
        </ol>
      </div>

      <div className="export-toolbar">
        <div className="subtabs">
          <button
            className={`btn btn-sm ${tab === 'json' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('json')}
          >
            <FileCode2 size={14} /> gameforge-data.json
          </button>
          <button
            className={`btn btn-sm ${tab === 'models' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('models')}
          >
            GameForgeModels.cs
          </button>
          <button
            className={`btn btn-sm ${tab === 'importer' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('importer')}
          >
            GameForgeImporter.cs
          </button>
          <button
            className={`btn btn-sm ${tab === 'combat' ? 'btn-primary' : 'btn-ghost'}`}
            onClick={() => setTab('combat')}
          >
            GameForgeCombat.cs
          </button>
        </div>

        <div className="row-actions">
          <button className="btn btn-secondary btn-sm" onClick={copyContent}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => downloadFile(activeContent, activeFilename)}
          >
            <Download size={14} /> Download {activeFilename}
          </button>
        </div>
      </div>

      <pre className="code-viewer">{activeContent}</pre>
    </div>
  );
};
