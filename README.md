# Offroad Sim

סימולטור רכב שטח תלת-ממדי בדפדפן: איסוזו טרופר 3.1 דיזל במדבר, עם שלושה מסלולים (ואדי חול, הצלבות, מדרגות סלע), מצבי הנעה 2H/4H/4L, שליטה במקלדת ובמגע, עברית ואנגלית.

A browser 3D off-road simulator: an Isuzu Trooper 3.1 TD in a procedural desert with three trails, 2H/4H/4L drivetrain, keyboard and touch controls, Hebrew and English UI.

## Stack

- [Vite](https://vitejs.dev) + TypeScript
- [Three.js](https://threejs.org) rendering (procedural terrain splat material, sky, dust)
- [Rapier](https://rapier.rs) physics (heightfield terrain, raycast vehicle controller)
- Web Audio synthesized engine/tyre/wind sound (no audio files)
- No backend: progress is saved in `localStorage`

## Run

```bash
npm install
npm run dev
```

Open the printed URL (also reachable from a phone on the same network via the `Network` address).

```bash
npm run build      # type-check + production build into dist/
npm run preview    # serve dist/
```

## Controls

| Action | Keyboard | Touch |
|---|---|---|
| Throttle / brake-reverse | W/S or ↑/↓ | right pedals |
| Steer | A/D or ←/→ | left slider |
| Handbrake | Space | P |
| Drive mode 2H → 4H → 4L → 2H | B | 2H/4H/4L |
| Diff lockers (if fitted in the garage) | X | 🔒 |
| Camera (chase / cockpit) | C | 📷 |
| Look around / zoom | Mouse drag / wheel, double-click resets | Drag screen / pinch |
| Reset to last checkpoint | R | ↺ |
| Pause / menu | Esc | ☰ |
| Debug free camera | F3 | – |

4L can only be engaged or released near a standstill, like the real transfer case.

## Project layout

```
src/
  core/      Game loop (fixed-step physics), input, settings, save, PRNG
  physics/   Rapier world wrapper
  terrain/   Heightmap, noise, trail stamps, mesh + collider, splat material, procedural textures
  world/     Map definition, 1 m technical-trail patch, rocks (convex hulls), sky/sun, horizon, obstacles, props, dust
  vehicle/   Trooper spec, drivetrain, vehicle controller, procedural body, audio
  trails/    Trail definitions, run logic (checkpoints/timer/stars), markers
  camera/    Chase and free cameras
  ui/        HUD, menus, touch controls, i18n (he/en)
scripts/
  screenshot.mjs   Headless Chromium screenshot + console-error check
```

## Test hooks (URL parameters)

Useful for automated checks in headless Chromium (software WebGL):

- `?quality=low|medium|high`, `?lang=he|en`
- `?run=wadi|crossings|technical` start a trail directly
- `?free=1`, `?trail=<id>&t=<metres>` spawn on a trail, `?spawn=x,z,heading`
- `?mode=2H|4H|4L`
- `?autopilot=<id>&throttle=0.8&cap=15` follow a trail (pure pursuit)
- `?drive=throttle,steer,seconds` constant input
- `?headless=1` run physics on a timer (no GPU needed), `?fastsim=1` allow more physics steps per frame
- `?cam=x,y,z,yaw,pitch` free camera, `?orbit=<rad>` lock the chase-camera orbit, `?nofog=1`

Example:

```bash
npm run dev -- --port 5199
node scripts/screenshot.mjs menu --url="http://localhost:5199/?lang=he"
```

## Garage

The main menu's Garage fits parts that change the physics, not just the look: lift (0/2/3/4"), tyres (31/33/35", AT/MT), engine (stock / tuned / 4JX1 swap), axle ratio (4.56/4.88/5.29) and diff lockers (stock rear LSD, rear locker, front+rear). Diffs are simulated per axle (open / limited-slip / locked) behind a locked centre, so a lifted wheel on an open axle really does waste the engine's power. See `src/vehicle/Build.ts`.

## Tuning

Vehicle numbers live in `src/vehicle/TrooperSpec.ts` (mass, suspension, torque curve, gear ratios, grip per surface, sand drag). Trail routes are in `src/trails/trails.ts`; the base map in `src/world/Map01.ts`; the 1 m technical-trail patch (sections, ledges, rock layout) in `src/world/TechnicalTrail.ts`.

## Credits

- Terrain textures: [Poly Haven](https://polyhaven.com), CC0 (`public/textures/CREDITS.md`)
- Rock models: Poly Haven Namaqualand boulders, CC0, simplified with glTF-Transform (`public/models/rocks/CREDITS.md`)

## Roadmap

- Replace the procedural Trooper body with a GLB model
- CC0 PBR textures (Poly Haven) in `public/`
- Capacitor wrapper for iOS/Android
- Differential lock, tyre pressure, winch
