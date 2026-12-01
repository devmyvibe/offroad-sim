import { TROOPER, type VehicleSpec } from './TrooperSpec';

/**
 * Garage build: the parts fitted to the truck. Each option changes the
 * physics in resolveSpec(); the garage UI only edits a Build.
 */
export type Lift = 0 | 2 | 3 | 4;
export type TireSize = 31 | 33 | 35;
export type Tread = 'AT' | 'MT';
export type EngineOpt = 'stock' | 'tuned' | 'swap';
export type Gears = '4.56' | '4.88' | '5.29';
export type Lockers = 'stock' | 'rear' | 'both';

export interface Build { lift: Lift; tire: TireSize; tread: Tread; engine: EngineOpt; gears: Gears; lockers: Lockers }

export const STOCK_BUILD: Build = { lift: 0, tire: 31, tread: 'AT', engine: 'stock', gears: '4.56', lockers: 'stock' };

export const OPTIONS = {
  lift: [0, 2, 3, 4] as Lift[],
  tire: [31, 33, 35] as TireSize[],
  tread: ['AT', 'MT'] as Tread[],
  engine: ['stock', 'tuned', 'swap'] as EngineOpt[],
  gears: ['4.56', '4.88', '5.29'] as Gears[],
  lockers: ['stock', 'rear', 'both'] as Lockers[],
};

/** Minimum lift (inches) a tyre size needs to clear the arches at full lock and stuff. */
export const MIN_LIFT_FOR_TIRE: Record<TireSize, Lift> = { 31: 0, 33: 2, 35: 3 };

const INCH = 0.0254;

const ENGINES: Record<EngineOpt, { name: string; redline: number; curve: [number, number][]; extraKg: number }> = {
  stock: { name: '4JG2-TC 3.1 TD', redline: 4200, curve: TROOPER.engine.torqueCurve, extraKg: 0 },
  // Pump tune + intercooler: more fuel and boost, same block.
  tuned: { name: '4JG2-TC + intercooler + pump tune', redline: 4200, curve: [[600, 115], [1000, 190], [1500, 268], [2000, 312], [2500, 308], [3000, 294], [3600, 268], [4200, 190]], extraKg: 12 },
  // 4JX1 3.0 DiTD common-rail swap from the later Trooper.
  swap: { name: '4JX1 3.0 DiTD swap', redline: 4300, curve: [[600, 130], [1000, 215], [1500, 300], [2000, 333], [2500, 333], [3000, 322], [3600, 300], [4000, 283], [4300, 210]], extraKg: 30 },
};

export function sanitizeBuild(b: Partial<Build> | null | undefined): Build {
  const out: Build = { ...STOCK_BUILD };
  if (!b) return out;
  for (const k of Object.keys(OPTIONS) as (keyof Build)[]) {
    const v = b[k];
    if ((OPTIONS[k] as readonly unknown[]).includes(v)) (out as unknown as Record<string, unknown>)[k] = v;
  }
  if (out.lift < MIN_LIFT_FOR_TIRE[out.tire]) out.tire = (OPTIONS.tire.filter((t) => MIN_LIFT_FOR_TIRE[t] <= out.lift).pop() ?? 31);
  return out;
}

/** Apply a build to the stock Trooper and return a new, independent spec. */
export function resolveSpec(build: Build): VehicleSpec {
  const s: VehicleSpec = structuredClone(TROOPER);
  const lift = build.lift * INCH;

  // Lift: springs/spacers push the body up relative to the wheels; longer shocks add travel.
  s.wheelY -= lift;
  s.suspension.maxTravel += lift * 0.4;
  s.suspension.restLength += lift * 0.25;
  s.suspension.stiffness *= 1 + 0.03 * build.lift;             // heavier-rate springs for the extra weight
  s.massKg += build.lift > 0 ? 25 : 0;

  // Tyres: radius, width, mass, footprint grip.
  s.wheelRadius = (build.tire * INCH) / 2;
  s.wheelWidth = { 31: 0.26, 33: 0.29, 35: 0.32 }[build.tire];
  s.massKg += { 31: 0, 33: 24, 35: 52 }[build.tire];
  const foot = { 31: 1, 33: 1.04, 35: 1.08 }[build.tire];
  const sandFoot = { 31: 1, 33: 1.08, 35: 1.16 }[build.tire];
  if (build.tread === 'MT') {
    s.grip = { rock: 1.24 * foot, gravel: 1.0 * foot, sand: 0.6 * sandFoot };
    s.sandDrag *= 0.85; s.digRate *= 0.8;
  } else {
    s.grip = { rock: 1.15 * foot, gravel: 0.95 * foot, sand: 0.52 * sandFoot };
  }

  // Engine.
  const e = ENGINES[build.engine];
  s.engine.name = e.name; s.engine.redlineRpm = e.redline; s.engine.torqueCurve = e.curve.map(([r, t]) => [r, t]);
  s.massKg += e.extraKg;

  // Axle gears.
  s.gearbox.finalDrive = Number(build.gears) === 4.56 ? 4.556 : Number(build.gears);

  // Lockers (selectable air lockers replace the diff: open when not engaged).
  s.lockers = build.lockers === 'stock' ? 'none' : build.lockers;
  if (build.lockers === 'rear' || build.lockers === 'both') s.diffs.rear = 'open';
  s.massKg += build.lockers === 'stock' ? 0 : build.lockers === 'rear' ? 8 : 16;

  // Rest height for spawning: tyre + suspension - static sag - connection point.
  s.restHeight = s.wheelRadius + s.suspension.restLength - 0.03 - s.wheelY;
  return s;
}

export interface BuildStats {
  engineName: string;
  powerKw: number; powerHp: number; torqueNm: number;
  tireIn: number; clearanceAxleCm: number; clearanceBodyCm: number;
  travelCm: number; massKg: number;
  topSpeedKmh: number; crawlRatio: number; pullKn: number; tipDeg: number;
}

export function buildStats(build: Build): BuildStats {
  const s = resolveSpec(build);
  let pk = 0, tq = 0;
  for (const [rpm, t] of s.engine.torqueCurve) { pk = Math.max(pk, (t * rpm * 2 * Math.PI) / 60 / 1000); tq = Math.max(tq, t); }
  const top = s.gearbox.ratios[s.gearbox.ratios.length - 1];
  const topSpeed = ((s.engine.redlineRpm / 60) * 2 * Math.PI * s.wheelRadius) / (top * s.gearbox.finalDrive) * 3.6;
  const crawl = s.gearbox.ratios[0] * s.gearbox.finalDrive * s.gearbox.lowRange;
  const pull = (tq * crawl * s.gearbox.efficiency) / s.wheelRadius / 1000;
  const dr = s.wheelRadius - TROOPER.wheelRadius;
  const lift = build.lift * INCH;
  const cgH = 0.74 + lift * 0.9 + dr * 0.8 + (s.massKg - TROOPER.massKg) * 0.0001;
  return {
    engineName: s.engine.name,
    powerKw: Math.round(pk), powerHp: Math.round(pk * 1.341), torqueNm: Math.round(tq),
    tireIn: build.tire,
    clearanceAxleCm: Math.round((0.21 + dr) * 100),
    clearanceBodyCm: Math.round((0.32 + dr + lift) * 100),
    travelCm: Math.round(s.suspension.maxTravel * 100),
    massKg: Math.round(s.massKg),
    topSpeedKmh: Math.round(Math.min(topSpeed, 175)),
    crawlRatio: Math.round(crawl * 10) / 10,
    pullKn: Math.round(pull * 10) / 10,
    tipDeg: Math.round((Math.atan((s.track / 2) / cgH) * 180) / Math.PI),
  };
}

/** Advisory notes for a build (not blocking). Keys are i18n keys. */
export function buildWarnings(build: Build): string[] {
  const w: string[] = [];
  if (build.tire === 35 && build.gears === '4.56') w.push('garage.warn.gears35');
  if (build.tire === 33 && build.gears === '4.56') w.push('garage.warn.gears33');
  if (build.lift === 4) w.push('garage.warn.lift4');
  return w;
}
