import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEFAULT_PROJECT } from '../src/data/defaultProject.ts';
import { generateDungeon } from '../src/engine/dungeonGenerator.ts';
import { normalizeForUnity } from '../src/engine/unityExport.ts';

interface CSharpField {
  name: string;
  type: string;
  isList: boolean;
}

type CSharpSchema = Map<string, Map<string, CSharpField>>;

const REQUIRED_STAT_FIELDS = [
  'hp',
  'attack',
  'defense',
  'speed',
  'critChance',
  'critMultiplier',
];

const PRIMITIVE_TYPES = new Set(['string', 'int', 'float', 'bool', 'double', 'long']);

export function parseCSharpClasses(csSource: string): CSharpSchema {
  const schema: CSharpSchema = new Map();
  const classRegex = /public\s+class\s+(\w+)(?:\s*:\s*[\w.]+)?\s*\{/g;

  let match: RegExpExecArray | null;
  while ((match = classRegex.exec(csSource)) !== null) {
    const className = match[1];
    const bodyStart = match.index + match[0].length;
    let depth = 1;
    let pos = bodyStart;
    while (pos < csSource.length && depth > 0) {
      if (csSource[pos] === '{') depth++;
      else if (csSource[pos] === '}') depth--;
      pos++;
    }
    const body = csSource.slice(bodyStart, pos - 1);
    const fields = new Map<string, CSharpField>();

    for (const rawLine of body.split(/\r?\n/)) {
      const line = rawLine.replace(/\/\/.*$/, '').trim();
      if (!line.startsWith('public ') || line.includes('=>')) {
        continue;
      }
      const declPart = line.split('=')[0].replace(/;$/, '').trim();
      if (declPart.includes('(')) {
        continue; // method signature
      }
      const listMatch = declPart.match(/^public\s+List<(\w+)>\s+(\w+)$/);
      if (listMatch) {
        fields.set(listMatch[2], { name: listMatch[2], type: listMatch[1], isList: true });
        continue;
      }
      const fieldMatch = declPart.match(/^public\s+(\w+)\s+(\w+)$/);
      if (fieldMatch && fieldMatch[1] !== 'event' && fieldMatch[1] !== 'static' && fieldMatch[1] !== 'const') {
        fields.set(fieldMatch[2], { name: fieldMatch[2], type: fieldMatch[1], isList: false });
      }
    }

    schema.set(className, fields);
  }

  return schema;
}

export function validateAgainstCSharp(
  value: unknown,
  className: string,
  schema: CSharpSchema,
  jsonPath = className
): string[] {
  const errors: string[] = [];
  const fields = schema.get(className);
  if (!fields) {
    errors.push(`${jsonPath}: C# class '${className}' not found in schema.`);
    return errors;
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    errors.push(`${jsonPath}: expected object matching C# class '${className}'.`);
    return errors;
  }

  const record = value as Record<string, unknown>;

  if (className === 'StatBlock') {
    for (const req of REQUIRED_STAT_FIELDS) {
      if (!(req in record) || typeof record[req] !== 'number' || Number.isNaN(record[req] as number)) {
        errors.push(`${jsonPath}.${req}: missing or non-numeric StatBlock field (parity requirement).`);
      }
    }
  }

  for (const key of Object.keys(record)) {
    const field = fields.get(key);
    if (!field) {
      errors.push(
        `${jsonPath}.${key}: unknown field — not declared as public field on C# '${className}' (would be silently dropped by JsonUtility).`
      );
      continue;
    }

    const propVal = record[key];
    if (propVal === undefined || propVal === null) {
      errors.push(`${jsonPath}.${key}: undefined/null value is not allowed in normalized Unity JSON.`);
      continue;
    }

    if (field.isList) {
      if (!Array.isArray(propVal)) {
        errors.push(`${jsonPath}.${key}: expected Array for C# List<${field.type}>.`);
        continue;
      }
      if (!PRIMITIVE_TYPES.has(field.type)) {
        propVal.forEach((elem, idx) => {
          errors.push(
            ...validateAgainstCSharp(elem, field.type, schema, `${jsonPath}.${key}[${idx}]`)
          );
        });
      }
    } else if (!PRIMITIVE_TYPES.has(field.type)) {
      errors.push(...validateAgainstCSharp(propVal, field.type, schema, `${jsonPath}.${key}`));
    }
  }

  return errors;
}

function main() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(__dirname, '..', '..');
  const modelsPath = path.join(repoRoot, 'unity-package', 'Scripts', 'GameForgeModels.cs');
  const dungeonBuilderPath = path.join(
    repoRoot,
    'unity-package',
    'Scripts',
    'GameForgeDungeonBuilder.cs'
  );
  const outDir = path.join(repoRoot, 'unity-package', 'Data');

  const combinedCs =
    fs.readFileSync(modelsPath, 'utf8') + '\n' + fs.readFileSync(dungeonBuilderPath, 'utf8');
  const schema = parseCSharpClasses(combinedCs);

  // Deterministic timestamp derived from project version unless overridden
  const normalizedProject = normalizeForUnity(DEFAULT_PROJECT, '2026-12-04T00:00:00.000Z');
  const dungeonLayout = generateDungeon(1337, 8, 36, DEFAULT_PROJECT);

  const verifyFileArg = process.argv.find((arg) => arg.startsWith('--verify-file='));
  if (verifyFileArg) {
    const targetPath = path.resolve(process.cwd(), verifyFileArg.slice('--verify-file='.length));
    const raw = JSON.parse(fs.readFileSync(targetPath, 'utf8'));
    const errs = validateAgainstCSharp(raw, 'ForgeProjectData', schema, 'ForgeProjectData');
    if (errs.length > 0) {
      console.error(`[export:unity] Schema validation FAILED for ${targetPath}:`);
      for (const e of errs) console.error(`  - ${e}`);
      process.exit(1);
    }
    console.log(`[export:unity] Schema validation OK for ${targetPath}.`);
    return;
  }

  const projectErrors = validateAgainstCSharp(
    normalizedProject,
    'ForgeProjectData',
    schema,
    'ForgeProjectData'
  );
  const dungeonErrors = validateAgainstCSharp(
    dungeonLayout,
    'DungeonLayoutData',
    schema,
    'DungeonLayoutData'
  );
  const allErrors = [...projectErrors, ...dungeonErrors];

  if (allErrors.length > 0) {
    console.error('[export:unity] Schema contract validation FAILED:');
    for (const err of allErrors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  fs.mkdirSync(outDir, { recursive: true });
  const dataOutPath = path.join(outDir, 'gameforge-data.json');
  const dungeonOutPath = path.join(outDir, 'dungeon-seed.json');

  fs.writeFileSync(dataOutPath, JSON.stringify(normalizedProject, null, 2) + '\n', 'utf8');
  fs.writeFileSync(dungeonOutPath, JSON.stringify(dungeonLayout, null, 2) + '\n', 'utf8');

  console.log(
    `[export:unity] OK — Schema validated against C# models (${schema.size} classes).`
  );
  console.log(
    `  -> ${path.relative(repoRoot, dataOutPath)} (${normalizedProject.items.length} items, ${normalizedProject.skills.length} skills, ${normalizedProject.enemies.length} enemies, ${normalizedProject.synergies.length} synergies, hero '${normalizedProject.heroPreset.name}', ${normalizedProject.dialogues.length} dialogues, ${normalizedProject.quests.length} quests)`
  );
  console.log(
    `  -> ${path.relative(repoRoot, dungeonOutPath)} (seed ${dungeonLayout.seed}: ${dungeonLayout.rooms.length} rooms, ${dungeonLayout.corridors.length} corridors)`
  );
}

main();
