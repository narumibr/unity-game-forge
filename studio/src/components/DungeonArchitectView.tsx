import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Dices, Download, Compass } from 'lucide-react';
import type { ForgeProject } from '../types/forge';
import { generateDungeon, type RoomType } from '../engine/dungeonGenerator';

interface Props {
  project: ForgeProject;
}

const ROOM_COLORS: Record<RoomType, number> = {
  Start: 0x22c55e,
  Combat: 0x3b82f6,
  Treasure: 0xf59e0b,
  Boss: 0xef4444,
};

export const DungeonArchitectView: React.FC<Props> = ({ project }) => {
  const [seed, setSeed] = useState<number>(1337);
  const [roomCount, setRoomCount] = useState<number>(8);
  const [gridSize, setGridSize] = useState<number>(36);
  const mountRef = useRef<HTMLDivElement>(null);

  const layout = useMemo(
    () => generateDungeon(seed, roomCount, gridSize, project),
    [seed, roomCount, gridSize, project]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 720;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b0f17);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    const centerWorld = (gridSize * layout.tileSize) / 2;
    camera.position.set(centerWorld + 45, 55, centerWorld + 45);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(centerWorld, 0, centerWorld);
    controls.enableDamping = true;
    controls.update();

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.65);
    scene.add(ambient);
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(60, 90, 40);
    scene.add(dirLight);

    // Subtle ground grid
    const gridHelper = new THREE.GridHelper(
      gridSize * layout.tileSize,
      gridSize,
      0x1f2937,
      0x161d29
    );
    gridHelper.position.set(centerWorld, -0.3, centerWorld);
    scene.add(gridHelper);

    const disposables: Array<{ dispose: () => void }> = [];

    // Corridors
    const corridorMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.8 });
    disposables.push(corridorMat);

    for (const c of layout.corridors) {
      const geo = new THREE.BoxGeometry(
        c.width * layout.tileSize,
        0.35,
        c.depth * layout.tileSize
      );
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, corridorMat);
      mesh.position.set(
        (c.x + c.width / 2) * layout.tileSize,
        -0.1,
        (c.z + c.depth / 2) * layout.tileSize
      );
      scene.add(mesh);
    }

    // Rooms & Enemy Spawn Markers
    const enemyGeo = new THREE.CapsuleGeometry(0.55, 1.1, 4, 8);
    const enemyMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.4 });
    disposables.push(enemyGeo, enemyMat);

    for (const r of layout.rooms) {
      const geo = new THREE.BoxGeometry(
        r.width * layout.tileSize,
        0.5,
        r.depth * layout.tileSize
      );
      const mat = new THREE.MeshStandardMaterial({
        color: ROOM_COLORS[r.type],
        roughness: 0.65,
      });
      disposables.push(geo, mat);

      const mesh = new THREE.Mesh(geo, mat);
      const cx = (r.x + r.width / 2) * layout.tileSize;
      const cz = (r.z + r.depth / 2) * layout.tileSize;
      mesh.position.set(cx, 0, cz);
      scene.add(mesh);

      // Enemy spawn capsules
      r.enemyIds.forEach((_, idx) => {
        const marker = new THREE.Mesh(enemyGeo, enemyMat);
        const offset = (idx - (r.enemyIds.length - 1) / 2) * 2.2;
        marker.position.set(cx + offset, 1.2, cz);
        scene.add(marker);
      });
    }

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, [layout, gridSize]);

  const downloadDungeonJson = () => {
    const blob = new Blob([JSON.stringify(layout, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dungeon-seed-${layout.seed}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="dungeon-layout">
      <div className="dungeon-sidebar">
        <div className="section-box">
          <h3>
            <Compass size={14} /> 3D Dungeon Parameters
          </h3>
          <div className="form-stack">
            <label className="field">
              <span>Seed</span>
              <div className="inline-add">
                <input
                  type="number"
                  value={seed}
                  onChange={(e) => setSeed(Number(e.target.value))}
                />
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSeed(Math.floor(Math.random() * 99999))}
                  title="Random Seed"
                >
                  <Dices size={14} />
                </button>
              </div>
            </label>

            <label className="field">
              <span>Target Rooms ({roomCount})</span>
              <input
                type="range"
                min={4}
                max={18}
                value={roomCount}
                onChange={(e) => setRoomCount(Number(e.target.value))}
              />
            </label>

            <label className="field">
              <span>Grid Size ({gridSize}×{gridSize})</span>
              <input
                type="range"
                min={24}
                max={60}
                step={4}
                value={gridSize}
                onChange={(e) => setGridSize(Number(e.target.value))}
              />
            </label>

            <button className="btn btn-primary" onClick={downloadDungeonJson}>
              <Download size={15} /> Export Dungeon JSON (Unity)
            </button>
          </div>
        </div>

        <div className="section-box">
          <h3>Legend</h3>
          <div className="legend-grid">
            <span><i className="dot dot-start" /> Start</span>
            <span><i className="dot dot-combat" /> Combat</span>
            <span><i className="dot dot-treasure" /> Treasure</span>
            <span><i className="dot dot-boss" /> Boss</span>
          </div>
        </div>

        <div className="section-box">
          <h3>Generated Rooms ({layout.rooms.length})</h3>
          <div className="room-list">
            {layout.rooms.map((r) => (
              <div key={r.id} className="room-item">
                <b>Room {r.index}</b> ({r.type}) — {r.width}×{r.depth}
                {r.enemyIds.length > 0 && (
                  <div className="muted">
                    Enemies: {r.enemyIds.map((id) => project.enemies.find((e) => e.id === id)?.name ?? id).join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dungeon-canvas-wrap">
        <div className="canvas-hint">
          Drag to orbit • Scroll to zoom • Right-drag to pan • Seed #{layout.seed}
        </div>
        <div ref={mountRef} className="three-canvas-host" />
      </div>
    </div>
  );
};
