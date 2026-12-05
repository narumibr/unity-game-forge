import type { ForgeProject } from '../types/forge';

export type RoomType = 'Start' | 'Combat' | 'Treasure' | 'Boss';

export interface DungeonRoom {
  id: string;
  index: number;
  type: RoomType;
  x: number;     // grid X
  z: number;     // grid Z
  width: number; // grid width
  depth: number; // grid depth
  enemyIds: string[];
}

export interface DungeonCorridor {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface DungeonLayout {
  seed: number;
  gridSize: number;
  tileSize: number;
  rooms: DungeonRoom[];
  corridors: DungeonCorridor[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function overlaps(
  a: { x: number; z: number; width: number; depth: number },
  b: { x: number; z: number; width: number; depth: number },
  padding = 2
): boolean {
  return (
    a.x - padding < b.x + b.width &&
    a.x + a.width + padding > b.x &&
    a.z - padding < b.z + b.depth &&
    a.z + a.depth + padding > b.z
  );
}

export function generateDungeon(
  seed: number,
  roomCount: number,
  gridSize: number,
  project: ForgeProject
): DungeonLayout {
  const rand = mulberry32(seed);
  const rooms: DungeonRoom[] = [];
  const corridors: DungeonCorridor[] = [];

  const maxAttempts = roomCount * 25;
  for (let attempt = 0; attempt < maxAttempts && rooms.length < roomCount; attempt++) {
    const width = 4 + Math.floor(rand() * 5); // 4..8 tiles
    const depth = 4 + Math.floor(rand() * 5);
    const x = 1 + Math.floor(rand() * Math.max(2, gridSize - width - 2));
    const z = 1 + Math.floor(rand() * Math.max(2, gridSize - depth - 2));

    const candidate = { x, z, width, depth };
    if (rooms.some((r) => overlaps(r, candidate, 2))) continue;

    rooms.push({
      id: `room_${rooms.length}`,
      index: rooms.length,
      type: 'Combat',
      ...candidate,
      enemyIds: [],
    });
  }

  if (rooms.length === 0) {
    return { seed, gridSize, tileSize: 4, rooms: [], corridors: [] };
  }

  // Room 0 is Start
  rooms[0].type = 'Start';

  // Farthest room from Start is Boss
  const startCx = rooms[0].x + rooms[0].width / 2;
  const startCz = rooms[0].z + rooms[0].depth / 2;
  let bossIdx = 0;
  let maxDist = -1;

  for (let i = 1; i < rooms.length; i++) {
    const cx = rooms[i].x + rooms[i].width / 2;
    const cz = rooms[i].z + rooms[i].depth / 2;
    const d = Math.hypot(cx - startCx, cz - startCz);
    if (d > maxDist) {
      maxDist = d;
      bossIdx = i;
    }
  }
  if (bossIdx > 0) rooms[bossIdx].type = 'Boss';

  // Assign 1-2 Treasure rooms
  let treasurePlaced = 0;
  for (let i = 1; i < rooms.length && treasurePlaced < Math.max(1, Math.floor(rooms.length / 4)); i++) {
    if (rooms[i].type === 'Combat' && rand() < 0.45) {
      rooms[i].type = 'Treasure';
      treasurePlaced += 1;
    }
  }

  // Assign enemies from project catalog
  const minions = project.enemies.filter((e) => e.tier === 'Minion');
  const elites = project.enemies.filter((e) => e.tier === 'Elite');
  const bosses = project.enemies.filter((e) => e.tier === 'Boss');

  for (const r of rooms) {
    if (r.type === 'Boss') {
      const pool = bosses.length > 0 ? bosses : project.enemies;
      if (pool.length > 0) {
        r.enemyIds = [pool[Math.floor(rand() * pool.length)].id];
      }
    } else if (r.type === 'Combat') {
      const useElite = elites.length > 0 && rand() < 0.3;
      const pool = useElite ? elites : minions.length > 0 ? minions : project.enemies;
      if (pool.length > 0) {
        const count = useElite ? 1 : 1 + Math.floor(rand() * 2);
        for (let c = 0; c < count; c++) {
          r.enemyIds.push(pool[Math.floor(rand() * pool.length)].id);
        }
      }
    }
  }

  // Connect each room to its nearest already-connected room using L-shaped corridors
  for (let i = 1; i < rooms.length; i++) {
    const cur = rooms[i];
    const cx = Math.floor(cur.x + cur.width / 2);
    const cz = Math.floor(cur.z + cur.depth / 2);

    let bestIdx = 0;
    let bestDist = Infinity;
    for (let j = 0; j < i; j++) {
      const prev = rooms[j];
      const px = Math.floor(prev.x + prev.width / 2);
      const pz = Math.floor(prev.z + prev.depth / 2);
      const d = Math.hypot(cx - px, cz - pz);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = j;
      }
    }

    const target = rooms[bestIdx];
    const tx = Math.floor(target.x + target.width / 2);
    const tz = Math.floor(target.z + target.depth / 2);

    // Horizontal segment
    const minX = Math.min(cx, tx);
    const w = Math.abs(cx - tx) + 2;
    corridors.push({ x: minX, z: cz, width: w, depth: 2 });

    // Vertical segment
    const minZ = Math.min(cz, tz);
    const d = Math.abs(cz - tz) + 2;
    corridors.push({ x: tx, z: minZ, width: 2, depth: d });
  }

  return { seed, gridSize, tileSize: 4, rooms, corridors };
}
