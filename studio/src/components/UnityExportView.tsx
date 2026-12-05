import React, { useState } from 'react';
import { Download, Copy, Check, FileCode2 } from 'lucide-react';
import type { ForgeProject } from '../types/forge';
import { generateUnityJson } from '../engine/unityExport';
import { UNITY_SCRIPTS_CATALOG } from '../engine/unityScriptsCatalog';

interface Props {
  project: ForgeProject;
}

export const UnityExportView: React.FC<Props> = ({ project }) => {
  const [tab, setTab] = useState<string>('json');
  const [copied, setCopied] = useState(false);

  const jsonContent = generateUnityJson(project);
  const activeScript = UNITY_SCRIPTS_CATALOG.find((s) => s.id === tab);

  const activeContent = activeScript ? activeScript.content : jsonContent;
  const activeFilename = activeScript ? activeScript.filename : 'gameforge-data.json';
  const activeUnityPath = activeScript
    ? activeScript.unityPath
    : 'Assets/GameForge/Data/gameforge-data.json';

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
        <h3>How to Connect to Unity (Single Source of Truth)</h3>
        <ol className="steps-list">
          <li>
            Place the runtime scripts into <code>Assets/GameForge/Scripts/</code> and{' '}
            <code>GameForgeImporter.cs</code> into <code>Assets/GameForge/Editor/</code> (loaded
            live from <code>unity-package/</code>).
          </li>
          <li>
            Export <code>gameforge-data.json</code> (and <code>dungeon-seed.json</code> from Dungeon
            3D or via <code>npm.cmd run export:unity</code>) into{' '}
            <code>Assets/GameForge/Data/</code>.
          </li>
          <li>
            In Unity, run <b>Tools → GameForge → Import Bundled Data</b> (creates{' '}
            <code>Assets/GameForge/Data/GameForgeDatabase.asset</code>) and{' '}
            <b>Tools → GameForge → Build Dungeon In Scene</b> to generate the playable 3D dungeon!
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
          {UNITY_SCRIPTS_CATALOG.map((script) => (
            <button
              key={script.id}
              className={`btn btn-sm ${tab === script.id ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setTab(script.id)}
            >
              {script.filename}
            </button>
          ))}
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

      <div className="muted" style={{ fontSize: '0.82rem', marginBottom: '0.35rem' }}>
        Unity target path: <code>{activeUnityPath}</code>
      </div>

      <pre className="code-viewer">{activeContent}</pre>
    </div>
  );
};
