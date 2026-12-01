/**
 * Isuzu Trooper 3.1 TD (UBS69, LWB, 5MT) in stock form. A build (lift, tyres,
 * engine, gears, lockers) produces a modified copy of this via resolveSpec()
 * in Build.ts; nothing else should mutate it.
 */
export interface VehicleSpec {
  massKg: number;
  bodyHalf: { x: number; y: number; z: number };
  lowMassHalf: { x: number; y: number; z: number };
  lowMassY: number;
  lowMassFraction: number;
  wheelbase: number;
  track: number;
  wheelRadius: number;
  wheelWidth: number;
  /** wheel connection height relative to the chassis origin (lower = more lift) */
  wheelY: number;
  suspension: { restLength: number; maxTravel: number; stiffness: number; compression: number; relaxation: number; maxForce: number };
  restHeight: number;
  maxSteerRad: number;
  engine: { name: string; idleRpm: number; redlineRpm: number; torqueCurve: [number, number][]; engineBrakeNm: number };
  gearbox: { ratios: number[]; reverse: number; finalDrive: number; lowRange: number; efficiency: number; shiftTimeS: number };
  brakes: { maxFront: number; maxRear: number; handbrake: number };
  grip: { rock: number; gravel: number; sand: number };
  sandDrag: number;
  digRate: number;
  digRecover: number;
  /** differential per axle when no locker is engaged */
  diffs: { front: 'open' | 'lsd'; rear: 'open' | 'lsd'; lsdBias: number };
  /** which lockers are fitted (selectable with the locker key) */
  lockers: 'none' | 'rear' | 'both';
}

export const TROOPER: VehicleSpec = {
  massKg: 2050,
  bodyHalf: { x: 0.86, y: 0.42, z: 2.25 },
  lowMassHalf: { x: 0.55, y: 0.12, z: 1.4 },
  lowMassY: -0.2,
  lowMassFraction: 0.42,
  wheelbase: 2.76,
  track: 1.5,
  wheelRadius: 0.39,
  wheelWidth: 0.26,
  wheelY: -0.22,
  suspension: { restLength: 0.34, maxTravel: 0.26, stiffness: 24, compression: 3.4, relaxation: 4.6, maxForce: 150000 },
  restHeight: 0.92,
  maxSteerRad: 0.55,
  engine: {
    name: '4JG2-TC 3.1 TD',
    idleRpm: 750,
    redlineRpm: 4200,
    /** rpm → Nm (4JG2-TC: ~85 kW @ 3600, ~260 Nm @ 2000) */
    torqueCurve: [[600, 105], [1000, 165], [1500, 228], [2000, 262], [2500, 258], [3000, 246], [3600, 225], [4200, 160]],
    engineBrakeNm: 55,
  },
  gearbox: { ratios: [3.93, 2.33, 1.44, 1.0, 0.84], reverse: 4.4, finalDrive: 4.556, lowRange: 2.05, efficiency: 0.86, shiftTimeS: 0.35 },
  brakes: { maxFront: 180, maxRear: 120, handbrake: 260 },
  grip: { rock: 1.15, gravel: 0.95, sand: 0.52 },
  sandDrag: 24,
  digRate: 0.9,
  digRecover: 0.35,
  diffs: { front: 'open', rear: 'lsd', lsdBias: 2.2 },
  lockers: 'none',
};

export type DriveMode = '2H' | '4H' | '4L';
