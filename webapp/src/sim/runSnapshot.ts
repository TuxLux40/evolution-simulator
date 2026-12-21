// A saved run is a versioned JSON document the learner keeps on their own
// computer. It is the whole world at one moment: settings, creatures, brains,
// walls, ground, scent, and both random streams. Loading it rebuilds that
// moment. It is not an account and it is not sent anywhere.

import type { Compass, Coord } from './geometry';
import { createWiringFromGenome, type Gene } from './genome';
import { GPU_MAX_NEURONS } from './gpuFeedForward';
import type { TerrainCell } from './grid';
import { BarrierType, Challenge, TerrainType, type BarrierType as BarrierKind, type Challenge as ChallengeKind, type ComputeBackend, type SimParams, type TerrainType as TerrainKind } from './params';

export const RUN_SNAPSHOT_SCHEMA = 'evolution-sim-run';
export const RUN_SNAPSHOT_VERSION = 1;

export const RUN_SNAPSHOT_ERROR_CODES = [
  'not-json',
  'not-object',
  'bad-schema',
  'unsupported-version',
  'bad-params',
  'bad-clock',
  'bad-rng',
  'bad-layout',
  'bad-individuals',
  'bad-lineage',
] as const;

export type RunSnapshotErrorCode = (typeof RUN_SNAPSHOT_ERROR_CODES)[number];

export const RUN_SNAPSHOT_ERROR_KEYS: Record<RunSnapshotErrorCode, string> = {
  'not-json': 'run.error.notJson',
  'not-object': 'run.error.notObject',
  'bad-schema': 'run.error.badSchema',
  'unsupported-version': 'run.error.unsupportedVersion',
  'bad-params': 'run.error.badParams',
  'bad-clock': 'run.error.badClock',
  'bad-rng': 'run.error.badRng',
  'bad-layout': 'run.error.badLayout',
  'bad-individuals': 'run.error.badIndividuals',
  'bad-lineage': 'run.error.badLineage',
};

export interface SavedNeuron {
  output: number;
  driven: boolean;
  pinned: boolean;
}

export interface SavedIndividual {
  alive: boolean;
  index: number;
  uid: number;
  generation: number;
  parentUids: [number, number] | null;
  loc: Coord;
  birthLoc: Coord;
  age: number;
  genome: Gene[];
  neurons: SavedNeuron[];
  responsiveness: number;
  oscPeriod: number;
  longProbeDist: number;
  lastMoveDir: Compass;
  challengeBits: number;
}

export interface SavedLineage {
  uid: number;
  generation: number;
  parentUids: [number, number] | null;
  genomeLength: number;
  colorHash: number;
}

export interface SavedSignal {
  x: number;
  y: number;
  mag: number;
}

export interface RunSnapshot {
  schema: typeof RUN_SNAPSHOT_SCHEMA;
  version: typeof RUN_SNAPSHOT_VERSION;
  savedAt: string;
  params: SimParams;
  generation: number;
  simStep: number;
  lastSurvivorCount: number;
  survivorHistory: number[];
  nextUid: number;
  rngState: number;
  killRngState: number;
  barriers: Coord[];
  barrierCenters: Coord[];
  terrain: TerrainCell[];
  signals: SavedSignal[];
  individuals: SavedIndividual[];
  lineage: SavedLineage[];
}

export type RunSnapshotResult = { ok: true; snapshot: RunSnapshot } | { ok: false; code: RunSnapshotErrorCode };

const HISTORY_CAP = 500;
const HISTORY_REJECT_OVER = 5000;
const LINEAGE_CAP = 20000;
const LINEAGE_REJECT_OVER = 50000;
const MAX_NOTE_DATE = 40;

const CHALLENGES = new Set<number>(Object.values(Challenge));
const BARRIERS = new Set<number>(Object.values(BarrierType));
const TERRAINS = new Set<number>(Object.values(TerrainType));

function isChallenge(value: unknown): value is ChallengeKind {
  return typeof value === 'number' && CHALLENGES.has(value);
}

function isBarrier(value: unknown): value is BarrierKind {
  return typeof value === 'number' && BARRIERS.has(value);
}

function isTerrain(value: unknown): value is TerrainKind {
  return typeof value === 'number' && TERRAINS.has(value);
}

function fail(code: RunSnapshotErrorCode): RunSnapshotResult {
  return { ok: false, code };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isInt(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function isFiniteIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isBool(value: unknown): value is boolean {
  return value === true || value === false;
}

function isTimestamp(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= MAX_NOTE_DATE && !Number.isNaN(Date.parse(value));
}

function readCoord(value: unknown, sizeX: number, sizeY: number): Coord | null {
  if (!isRecord(value)) return null;
  if (!isInt(value.x, 0, sizeX - 1) || !isInt(value.y, 0, sizeY - 1)) return null;
  return { x: value.x, y: value.y };
}

function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

/** Settings only. Returns null when a field is missing or outside the range this program can run. */
export function validateSimParams(value: unknown): SimParams | null {
  if (!isRecord(value)) return null;
  if (!isInt(value.sizeX, 4, 512) || !isInt(value.sizeY, 4, 512)) return null;
  if (!isInt(value.population, 1, 8000) || value.population > value.sizeX * value.sizeY) return null;
  if (!isInt(value.stepsPerGeneration, 1, 10000)) return null;
  if (!isInt(value.maxGenerations, 0, 1_000_000)) return null;
  if (!isInt(value.genomeMaxLength, 1, 500)) return null;
  if (!isInt(value.genomeInitialLength, 0, value.genomeMaxLength)) return null;
  if (!isInt(value.maxNumberNeurons, 0, GPU_MAX_NEURONS)) return null;
  if (!isFiniteIn(value.pointMutationRate, 0, 1) || !isFiniteIn(value.geneInsertionDeletionRate, 0, 1)) return null;
  if (!isBool(value.sexualReproduction) || !isBool(value.chooseParentsByFitness)) return null;
  if (!isBool(value.killEnable) || !isBool(value.killUsesTrueRng)) return null;
  if (!isFiniteIn(value.populationSensorRadius, 0, 100) || !isFiniteIn(value.signalSensorRadius, 0, 100)) return null;
  if (!isFiniteIn(value.longProbeDistance, 0, 10000) || !isFiniteIn(value.shortProbeBarrierDistance, 0, 10000)) return null;
  if (!isFiniteIn(value.responsivenessCurveKFactor, 0, 100)) return null;
  if (!isChallenge(value.challenge) || !isBarrier(value.barrierType) || !isTerrain(value.terrainType)) return null;
  if (!isBool(value.deterministic) || !isInt(value.rngSeed, 0, 0xffffffff)) return null;
  if (value.computeBackend !== 'cpu' && value.computeBackend !== 'gpu') return null;
  if (!isInt(value.stepsPerFrame, 1, 100)) return null;

  const computeBackend: ComputeBackend = value.computeBackend;
  return {
    sizeX: value.sizeX,
    sizeY: value.sizeY,
    population: value.population,
    stepsPerGeneration: value.stepsPerGeneration,
    maxGenerations: value.maxGenerations,
    genomeInitialLength: value.genomeInitialLength,
    genomeMaxLength: value.genomeMaxLength,
    maxNumberNeurons: value.maxNumberNeurons,
    pointMutationRate: value.pointMutationRate,
    geneInsertionDeletionRate: value.geneInsertionDeletionRate,
    sexualReproduction: value.sexualReproduction,
    chooseParentsByFitness: value.chooseParentsByFitness,
    killEnable: value.killEnable,
    killUsesTrueRng: value.killUsesTrueRng,
    populationSensorRadius: value.populationSensorRadius,
    signalSensorRadius: value.signalSensorRadius,
    longProbeDistance: value.longProbeDistance,
    shortProbeBarrierDistance: value.shortProbeBarrierDistance,
    responsivenessCurveKFactor: value.responsivenessCurveKFactor,
    challenge: value.challenge,
    barrierType: value.barrierType,
    terrainType: value.terrainType,
    deterministic: value.deterministic,
    rngSeed: value.rngSeed,
    computeBackend,
    stepsPerFrame: value.stepsPerFrame,
  };
}

function readGene(value: unknown): Gene | null {
  if (!isRecord(value)) return null;
  if (value.sourceType !== 0 && value.sourceType !== 1) return null;
  if (value.sinkType !== 0 && value.sinkType !== 1) return null;
  if (!isInt(value.sourceNum, 0, 127) || !isInt(value.sinkNum, 0, 127)) return null;
  if (!isInt(value.weight, -32768, 32767)) return null;
  return {
    sourceType: value.sourceType,
    sourceNum: value.sourceNum,
    sinkType: value.sinkType,
    sinkNum: value.sinkNum,
    weight: value.weight,
  };
}

function readNeuronOutput(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  if (value < -1 - 1e-6 || value > 1 + 1e-6) return null;
  if (value < -1) return -1;
  if (value > 1) return 1;
  return value;
}

function readParentUids(value: unknown): [number, number] | null | undefined {
  if (value === null) return null;
  if (!Array.isArray(value) || value.length !== 2) return undefined;
  if (!isInt(value[0], 1, Number.MAX_SAFE_INTEGER) || !isInt(value[1], 1, Number.MAX_SAFE_INTEGER)) return undefined;
  return [value[0], value[1]];
}

export function parseRunSnapshot(text: string): RunSnapshotResult {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return fail('not-json');
  }
  return validateRunSnapshot(value);
}

export function validateRunSnapshot(value: unknown): RunSnapshotResult {
  if (!isRecord(value)) return fail('not-object');
  if (value.schema !== RUN_SNAPSHOT_SCHEMA) return fail('bad-schema');
  if (value.version !== RUN_SNAPSHOT_VERSION) return fail('unsupported-version');
  if (!isTimestamp(value.savedAt)) return fail('bad-schema');

  const params = validateSimParams(value.params);
  if (!params) return fail('bad-params');

  if (!isInt(value.generation, 0, 1_000_000_000)) return fail('bad-clock');
  if (!isInt(value.simStep, 0, params.stepsPerGeneration - 1)) return fail('bad-clock');
  if (!Array.isArray(value.survivorHistory) || value.survivorHistory.length > HISTORY_REJECT_OVER) return fail('bad-clock');
  const history: number[] = [];
  for (const count of value.survivorHistory) {
    if (!isInt(count, 0, params.population)) return fail('bad-clock');
    history.push(count);
  }
  // The live world only remembers the newest 500 generations. A slightly
  // longer file keeps that same tail instead of being thrown away.
  const survivorHistory = history.length > HISTORY_CAP ? history.slice(history.length - HISTORY_CAP) : history;
  if (!isInt(value.lastSurvivorCount, 0, params.population)) return fail('bad-clock');
  if (survivorHistory.length === 0) {
    if (value.lastSurvivorCount !== 0) return fail('bad-clock');
  } else if (value.lastSurvivorCount !== survivorHistory[survivorHistory.length - 1]) {
    return fail('bad-clock');
  }

  if (!isInt(value.rngState, 0, 0xffffffff) || !isInt(value.killRngState, 0, 0xffffffff)) return fail('bad-rng');

  if (!Array.isArray(value.barriers) || !Array.isArray(value.barrierCenters) || !Array.isArray(value.terrain)) {
    return fail('bad-layout');
  }
  const barriers: Coord[] = [];
  const barrierKeys = new Set<string>();
  for (const raw of value.barriers) {
    const loc = readCoord(raw, params.sizeX, params.sizeY);
    if (!loc) return fail('bad-layout');
    const key = cellKey(loc.x, loc.y);
    if (barrierKeys.has(key)) return fail('bad-layout');
    barrierKeys.add(key);
    barriers.push(loc);
  }
  if (barriers.length + params.population > params.sizeX * params.sizeY) return fail('bad-layout');
  const barrierCenters: Coord[] = [];
  for (const raw of value.barrierCenters) {
    const loc = readCoord(raw, params.sizeX, params.sizeY);
    if (!loc) return fail('bad-layout');
    barrierCenters.push(loc);
  }
  // Overlapping terrain paints write the same cell twice. The live grid keeps
  // the last speed, so a saved file does too.
  const terrainByCell = new Map<string, TerrainCell>();
  for (const raw of value.terrain) {
    if (!isRecord(raw)) return fail('bad-layout');
    const loc = readCoord(raw, params.sizeX, params.sizeY);
    if (!loc || !isFiniteIn(raw.speed, 0.2, 2.5)) return fail('bad-layout');
    terrainByCell.set(cellKey(loc.x, loc.y), { x: loc.x, y: loc.y, speed: raw.speed });
  }
  const terrain = [...terrainByCell.values()];
  if (!Array.isArray(value.signals)) return fail('bad-layout');
  const signals: SavedSignal[] = [];
  const signalKeys = new Set<string>();
  for (const raw of value.signals) {
    if (!isRecord(raw)) return fail('bad-layout');
    const loc = readCoord(raw, params.sizeX, params.sizeY);
    if (!loc || !isInt(raw.mag, 0, 255)) return fail('bad-layout');
    const key = cellKey(loc.x, loc.y);
    if (signalKeys.has(key)) return fail('bad-layout');
    signalKeys.add(key);
    if (raw.mag !== 0) signals.push({ x: loc.x, y: loc.y, mag: raw.mag });
  }

  if (!Array.isArray(value.individuals) || value.individuals.length !== params.population) return fail('bad-individuals');
  const seenIndex = new Set<number>();
  const seenUid = new Set<number>();
  const occupied = new Set<string>();
  const individuals: SavedIndividual[] = [];
  let maxUid = 0;
  for (const raw of value.individuals) {
    const indiv = readIndividual(raw, params, value.generation, value.simStep, barrierKeys, occupied, seenIndex, seenUid);
    if (!indiv) return fail('bad-individuals');
    if (indiv.uid > maxUid) maxUid = indiv.uid;
    individuals.push(indiv);
  }
  for (let index = 1; index <= params.population; index++) {
    if (!seenIndex.has(index)) return fail('bad-individuals');
  }

  if (!Array.isArray(value.lineage) || value.lineage.length > LINEAGE_REJECT_OVER) return fail('bad-lineage');
  const lineageAll: SavedLineage[] = [];
  const lineageUids = new Set<number>();
  for (const raw of value.lineage) {
    const rec = readLineage(raw);
    if (!rec) return fail('bad-lineage');
    if (lineageUids.has(rec.uid)) return fail('bad-lineage');
    lineageUids.add(rec.uid);
    if (rec.uid > maxUid) maxUid = rec.uid;
    lineageAll.push(rec);
  }
  const lineage = lineageAll.length > LINEAGE_CAP ? lineageAll.slice(lineageAll.length - LINEAGE_CAP) : lineageAll;
  if (!isInt(value.nextUid, 1, Number.MAX_SAFE_INTEGER) || value.nextUid <= maxUid) return fail('bad-individuals');

  return {
    ok: true,
    snapshot: {
      schema: RUN_SNAPSHOT_SCHEMA,
      version: RUN_SNAPSHOT_VERSION,
      savedAt: value.savedAt,
      params,
      generation: value.generation,
      simStep: value.simStep,
      lastSurvivorCount: value.lastSurvivorCount,
      survivorHistory,
      nextUid: value.nextUid,
      rngState: value.rngState,
      killRngState: value.killRngState,
      barriers,
      barrierCenters,
      terrain,
      signals,
      individuals,
      lineage,
    },
  };
}

function readIndividual(
  value: unknown,
  params: SimParams,
  generation: number,
  simStep: number,
  barriers: Set<string>,
  occupied: Set<string>,
  seenIndex: Set<number>,
  seenUid: Set<number>,
): SavedIndividual | null {
  if (!isRecord(value)) return null;
  if (!isInt(value.index, 1, params.population) || seenIndex.has(value.index)) return null;
  if (!isInt(value.uid, 1, Number.MAX_SAFE_INTEGER) || seenUid.has(value.uid)) return null;
  if (!isBool(value.alive)) return null;
  if (!isInt(value.generation, 0, generation)) return null;
  const parents = readParentUids(value.parentUids);
  if (parents === undefined) return null;
  const loc = readCoord(value.loc, params.sizeX, params.sizeY);
  const birthLoc = readCoord(value.birthLoc, params.sizeX, params.sizeY);
  if (!loc || !birthLoc) return null;
  if (!isInt(value.age, 0, simStep)) return null;
  if (!Array.isArray(value.genome) || value.genome.length > params.genomeMaxLength) return null;
  const genome: Gene[] = [];
  for (const gene of value.genome) {
    const read = readGene(gene);
    if (!read) return null;
    genome.push(read);
  }
  const wired = createWiringFromGenome(genome, params);
  if (!Array.isArray(value.neurons) || value.neurons.length !== wired.neurons.length) return null;
  const neurons: SavedNeuron[] = [];
  for (let i = 0; i < wired.neurons.length; i++) {
    const raw = value.neurons[i];
    if (!isRecord(raw) || !isBool(raw.driven) || !isBool(raw.pinned)) return null;
    if (raw.driven !== wired.neurons[i].driven) return null;
    const output = readNeuronOutput(raw.output);
    if (output === null) return null;
    neurons.push({ output, driven: raw.driven, pinned: raw.pinned });
  }
  if (!isFiniteIn(value.responsiveness, 0, 1)) return null;
  if (!isInt(value.oscPeriod, 1, 100000)) return null;
  if (!isFiniteIn(value.longProbeDist, 0, 100000)) return null;
  if (!isInt(value.lastMoveDir, 0, 8)) return null;
  if (!isInt(value.challengeBits, 0, 0xffffffff)) return null;
  if (value.alive) {
    const key = cellKey(loc.x, loc.y);
    if (barriers.has(key) || occupied.has(key)) return null;
    occupied.add(key);
  }
  seenIndex.add(value.index);
  seenUid.add(value.uid);
  return {
    alive: value.alive,
    index: value.index,
    uid: value.uid,
    generation: value.generation,
    parentUids: parents,
    loc,
    birthLoc,
    age: value.age,
    genome,
    neurons,
    responsiveness: value.responsiveness,
    oscPeriod: value.oscPeriod,
    longProbeDist: value.longProbeDist,
    lastMoveDir: value.lastMoveDir as Compass,
    challengeBits: value.challengeBits,
  };
}

function readLineage(value: unknown): SavedLineage | null {
  if (!isRecord(value)) return null;
  if (!isInt(value.uid, 1, Number.MAX_SAFE_INTEGER)) return null;
  if (!isInt(value.generation, 0, 1_000_000_000)) return null;
  const parents = readParentUids(value.parentUids);
  if (parents === undefined) return null;
  if (!isInt(value.genomeLength, 0, 500)) return null;
  if (!isInt(value.colorHash, 0, 0xffffffff)) return null;
  return {
    uid: value.uid,
    generation: value.generation,
    parentUids: parents,
    genomeLength: value.genomeLength,
    colorHash: value.colorHash,
  };
}
