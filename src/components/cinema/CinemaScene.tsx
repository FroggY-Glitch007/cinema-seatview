import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, useTexture } from "@react-three/drei";
import { Bloom, EffectComposer, Noise, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RectAreaLightUniformsLib } from "three/examples/jsm/lights/RectAreaLightUniformsLib.js";
import { BLOCKS, ROWS, SEATS_PER_ROW } from "@/lib/cinema-data";
import {
  BACK_Z,
  HALL,
  HALL_HALF_WIDTH as W,
  ROW_SPAN,
  aisleXs,
  floorYAt,
  rowY,
  rowZ,
  seatX,
} from "@/lib/hall-geometry";
import {
  makeCarpetTexture,
  makeFabricTexture,
  makeGlowTexture,
  makeSconceWashTexture,
  makeSignTexture,
} from "./textures";

RectAreaLightUniformsLib.init();

export type SceneProps = {
  rowIndex: number;
  seatNum: number;
  screenImage: string;
  wideImage: boolean;
  taken: Set<string>;
  mySeats: string[];
  dimmed: boolean;
  replayKey: number;
  skipKey: number;
  onArrived: () => void;
};

/** Live lighting level shared by every light in the hall (1 = house lights up). */
type LightRef = { current: number };

const SCREEN_CY = HALL.screenBottom + HALL.screenHeight / 2;
const CROSS_Z = HALL.firstRowZ + ROWS.length * HALL.rowDepth + 0.25;
const TIER_START = HALL.firstRowZ - HALL.rowDepth / 2;
const BACK_FLOOR = ROWS.length * HALL.rowRise;
const DOOR_X = ROW_SPAN / 2 + HALL.sideWalkway / 2;

export default function CinemaScene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.75]}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      camera={{ fov: 62, near: 0.05, far: 80, position: [DOOR_X, BACK_FLOOR + 1.65, BACK_Z - 0.4] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
      }}
    >
      <color attach="background" args={["#030203"]} />
      <fog attach="fog" args={["#090506", 16, 46]} />
      <Suspense fallback={null}>
        <Hall {...props} />
      </Suspense>
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.7} luminanceSmoothing={0.2} intensity={1.15} radius={0.7} />
        <Noise opacity={0.035} premultiply />
        <Vignette offset={0.22} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  );
}

function Hall(props: SceneProps) {
  const level = useRef(1) as LightRef;
  useFrame((_, dt) => {
    const target = props.dimmed ? 0.12 : 1;
    level.current += (target - level.current) * Math.min(1, dt * 1.1);
  });
  return (
    <>
      <HouseLights level={level} />
      <Room />
      <Tiers />
      <Seats {...props} />
      <Audience taken={props.taken} mySeats={props.mySeats} />
      <StairLights />
      <Sconces level={level} />
      <Ceiling level={level} />
      <Screen image={props.screenImage} wide={props.wideImage} level={level} />
      <Curtains />
      <ProjectorBeam level={level} />
      <ExitSigns />
      <CameraRig {...props} />
    </>
  );
}

/* ------------------------------------------------------------------ */

function HouseLights({ level }: { level: LightRef }) {
  const amb = useRef<THREE.AmbientLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  useFrame(() => {
    if (amb.current) amb.current.intensity = 0.06 + 0.22 * level.current;
    if (hemi.current) hemi.current.intensity = 0.05 + 0.35 * level.current;
  });
  return (
    <>
      <ambientLight ref={amb} color="#ffd9b0" />
      <hemisphereLight ref={hemi} args={["#ffcf9c", "#2a0a0c", 0.3]} />
    </>
  );
}

function Room() {
  const fabric = useMemo(() => {
    const t = makeFabricTexture();
    t.repeat.set(10, 1);
    return t;
  }, []);
  const depth = BACK_Z - (HALL.screenZ - 1);
  const midZ = (BACK_Z + HALL.screenZ - 1) / 2;
  const pilasterZs = useMemo(() => {
    const zs: number[] = [];
    for (let z = HALL.screenZ + 1.5; z < BACK_Z - 0.5; z += 2.0) zs.push(z);
    return zs;
  }, []);
  return (
    <group>
      {/* Side walls */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * W, HALL.ceiling / 2, midZ]} rotation={[0, -side * Math.PI / 2, 0]}>
            <planeGeometry args={[depth, HALL.ceiling]} />
            <meshStandardMaterial map={fabric} color="#7a3a34" roughness={0.95} />
          </mesh>
          {pilasterZs.map((z) => (
            <group key={z} position={[side * (W - 0.09), 0, z]}>
              <mesh position={[0, HALL.ceiling / 2, 0]}>
                <boxGeometry args={[0.18, HALL.ceiling, 0.34]} />
                <meshStandardMaterial color="#1c0f0c" roughness={0.6} />
              </mesh>
              {/* brass inlay lines */}
              {[-0.12, 0.12].map((dz) => (
                <mesh key={dz} position={[-side * 0.095, HALL.ceiling / 2, dz]}>
                  <boxGeometry args={[0.01, HALL.ceiling - 0.6, 0.025]} />
                  <meshStandardMaterial color="#c9954b" metalness={0.9} roughness={0.3} />
                </mesh>
              ))}
            </group>
          ))}
          {/* dado rail */}
          <mesh position={[side * (W - 0.03), 2.6, midZ]}>
            <boxGeometry args={[0.06, 0.06, depth]} />
            <meshStandardMaterial color="#b0803e" metalness={0.85} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Back wall */}
      <mesh position={[0, HALL.ceiling / 2, BACK_Z]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[W * 2, HALL.ceiling]} />
        <meshStandardMaterial map={fabric} color="#5e2c28" roughness={0.95} />
      </mesh>
      {/* Doors on the back wall */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * DOOR_X, BACK_FLOOR, BACK_Z - 0.02]}>
          <mesh position={[0, 1.15, 0]}>
            <boxGeometry args={[1.2, 2.3, 0.04]} />
            <meshStandardMaterial color="#120807" roughness={0.5} />
          </mesh>
          <mesh position={[0, 1.15, -0.01]}>
            <boxGeometry args={[1.32, 2.42, 0.02]} />
            <meshStandardMaterial color="#b0803e" metalness={0.85} roughness={0.35} />
          </mesh>
        </group>
      ))}
      {/* Front wall (behind screen) */}
      <mesh position={[0, HALL.ceiling / 2, HALL.screenZ - 0.6]}>
        <planeGeometry args={[W * 2, HALL.ceiling]} />
        <meshStandardMaterial color="#050304" roughness={1} />
      </mesh>
      {/* Front flat floor */}
      <Floor />
      {/* Stage */}
      <mesh position={[0, 0.25, HALL.screenZ + 0.7]}>
        <boxGeometry args={[W * 2 - 0.4, 0.5, 1.6]} />
        <meshStandardMaterial color="#140909" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.48, HALL.screenZ + 1.51]}>
        <boxGeometry args={[W * 2 - 0.6, 0.02, 0.02]} />
        <meshBasicMaterial color={new THREE.Color(1.4, 0.75, 0.35)} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Floor() {
  const carpet = useMemo(() => {
    const t = makeCarpetTexture();
    t.repeat.set(8, 4);
    return t;
  }, []);
  const len = TIER_START - (HALL.screenZ - 0.6);
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (TIER_START + HALL.screenZ - 0.6) / 2]}>
      <planeGeometry args={[W * 2, len]} />
      <meshStandardMaterial map={carpet} roughness={1} />
    </mesh>
  );
}

function Tiers() {
  const carpet = useMemo(() => {
    const t = makeCarpetTexture();
    t.repeat.set(8, 0.6);
    return t;
  }, []);
  const tiers = [];
  for (let i = 1; i <= ROWS.length; i++) {
    const h = i * HALL.rowRise;
    const z0 = TIER_START + i * HALL.rowDepth;
    const z1 = i === ROWS.length ? BACK_Z : z0 + HALL.rowDepth;
    tiers.push({ i, h, z: (z0 + z1) / 2, d: z1 - z0 });
  }
  return (
    <group>
      {/* first row tier (row A) sits at floor level: carpet patch */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, TIER_START + HALL.rowDepth / 2]}>
        <planeGeometry args={[W * 2, HALL.rowDepth]} />
        <meshStandardMaterial map={carpet} roughness={1} />
      </mesh>
      {tiers.map((t) => (
        <group key={t.i}>
          <mesh position={[0, t.h / 2, t.z]}>
            <boxGeometry args={[W * 2, t.h, t.d]} />
            <meshStandardMaterial color="#1a0a0b" roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, t.h + 0.002, t.z]}>
            <planeGeometry args={[W * 2, t.d]} />
            <meshStandardMaterial map={carpet} roughness={1} />
          </mesh>
          {/* step nosing */}
          <mesh position={[0, t.h - 0.01, t.z - t.d / 2 - 0.005]}>
            <boxGeometry args={[W * 2, 0.025, 0.02]} />
            <meshStandardMaterial color="#3a2414" metalness={0.6} roughness={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Seats (instanced)                                                   */
/* ------------------------------------------------------------------ */

const seatCushionGeo = new RoundedBoxGeometry(0.54, 0.14, 0.52, 3, 0.05);
const seatBackGeo = new RoundedBoxGeometry(0.54, 0.74, 0.14, 3, 0.06);
const armGeo = new RoundedBoxGeometry(0.08, 0.07, 0.56, 2, 0.03);
const armBaseGeo = new THREE.BoxGeometry(0.07, 0.6, 0.4);
const headGeo = new THREE.SphereGeometry(0.115, 16, 12);
const torsoGeo = new THREE.CapsuleGeometry(0.19, 0.32, 6, 12);
const tmp = new THREE.Object3D();

function seatList() {
  const list: { id: string; r: number; n: number; x: number; y: number; z: number }[] = [];
  ROWS.forEach((row, r) => {
    for (let n = 1; n <= SEATS_PER_ROW; n++) {
      list.push({ id: `${row}${n}`, r, n, x: seatX(n), y: rowY(r), z: rowZ(r) });
    }
  });
  return list;
}

function Seats({ rowIndex, seatNum, mySeats }: SceneProps) {
  const seats = useMemo(seatList, []);
  const cushion = useRef<THREE.InstancedMesh>(null);
  const back = useRef<THREE.InstancedMesh>(null);
  const arms = useRef<THREE.InstancedMesh>(null);
  const armBases = useRef<THREE.InstancedMesh>(null);

  const armPositions = useMemo(() => {
    const out: { x: number; y: number; z: number }[] = [];
    ROWS.forEach((_, r) => {
      let n = 1;
      for (const count of BLOCKS) {
        for (let k = 0; k <= count; k++) {
          const x = k < count ? seatX(n + k) - HALL.seatWidth / 2 : seatX(n + count - 1) + HALL.seatWidth / 2;
          out.push({ x, y: rowY(r), z: rowZ(r) });
        }
        n += count;
      }
    });
    return out;
  }, []);

  useLayoutEffect(() => {
    const red = new THREE.Color("#8a1620");
    const premium = new THREE.Color("#5e0f19");
    const gold = new THREE.Color("#d6a44a");
    const mine = new THREE.Color("#f0c060");
    seats.forEach((s, i) => {
      const isMe = s.r === rowIndex && s.n === seatNum;
      const isMine = mySeats.includes(s.id);
      const c = isMe ? mine : isMine ? gold : s.r >= 7 ? premium : red;
      tmp.rotation.set(0, 0, 0);
      tmp.position.set(s.x, s.y + 0.44, s.z - 0.04);
      tmp.updateMatrix();
      cushion.current!.setMatrixAt(i, tmp.matrix);
      cushion.current!.setColorAt(i, c);
      tmp.position.set(s.x, s.y + 0.86, s.z + 0.26);
      tmp.rotation.set(0.14, 0, 0);
      tmp.updateMatrix();
      back.current!.setMatrixAt(i, tmp.matrix);
      back.current!.setColorAt(i, c);
    });
    armPositions.forEach((a, i) => {
      tmp.rotation.set(0, 0, 0);
      tmp.position.set(a.x, a.y + 0.66, a.z + 0.02);
      tmp.updateMatrix();
      arms.current!.setMatrixAt(i, tmp.matrix);
      tmp.position.set(a.x, a.y + 0.3, a.z + 0.06);
      tmp.updateMatrix();
      armBases.current!.setMatrixAt(i, tmp.matrix);
    });
    [cushion, back, arms, armBases].forEach((m) => {
      m.current!.instanceMatrix.needsUpdate = true;
      if (m.current!.instanceColor) m.current!.instanceColor.needsUpdate = true;
    });
  }, [seats, armPositions, rowIndex, seatNum, mySeats]);

  return (
    <group>
      <instancedMesh ref={cushion} args={[seatCushionGeo, undefined, seats.length]}>
        <meshPhysicalMaterial roughness={0.85} sheen={1} sheenRoughness={0.45} sheenColor="#ff6b6b" />
      </instancedMesh>
      <instancedMesh ref={back} args={[seatBackGeo, undefined, seats.length]}>
        <meshPhysicalMaterial roughness={0.85} sheen={1} sheenRoughness={0.45} sheenColor="#ff6b6b" />
      </instancedMesh>
      <instancedMesh ref={arms} args={[armGeo, undefined, armPositions.length]}>
        <meshStandardMaterial color="#1b1110" roughness={0.45} metalness={0.2} />
      </instancedMesh>
      <instancedMesh ref={armBases} args={[armBaseGeo, undefined, armPositions.length]}>
        <meshStandardMaterial color="#120a09" roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

function Audience({ taken, mySeats }: { taken: Set<string>; mySeats: string[] }) {
  const people = useMemo(
    () => seatList().filter((s) => taken.has(s.id) && !mySeats.includes(s.id)),
    [taken, mySeats],
  );
  const heads = useRef<THREE.InstancedMesh>(null);
  const bodies = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const clothes = ["#1d2230", "#2a1d1a", "#101214", "#30262a", "#1a2a24", "#3a3130"].map((c) => new THREE.Color(c));
    const hair = ["#0b0807", "#1a110c", "#2b1d12", "#0d0d0d", "#3a2a1a"].map((c) => new THREE.Color(c));
    people.forEach((p, i) => {
      const h = (p.n * 7 + p.r * 13) % 10;
      const scale = 0.88 + (h / 10) * 0.24;
      const lean = ((h % 3) - 1) * 0.06;
      tmp.rotation.set(-0.08, 0, lean);
      tmp.scale.setScalar(scale);
      tmp.position.set(p.x + lean * 0.4, p.y + 0.78 * scale + 0.08, p.z + 0.12);
      tmp.updateMatrix();
      bodies.current!.setMatrixAt(i, tmp.matrix);
      bodies.current!.setColorAt(i, clothes[h % clothes.length]);
      tmp.rotation.set(0, 0, 0);
      tmp.position.set(p.x + lean * 1.2, p.y + 0.78 * scale + 0.55 * scale + 0.08, p.z + 0.08);
      tmp.updateMatrix();
      heads.current!.setMatrixAt(i, tmp.matrix);
      heads.current!.setColorAt(i, hair[h % hair.length]);
      tmp.scale.setScalar(1);
    });
    [heads, bodies].forEach((m) => {
      m.current!.count = people.length;
      m.current!.instanceMatrix.needsUpdate = true;
      if (m.current!.instanceColor) m.current!.instanceColor.needsUpdate = true;
    });
  }, [people]);
  const max = ROWS.length * SEATS_PER_ROW;
  return (
    <group>
      <instancedMesh ref={bodies} args={[torsoGeo, undefined, max]}>
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[headGeo, undefined, max]}>
        <meshStandardMaterial roughness={0.7} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Lights: stairs, sconces, ceiling                                    */
/* ------------------------------------------------------------------ */

function StairLights() {
  const glow = useMemo(() => makeGlowTexture(), []);
  const aisles = useMemo(aisleXs, []);
  const items = useMemo(() => {
    const out: { x: number; y: number; z: number; w: number }[] = [];
    aisles.forEach((x, ai) => {
      const w = ai === 0 || ai === aisles.length - 1 ? HALL.sideWalkway : HALL.aisleWidth;
      for (let i = 1; i <= ROWS.length; i++) {
        out.push({ x, y: i * HALL.rowRise, z: TIER_START + i * HALL.rowDepth, w });
      }
    });
    return out;
  }, [aisles]);
  const leds = useRef<THREE.InstancedMesh>(null);
  const pools = useRef<THREE.InstancedMesh>(null);
  const seatLeds = useRef<THREE.InstancedMesh>(null);
  const seatEnds = useMemo(() => {
    const out: { x: number; y: number; z: number }[] = [];
    ROWS.forEach((_, r) => {
      let n = 1;
      for (const count of BLOCKS) {
        out.push({ x: seatX(n) - HALL.seatWidth / 2 - 0.045, y: rowY(r), z: rowZ(r) });
        out.push({ x: seatX(n + count - 1) + HALL.seatWidth / 2 + 0.045, y: rowY(r), z: rowZ(r) });
        n += count;
      }
    });
    return out;
  }, []);
  useLayoutEffect(() => {
    items.forEach((it, i) => {
      tmp.rotation.set(0, 0, 0);
      tmp.scale.set(it.w * 0.8, 1, 1);
      tmp.position.set(it.x, it.y - 0.05, it.z - 0.012);
      tmp.updateMatrix();
      leds.current!.setMatrixAt(i, tmp.matrix);
      tmp.rotation.set(-Math.PI / 2, 0, 0);
      tmp.scale.set(it.w * 1.1, 0.9, 1);
      tmp.position.set(it.x, it.y - HALL.rowRise + 0.004, it.z - 0.32);
      tmp.updateMatrix();
      pools.current!.setMatrixAt(i, tmp.matrix);
    });
    seatEnds.forEach((s, i) => {
      tmp.rotation.set(0, 0, 0);
      tmp.scale.set(1, 1, 1);
      tmp.position.set(s.x, s.y + 0.14, s.z + 0.1);
      tmp.updateMatrix();
      seatLeds.current!.setMatrixAt(i, tmp.matrix);
    });
    tmp.scale.set(1, 1, 1);
    [leds, pools, seatLeds].forEach((m) => (m.current!.instanceMatrix.needsUpdate = true));
  }, [items, seatEnds]);
  return (
    <group>
      <instancedMesh ref={leds} args={[undefined, undefined, items.length]}>
        <boxGeometry args={[1, 0.022, 0.012]} />
        <meshBasicMaterial color={new THREE.Color(3.2, 1.7, 0.6)} toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={pools} args={[undefined, undefined, items.length]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          map={glow}
          color="#ffae5a"
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
      <instancedMesh ref={seatLeds} args={[undefined, undefined, seatEnds.length]}>
        <boxGeometry args={[0.012, 0.05, 0.05]} />
        <meshBasicMaterial color={new THREE.Color(2.5, 1.3, 0.5)} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Sconces({ level }: { level: LightRef }) {
  const wash = useMemo(() => makeSconceWashTexture(), []);
  const zs = [-11, -7.2, -3.4, 0.4, 4.2];
  const lights = useRef<(THREE.PointLight | null)[]>([]);
  const glass = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4, 2.1, 1.1), toneMapped: false }),
    [],
  );
  const washMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: wash,
        color: "#ffb46a",
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [wash],
  );
  useFrame(({ clock }) => {
    const l = level.current;
    const flick = 1 + Math.sin(clock.elapsedTime * 13) * 0.006;
    const k = (0.28 + 0.72 * l) * flick;
    lights.current.forEach((p) => p && (p.intensity = 5.5 * k));
    glass.color.setRGB(3.4 * k, 2.1 * k, 1.1 * k);
    washMat.opacity = 0.75 * k;
  });
  const y = 5.0;
  let idx = 0;
  return (
    <group>
      {[-1, 1].map((side) =>
        zs.map((z) => {
          const i = idx++;
          const x = side * (W - 0.2);
          return (
            <group key={`${side}${z}`} position={[x, y, z]}>
              {/* wall wash */}
              <mesh position={[side * 0.015, 0, 0]} rotation={[0, -side * Math.PI / 2, 0]} material={washMat}>
                <planeGeometry args={[1.6, 3.4]} />
              </mesh>
              {/* brass back plate */}
              <mesh position={[side * 0.02, 0, 0]}>
                <boxGeometry args={[0.04, 0.78, 0.3]} />
                <meshStandardMaterial color="#c08a44" metalness={0.9} roughness={0.28} />
              </mesh>
              {/* tiered art-deco glass */}
              {[0.24, 0.08, -0.08, -0.24].map((dy, k) => (
                <mesh key={dy} position={[-side * 0.09, dy, 0]} material={glass}>
                  <cylinderGeometry args={[0.1 - k * 0.012, 0.1 - k * 0.012, 0.13, 20, 1, false, side > 0 ? Math.PI : 0, Math.PI]} />
                </mesh>
              ))}
              <mesh position={[-side * 0.09, 0.33, 0]}>
                <cylinderGeometry args={[0.11, 0.11, 0.03, 20]} />
                <meshStandardMaterial color="#c08a44" metalness={0.9} roughness={0.28} />
              </mesh>
              <pointLight
                ref={(el) => {
                  lights.current[i] = el;
                }}
                position={[-side * 0.45, 0, 0]}
                color="#ffad5c"
                intensity={5.5}
                distance={6.5}
                decay={1.8}
              />
            </group>
          );
        }),
      )}
    </group>
  );
}

function Ceiling({ level }: { level: LightRef }) {
  const downlights = useRef<THREE.InstancedMesh>(null);
  const glow = useMemo(() => makeGlowTexture(), []);
  const points = useMemo(() => {
    const out: [number, number][] = [];
    for (let x = -W + 1.4; x <= W - 1.3; x += 1.8)
      for (let z = HALL.screenZ + 2; z <= BACK_Z - 0.8; z += 1.9) out.push([x, z]);
    return out;
  }, []);
  const dlMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 2), toneMapped: false }),
    [],
  );
  const coveMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 0.7, 0.3), toneMapped: false }),
    [],
  );
  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: glow,
        color: "#ffd2a0",
        transparent: true,
        opacity: 0.35,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [glow],
  );
  const halos = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    points.forEach(([x, z], i) => {
      tmp.rotation.set(Math.PI / 2, 0, 0);
      tmp.scale.set(1, 1, 1);
      tmp.position.set(x, HALL.ceiling - 0.012, z);
      tmp.updateMatrix();
      downlights.current!.setMatrixAt(i, tmp.matrix);
      tmp.scale.set(0.6, 0.6, 1);
      tmp.position.set(x, HALL.ceiling - 0.006, z);
      tmp.updateMatrix();
      halos.current!.setMatrixAt(i, tmp.matrix);
    });
    tmp.scale.set(1, 1, 1);
    downlights.current!.instanceMatrix.needsUpdate = true;
    halos.current!.instanceMatrix.needsUpdate = true;
  }, [points]);
  useFrame(() => {
    const l = level.current;
    const k = 0.08 + 0.92 * l;
    dlMat.color.setRGB(3 * k, 2.6 * k, 2 * k);
    haloMat.opacity = 0.35 * k;
    const c = 0.35 + 0.65 * l;
    coveMat.color.setRGB(1.6 * c, 0.7 * c, 0.3 * c);
  });
  const depth = BACK_Z - (HALL.screenZ - 0.6);
  const midZ = (BACK_Z + HALL.screenZ - 0.6) / 2;
  return (
    <group>
      <mesh position={[0, HALL.ceiling, midZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W * 2, depth]} />
        <meshStandardMaterial color="#0d0808" roughness={1} />
      </mesh>
      {/* acoustic coffers */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[0, HALL.ceiling - 0.15, HALL.screenZ + 2 + i * 3.4]}>
          <boxGeometry args={[W * 2 - 0.6, 0.3, 0.12]} />
          <meshStandardMaterial color="#140c0b" roughness={0.9} />
        </mesh>
      ))}
      {/* cove light strips along walls */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (W - 0.35), HALL.ceiling - 0.32, midZ]} material={coveMat}>
          <boxGeometry args={[0.04, 0.04, depth - 1]} />
        </mesh>
      ))}
      <instancedMesh ref={downlights} args={[undefined, undefined, points.length]} material={dlMat}>
        <circleGeometry args={[0.07, 16]} />
      </instancedMesh>
      <instancedMesh ref={halos} args={[undefined, undefined, points.length]} material={haloMat}>
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Screen + curtains + projector                                       */
/* ------------------------------------------------------------------ */

const SHOTS = [
  { y: 0.5, zoom: 1, x: 0, drift: 0.05 },
  { y: 0.2, zoom: 0.72, x: 0.14, drift: -0.04 },
  { y: 0.62, zoom: 0.6, x: 0.3, drift: 0.05 },
  { y: 0.35, zoom: 0.8, x: 0.05, drift: 0.03 },
];

function Screen({ image, wide, level }: { image: string; wide: boolean; level: LightRef }) {
  const tex = useTexture(image);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const area = useRef<THREE.RectAreaLight>(null);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  }, [tex]);

  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(HALL.screenWidth, HALL.screenHeight, 48, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) / (HALL.screenWidth / 2);
      pos.setZ(i, 0.55 * x * x);
    }
    g.computeVertexNormals();
    return g;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const img = tex.image as { width: number; height: number } | undefined;
    const imgAspect = img ? img.width / img.height : wide ? 16 / 9 : 2 / 3;
    const screenAspect = HALL.screenWidth / HALL.screenHeight;
    const shotLen = 6.5;
    const idx = Math.floor(t / shotLen) % SHOTS.length;
    const local = (t % shotLen) / shotLen;
    const shot = SHOTS[idx];
    // fit width, crop height
    const baseRepY = Math.min(1, imgAspect / screenAspect);
    const zoom = shot.zoom * (1 - local * 0.06);
    const repX = zoom;
    const repY = baseRepY * zoom;
    tex.repeat.set(repX, repY);
    const ox = THREE.MathUtils.clamp(shot.x + shot.drift * local, 0, 1 - repX);
    const oy = THREE.MathUtils.clamp(shot.y * (1 - repY) + shot.drift * local, 0, 1 - repY);
    tex.offset.set(ox, oy);
    // dip-to-black at cuts, gentle projector flicker
    const edge = Math.min(local, 1 - local) * shotLen;
    const cut = THREE.MathUtils.smoothstep(edge, 0, 0.35);
    const flicker = 0.97 + Math.sin(t * 47) * 0.015 + Math.sin(t * 13) * 0.015;
    const lit = (0.55 + 0.6 * (1 - level.current)) * cut * flicker;
    if (mat.current) mat.current.color.setScalar(lit);
    if (area.current) area.current.intensity = 1.2 + 4.2 * lit;
  });

  return (
    <group position={[0, SCREEN_CY, HALL.screenZ]}>
      {/* black masking frame */}
      <mesh position={[0, 0, -0.06]}>
        <planeGeometry args={[HALL.screenWidth + 0.8, HALL.screenHeight + 0.6]} />
        <meshStandardMaterial color="#020202" roughness={1} />
      </mesh>
      <mesh geometry={geo}>
        <meshBasicMaterial ref={mat} map={tex} toneMapped={false} />
      </mesh>
      <rectAreaLight
        ref={area}
        width={HALL.screenWidth}
        height={HALL.screenHeight}
        color="#cfd9ff"
        intensity={3}
        position={[0, 0, 0.6]}
        rotation={[0, Math.PI, 0]}
      />
    </group>
  );
}

function Curtains() {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(2.6, HALL.ceiling - 0.4, 90, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 9) * 0.09 + Math.sin(x * 23) * 0.02);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const valance = useMemo(() => {
    const g = new THREE.PlaneGeometry(HALL.screenWidth + 5, 1.1, 160, 1);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      pos.setZ(i, Math.sin(x * 8) * 0.07);
    }
    g.computeVertexNormals();
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#6e0c14",
        roughness: 0.8,
        sheen: 1,
        sheenRoughness: 0.4,
        sheenColor: new THREE.Color("#ff5a5a"),
        side: THREE.DoubleSide,
      }),
    [],
  );
  const cy = (HALL.ceiling - 0.4) / 2 + 0.2;
  return (
    <group position={[0, 0, HALL.screenZ + 0.35]}>
      {[-1, 1].map((s) => (
        <mesh key={s} geometry={geo} material={mat} position={[s * (HALL.screenWidth / 2 + 1.1), cy, 0]} />
      ))}
      <mesh geometry={valance} material={mat} position={[0, HALL.screenBottom + HALL.screenHeight + 0.75, 0.05]} />
    </group>
  );
}

function ProjectorBeam({ level }: { level: LightRef }) {
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const origin = new THREE.Vector3(0, 7.7, BACK_Z - 0.05);
  const target = new THREE.Vector3(0, SCREEN_CY, HALL.screenZ);
  const len = origin.distanceTo(target);
  const mid = origin.clone().add(target).multiplyScalar(0.5);
  const quat = useMemo(() => {
    const dir = target.clone().sub(origin).normalize();
    return new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useFrame(({ clock }) => {
    if (mat.current) {
      mat.current.opacity = (0.012 + 0.05 * (1 - level.current)) * (0.95 + Math.sin(clock.elapsedTime * 31) * 0.05);
    }
  });
  return (
    <group>
      <mesh position={mid} quaternion={quat} scale={[HALL.screenWidth / HALL.screenHeight, 1, 1]}>
        <coneGeometry args={[(HALL.screenHeight / 2) * Math.SQRT2 + 0.2, len, 4, 1, true, Math.PI / 4]} />
        <meshBasicMaterial
          ref={mat}
          color="#b8c8ff"
          transparent
          opacity={0.03}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
          fog={false}
        />
      </mesh>
      {/* projection window */}
      <mesh position={[0, 7.7, BACK_Z - 0.02]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[0.5, 0.3]} />
        <meshBasicMaterial color={new THREE.Color(6, 6, 7)} toneMapped={false} />
      </mesh>
      <Sparkles count={160} scale={[5, 3, 18]} position={[0, 6.2, -3]} size={1.6} speed={0.15} opacity={0.35} color="#dfe6ff" />
    </group>
  );
}

function ExitSigns() {
  const tex = useMemo(() => makeSignTexture("EXIT", "#eafff0", "#0b8a3a"), []);
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.6, 1.6, 1.6), toneMapped: false }),
    [tex],
  );
  return (
    <group>
      {[-1, 1].map((s) => (
        <mesh key={`b${s}`} position={[s * DOOR_X, BACK_FLOOR + 2.65, BACK_Z - 0.04]} rotation={[0, Math.PI, 0]} material={mat}>
          <planeGeometry args={[0.55, 0.2]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`f${s}`} position={[s * (W - 0.02), 2.7, HALL.screenZ + 2.4]} rotation={[0, -s * Math.PI / 2, 0]} material={mat}>
          <planeGeometry args={[0.55, 0.2]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera: walk in from the door, down the aisle, into the row, sit.   */
/* ------------------------------------------------------------------ */

const EYE_STANDING = 1.65;
const EYE_SEATED = 1.14;
const WALK_SPEED = 1.7;

function buildPath(rowIndex: number, seatNum: number) {
  const xs = aisleXs();
  let block = 0;
  let acc = 0;
  for (let b = 0; b < BLOCKS.length; b++) {
    if (seatNum <= acc + BLOCKS[b]) {
      block = b;
      break;
    }
    acc += BLOCKS[b];
  }
  const sx = seatX(seatNum);
  const candidates = [xs[block], xs[block + 1]];
  const aisle = candidates.reduce((a, b) => (Math.abs(b - sx) < Math.abs(a - sx) ? b : a));
  const legZ = rowZ(rowIndex) - 0.44;
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(DOOR_X, BACK_Z - 0.35),
    new THREE.Vector2(DOOR_X, CROSS_Z + 0.4),
    new THREE.Vector2(aisle, CROSS_Z),
    new THREE.Vector2(aisle, legZ),
    new THREE.Vector2(sx, legZ),
  ];
  // de-duplicate zero-length legs
  const clean = pts.filter((p, i) => i === 0 || p.distanceTo(pts[i - 1]) > 0.01);
  const lens = clean.slice(1).map((p, i) => p.distanceTo(clean[i]));
  const total = lens.reduce((a, b) => a + b, 0);
  return { pts: clean, lens, total, seat: new THREE.Vector2(sx, rowZ(rowIndex) + 0.02), rowFloor: rowY(rowIndex) };
}

function samplePath(path: ReturnType<typeof buildPath>, d: number) {
  let rem = d;
  for (let i = 0; i < path.lens.length; i++) {
    if (rem <= path.lens[i]) {
      const a = path.pts[i];
      const b = path.pts[i + 1];
      const t = path.lens[i] === 0 ? 1 : rem / path.lens[i];
      return { p: a.clone().lerp(b, t), dir: b.clone().sub(a).normalize(), seg: i };
    }
    rem -= path.lens[i];
  }
  const n = path.pts.length - 1;
  return { p: path.pts[n].clone(), dir: path.pts[n].clone().sub(path.pts[n - 1]).normalize(), seg: n - 1 };
}

function angleLerp(a: number, b: number, t: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * t;
}

function CameraRig({ rowIndex, seatNum, replayKey, skipKey, onArrived }: SceneProps) {
  const { camera, gl } = useThree();
  const path = useMemo(() => buildPath(rowIndex, seatNum), [rowIndex, seatNum]);
  const state = useRef({
    phase: "walk" as "walk" | "sit" | "seated",
    dist: 0,
    sitT: 0,
    pos: new THREE.Vector3(),
    yaw: 0,
    pitch: 0,
    lookYaw: 0,
    lookPitch: 0,
    lastInteract: 0,
    arrivedFired: false,
  });
  const arrivedRef = useRef(onArrived);
  arrivedRef.current = onArrived;

  const reset = (skip: boolean) => {
    const s = state.current;
    s.dist = skip ? path.total : 0;
    s.sitT = skip ? 1 : 0;
    s.phase = skip ? "seated" : "walk";
    s.arrivedFired = false;
    s.lookYaw = 0;
    s.lookPitch = 0;
    if (skip) {
      const eyeY = path.rowFloor + EYE_SEATED;
      s.pos.set(path.seat.x, eyeY, path.seat.y);
      const dx = -s.pos.x;
      const dz = HALL.screenZ - s.pos.z;
      s.yaw = Math.atan2(-dx, -dz);
      s.pitch = Math.atan2(SCREEN_CY - eyeY, Math.hypot(dx, dz));
    } else {
      const p = path.pts[0];
      s.pos.set(p.x, floorYAt(p.y) + EYE_STANDING, p.y);
      s.yaw = Math.PI * 0.08;
      s.pitch = -0.02;
    }
  };

  useEffect(() => {
    reset(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, replayKey]);
  useEffect(() => {
    if (skipKey > 0) reset(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipKey]);

  // Drag to look around once seated
  useEffect(() => {
    const el = gl.domElement;
    let dragging = false;
    let lx = 0;
    let ly = 0;
    const down = (e: PointerEvent) => {
      dragging = true;
      lx = e.clientX;
      ly = e.clientY;
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      const s = state.current;
      s.lookYaw = THREE.MathUtils.clamp(s.lookYaw + (e.clientX - lx) * 0.004, -1.6, 1.6);
      s.lookPitch = THREE.MathUtils.clamp(s.lookPitch + (e.clientY - ly) * 0.003, -0.6, 0.7);
      s.lastInteract = performance.now();
      lx = e.clientX;
      ly = e.clientY;
    };
    const up = () => {
      dragging = false;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.style.touchAction = "none";
    el.style.cursor = "grab";
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = state.current;
    const t = clock.elapsedTime;
    const target = new THREE.Vector3();
    let desiredYaw = s.yaw;
    let desiredPitch = s.pitch;

    if (s.phase === "walk") {
      // ease in at start, slow down near the seat
      const remaining = path.total - s.dist;
      const speed = WALK_SPEED * Math.min(1, 0.35 + s.dist * 0.6) * Math.min(1, 0.3 + remaining * 0.7);
      s.dist = Math.min(path.total, s.dist + speed * dt);
      const { p, dir, seg } = samplePath(path, s.dist);
      const bob = Math.sin(s.dist * (Math.PI * 2) / 1.3) * 0.028;
      const sway = Math.sin(s.dist * Math.PI / 1.3) * 0.015;
      const y = (seg === path.lens.length - 1 ? path.rowFloor : floorYAt(p.y)) + EYE_STANDING + bob;
      target.set(p.x + sway * dir.y, y, p.y - sway * dir.x);
      const walkYaw = Math.atan2(-dir.x, -dir.y);
      const sdx = -p.x;
      const sdz = HALL.screenZ - p.y;
      const screenYaw = Math.atan2(-sdx, -sdz);
      const inRow = seg === path.lens.length - 1;
      const onStairs = seg === path.lens.length - 2;
      desiredYaw = inRow ? angleLerp(walkYaw, screenYaw, 0.55) : onStairs ? angleLerp(walkYaw, screenYaw, 0.25) : walkYaw;
      desiredPitch = onStairs ? -0.2 : -0.05;
      if (s.dist >= path.total - 0.001) s.phase = "sit";
    } else {
      if (s.phase === "sit") {
        s.sitT = Math.min(1, s.sitT + dt / 1.6);
        if (s.sitT >= 1) s.phase = "seated";
      }
      const e = s.sitT * s.sitT * (3 - 2 * s.sitT);
      const legZ = rowZ(rowIndex) - 0.44;
      const z = THREE.MathUtils.lerp(legZ, path.seat.y, e);
      const dip = Math.sin(e * Math.PI) * 0.06; // lean forward as you sit
      const breathe = s.phase === "seated" ? Math.sin(t * 1.4) * 0.006 : 0;
      const y = path.rowFloor + THREE.MathUtils.lerp(EYE_STANDING, EYE_SEATED, e) - dip + breathe;
      target.set(path.seat.x, y, z - dip);
      const dx = -path.seat.x;
      const dz = HALL.screenZ - z;
      desiredYaw = Math.atan2(-dx, -dz);
      desiredPitch = Math.atan2(SCREEN_CY - y, Math.hypot(dx, dz)) - dip * 1.5;
      if (s.phase === "seated") {
        desiredYaw += Math.sin(t * 0.21) * 0.012 - s.lookYaw;
        desiredPitch += Math.sin(t * 0.17) * 0.006 - s.lookPitch;
        if (performance.now() - s.lastInteract > 4000) {
          s.lookYaw *= 1 - Math.min(1, dt * 0.6);
          s.lookPitch *= 1 - Math.min(1, dt * 0.6);
        }
        if (!s.arrivedFired) {
          s.arrivedFired = true;
          arrivedRef.current();
        }
      }
    }

    const k = 1 - Math.exp(-dt * (s.phase === "walk" ? 5 : 6));
    s.pos.lerp(target, k);
    const rk = 1 - Math.exp(-dt * (s.phase === "seated" ? 4 : 2.6));
    s.yaw = angleLerp(s.yaw, desiredYaw, rk);
    s.pitch += (desiredPitch - s.pitch) * rk;
    camera.position.copy(s.pos);
    camera.rotation.order = "YXZ";
    camera.rotation.set(s.pitch, s.yaw, 0);
  });

  return null;
}
