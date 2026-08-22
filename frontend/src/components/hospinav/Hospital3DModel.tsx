import { Canvas, useFrame } from "@react-three/fiber";
import { Edges, Line, OrbitControls, Sparkles } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Layers, Navigation2, RotateCcw } from "lucide-react";
import { CANVAS, CORRIDOR, floorById, FLOORS } from "@/lib/hospital/floors";
import { RING, roomRects } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import type { SpaceDef, SpaceType } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const SCALE = 0.01;
const FLOOR_GAP = 1.45;
const FLOOR_THICKNESS = 0.12;
const SPACE_HEIGHT = 0.42;
const FLOOR_CENTER = 1.5;
const CLOUD_RADIUS_MIN = 6.5;
const CLOUD_RADIUS_MAX = 10;
const CLOUD_HEIGHT_SPREAD = 5.5;
const FLOAT_SPEED = 2.2;
const CAMERA_LERP = 1.6;
const SHELL_MARGIN = 0.9;

type Mode = "idle" | "navigating";
type ManualView = "auto" | Mode;

const SPACE_COLORS: Partial<Record<SpaceType, string>> = {
  department: "#5b8def",
  emergency: "#1d4ed8",
  icu: "#1d4ed8",
  ot: "#1e3a5f",
  lift: "#eef4fb",
  stairs: "#dbe6f5",
  ramp: "#dbe6f5",
  aed: "#7fb3e8",
  firstaid: "#7fb3e8",
  exit: "#7fb3e8",
  entrance: "#bcdcf7",
  reception: "#bcdcf7",
  pharmacy: "#bcdcf7",
  lab: "#bcdcf7",
  radiology: "#bcdcf7",
  billing: "#bcdcf7",
  cafeteria: "#bcdcf7",
};

const floorY = (level: number) => (level - FLOOR_CENTER) * FLOOR_GAP;
const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;

function useCloudOffsets() {
  return useMemo(() => {
    const offsets: Record<string, THREE.Vector3> = {};
    FLOORS.forEach((floor, index) => {
      const angle = (index / Math.max(1, FLOORS.length)) * Math.PI * 2 + (index * 0.83) % 1;
      const radiusJitter = ((index * 37) % 100) / 100;
      const heightJitter = ((index * 53) % 100) / 100 - 0.5;
      const radius = CLOUD_RADIUS_MIN + radiusJitter * (CLOUD_RADIUS_MAX - CLOUD_RADIUS_MIN);
      offsets[floor.id] = new THREE.Vector3(
        Math.cos(angle) * radius,
        heightJitter * CLOUD_HEIGHT_SPREAD - floorY(floor.level),
        Math.sin(angle) * radius,
      );
    });
    return offsets;
  }, []);
}

function FloatingFloor({
  floorId,
  cloudOffset,
  visible,
  children,
}: {
  floorId: string;
  cloudOffset: THREE.Vector3;
  visible: boolean;
  children: ReactNode;
}) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.position.lerp(cloudOffset, Math.min(1, delta * FLOAT_SPEED));
    const targetScale = visible ? 1 : 0.0001;
    const scale = THREE.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, delta * (FLOAT_SPEED + 0.6)));
    group.scale.setScalar(scale);
    group.rotation.y += delta * (visible ? 0.05 : 0.02);
  });

  return <group ref={groupRef} name={`floating-floor-${floorId}`}>{children}</group>;
}

function BuildingShell({ visible }: { visible: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const width = (RING.x2 - RING.x1) * SCALE + SHELL_MARGIN;
  const depth = (RING.yBottom - RING.yTop) * SCALE + SHELL_MARGIN;
  const storyHeight = FLOOR_GAP;
  const baseY = floorY(1) - FLOOR_GAP / 2;
  const topFloor = FLOORS[FLOORS.length - 1];

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const scale = THREE.MathUtils.lerp(group.scale.x, visible ? 1 : 0.0001, Math.min(1, delta * FLOAT_SPEED));
    group.scale.setScalar(scale);
    group.visible = scale > 0.01;
  });

  return (
    <group ref={groupRef}>
      {FLOORS.map((floor) => {
        const y = floorY(floor.level);
        return <group key={`story-${floor.id}`}>
          <mesh position={[0, y, 0]}>
            <boxGeometry args={[width, storyHeight * 0.92, depth]} />
            <meshStandardMaterial color="#f5f9fd" roughness={0.5} />
            <Edges color="#c3d9f2" linewidth={1} />
          </mesh>
          <mesh position={[0, y - storyHeight * 0.1, 0]}>
            <boxGeometry args={[width * 1.003, storyHeight * 0.22, depth * 1.003]} />
            <meshStandardMaterial color="#4f8fe0" transparent opacity={0.88} roughness={0.2} metalness={0.15} />
          </mesh>
        </group>;
      })}
      <mesh position={[0, floorY(topFloor?.level ?? FLOOR_CENTER) + storyHeight * 0.62, 0]}>
        <boxGeometry args={[width * 0.32, storyHeight * 0.28, depth * 0.32]} />
        <meshStandardMaterial color="#dce8f7" roughness={0.45} />
      </mesh>
      <mesh position={[0, baseY + 0.06, depth / 2 + 0.16]}>
        <boxGeometry args={[width * 0.32, 0.05, 0.32]} />
        <meshStandardMaterial color="#4f8fe0" />
      </mesh>
      <mesh position={[0, baseY + 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width * 2.3, depth * 2.3]} />
        <meshStandardMaterial color="#eaf1fa" roughness={1} />
      </mesh>
    </group>
  );
}

function SpaceBlock({
  space,
  floorLevel,
  status,
  selected,
  onSelect,
}: {
  space: SpaceDef;
  floorLevel: number;
  status: string;
  selected: boolean;
  onSelect: () => void;
}) {
  const opacity = status === "open" ? 0.96 : 0.35;
  const color = selected ? "#f7c948" : (SPACE_COLORS[space.type] ?? "#718096");
  const centerY = floorY(floorLevel) + FLOOR_THICKNESS / 2 + SPACE_HEIGHT / 2;

  return (
    <group onClick={(event) => { event.stopPropagation(); onSelect(); }}>
      <mesh position={[modelX(space.x + space.w / 2), centerY, modelZ(space.y + space.h / 2)]}>
        <boxGeometry args={[space.w * SCALE, SPACE_HEIGHT, space.h * SCALE]} />
        <meshStandardMaterial color={color} transparent opacity={opacity} roughness={0.78} />
        <Edges color={selected ? "#fff4a8" : "#24364d"} linewidth={selected ? 2.5 : 1} />
      </mesh>
      {roomRects(space).map((room) => (
        <group key={room.room.no}>
          <mesh position={[modelX(room.x + room.w / 2), centerY + SPACE_HEIGHT / 2 + 0.012, modelZ(room.y + room.h / 2)]}>
            <boxGeometry args={[room.w * SCALE, 0.025, room.h * SCALE]} />
            <meshBasicMaterial color="#e9eef5" transparent opacity={status === "open" ? 0.1 : 0.04} />
            <Edges color="#b8c7d9" linewidth={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function HospitalScene({ mode, activeFloorIds }: { mode: Mode; activeFloorIds: string[] }) {
  const { activeFloorId, route, simIndex, selectedSpaceId, selectSpace, closures } = useHospinav();
  const cloudOffsets = useCloudOffsets();
  const routePoints = useMemo(() => route?.nodes.map((node) => {
    const offset = cloudOffsets[node.floorId] ?? new THREE.Vector3();
    return [modelX(node.x) + offset.x, floorY(floorById(node.floorId).level) + 0.38 + offset.y, modelZ(node.y) + offset.z] as [number, number, number];
  }) ?? [], [route, cloudOffsets]);
  const walker = route?.nodes[Math.min(simIndex, Math.max(0, (route?.nodes.length ?? 1) - 1))];
  const walkerOffset = walker ? (cloudOffsets[walker.floorId] ?? new THREE.Vector3()) : null;

  return (
    <>
      <ambientLight intensity={1.35} color="#f4f8ff" />
      <directionalLight castShadow position={[5, 10, 6]} intensity={1.9} shadow-mapSize={[2048, 2048]} color="#ffffff" />
      <directionalLight position={[-6, 4, -4]} intensity={0.5} color="#bcdcf7" />
      <BuildingShell visible={mode === "idle"} />
      {mode === "idle" && <Sparkles count={50} scale={[16, 8, 16]} size={2} speed={0.2} opacity={0.3} color="#bcdcf7" />}

      {FLOORS.map((floor) => {
        const y = floorY(floor.level);
        const active = floor.id === activeFloorId;
        const visible = mode === "idle" || activeFloorIds.includes(floor.id);
        const cloudOffset = cloudOffsets[floor.id];
        if (!cloudOffset) return null;
        return (
          <FloatingFloor key={floor.id} floorId={floor.id} cloudOffset={cloudOffset} visible={visible}>
            <mesh position={[0, y, 0]} receiveShadow>
              <boxGeometry args={[(RING.x2 - RING.x1) * SCALE, FLOOR_THICKNESS, (RING.yBottom - RING.yTop) * SCALE]} />
              <meshStandardMaterial color={active ? "#eaf2fb" : "#dbe6f5"} transparent opacity={active ? 0.98 : 0.7} roughness={0.7} />
              <Edges color={active ? "#5b8def" : "#a9c8ea"} linewidth={active ? 1.8 : 1} />
            </mesh>
            <mesh position={[modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2), y + FLOOR_THICKNESS / 2 + 0.008, modelZ(CORRIDOR.band.y + CORRIDOR.band.h / 2)]}>
              <boxGeometry args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.025, CORRIDOR.band.h * SCALE]} />
              <meshStandardMaterial color="#bcd6f2" transparent opacity={active ? 0.95 : 0.55} />
            </mesh>
            {floor.spaces.map((space) => (
              <SpaceBlock
                key={space.id}
                space={space}
                floorLevel={floor.level}
                status={closures[`n-${floor.id}-${space.id}`] ?? "open"}
                selected={active && selectedSpaceId === space.id}
                onSelect={() => { if (active) selectSpace(selectedSpaceId === space.id ? null : space.id); }}
              />
            ))}
          </FloatingFloor>
        );
      })}

      {mode === "navigating" && routePoints.length > 1 && <Line points={routePoints} color="#1d4ed8" lineWidth={4} transparent opacity={0.95} />}
      {mode === "navigating" && walker && walkerOffset && <mesh position={[modelX(walker.x) + walkerOffset.x, floorY(floorById(walker.floorId).level) + 0.55 + walkerOffset.y, modelZ(walker.y) + walkerOffset.z]} castShadow>
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshStandardMaterial color="#ffffff" emissive="#1d4ed8" emissiveIntensity={1.3} />
      </mesh>}
    </>
  );
}

function useSceneFraming(mode: Mode, activeFloorIds: string[], cloudOffsets: Record<string, THREE.Vector3>) {
  return useMemo(() => {
    if (mode === "navigating" && activeFloorIds.length > 0) {
      const box = new THREE.Box3();
      activeFloorIds.forEach((id) => { const point = cloudOffsets[id]; if (point) box.expandByPoint(point); });
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      const radius = Math.max(size.length() / 2, 2.5);
      return { target: center, position: new THREE.Vector3(center.x + radius * 1.6, center.y + radius * 1.2 + 1.4, center.z + radius * 1.6) };
    }
    const buildingHeight = FLOORS.length * FLOOR_GAP;
    const radius = CLOUD_RADIUS_MAX + buildingHeight * 0.35;
    return { target: new THREE.Vector3(0, 0, 0), position: new THREE.Vector3(radius * 1.05, radius * 0.8 + buildingHeight * 0.2, radius * 1.05) };
  }, [mode, activeFloorIds, cloudOffsets]);
}

function CameraRig({ target, position, controlsRef }: { target: THREE.Vector3; position: THREE.Vector3; controlsRef: React.RefObject<OrbitControlsImpl> }) {
  useFrame((state, delta) => {
    state.camera.position.lerp(position, Math.min(1, delta * CAMERA_LERP));
    if (controlsRef.current) {
      controlsRef.current.target.lerp(target, Math.min(1, delta * CAMERA_LERP));
      controlsRef.current.update();
    }
  });
  return null;
}

function ModelLabels({ mode }: { mode: Mode }) {
  const { activeFloorId } = useHospinav();
  const floor = floorById(activeFloorId);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-3 bottom-3 rounded-md border border-blue-200 bg-white/85 px-2 py-1 text-[10px] font-semibold tracking-[0.14em] text-blue-700 backdrop-blur">
        {mode === "navigating" ? floor.name.toUpperCase() : "EXTERIOR OVERVIEW"}
      </div>
    </div>
  );
}

export function Hospital3DModel({ className }: { className?: string }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { route } = useHospinav();
  const [manualView, setManualView] = useState<ManualView>("auto");
  const mode: Mode = manualView === "auto" ? (route ? "navigating" : "idle") : manualView;
  const cloudOffsets = useCloudOffsets();
  const activeFloorIds = useMemo(() => route ? Array.from(new Set(route.nodes.map((node) => node.floorId))) : [], [route]);
  const framing = useSceneFraming(mode, activeFloorIds, cloudOffsets);

  return (
    <div className={cn("hospital-3d-model relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-sky-50 to-blue-100", className)}>
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ alpha: true }}
        style={{ width: "100%", height: "100%" }}
        camera={{ position: [framing.position.x, framing.position.y, framing.position.z], fov: 42 }}
      >
        <HospitalScene mode={mode} activeFloorIds={activeFloorIds} />
        <CameraRig target={framing.target} position={framing.position} controlsRef={controlsRef} />
        <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} minDistance={3} maxDistance={30} />
      </Canvas>
      <ModelLabels mode={mode} />
      <div className="pointer-events-none absolute right-14 top-3 rounded-md border border-blue-200 bg-white/85 px-3 py-2 text-xs text-blue-700 backdrop-blur">
        {mode === "navigating" ? "Route floors" : "Building + floor cluster"}
      </div>
      <div className="absolute left-3 top-3 flex gap-1.5">
        <Button type="button" variant={mode === "idle" ? "default" : "secondary"} size="sm" className="gap-1.5" onClick={() => setManualView(manualView === "idle" ? "auto" : "idle")}>
          <Layers className="size-3.5" />
          Overview
        </Button>
        <Button type="button" variant={mode === "navigating" ? "default" : "secondary"} size="sm" className="gap-1.5" onClick={() => setManualView(manualView === "navigating" ? "auto" : "navigating")}>
          <Navigation2 className="size-3.5" />
          Navigate
        </Button>
      </div>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        title="Reset camera"
        aria-label="Reset camera"
        className="absolute right-3 top-3 shadow-lg"
        onClick={() => { setManualView("auto"); controlsRef.current?.reset(); }}
      >
        <RotateCcw className="size-4" />
      </Button>
    </div>
  );
}
