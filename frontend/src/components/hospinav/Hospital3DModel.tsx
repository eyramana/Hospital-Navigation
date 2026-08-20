import { Canvas } from "@react-three/fiber";
import { Edges, Line, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useRef } from "react";
import { RotateCcw } from "lucide-react";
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

const SPACE_COLORS: Partial<Record<SpaceType, string>> = {
  department: "#5b8def",
  emergency: "#ef6b73",
  icu: "#ef6b73",
  ot: "#8d7bea",
  lift: "#e9a93b",
  stairs: "#d8872d",
  ramp: "#d8872d",
  aed: "#e65f72",
  firstaid: "#e65f72",
  exit: "#e65f72",
  entrance: "#4dbb91",
  reception: "#4dbb91",
  pharmacy: "#4dbb91",
  lab: "#4dbb91",
  radiology: "#4dbb91",
  billing: "#4dbb91",
  cafeteria: "#4dbb91",
};

const floorY = (level: number) => (level - FLOOR_CENTER) * FLOOR_GAP;
const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;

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

function HospitalScene() {
  const { activeFloorId, route, simIndex, selectedSpaceId, selectSpace, closures } = useHospinav();
  const routePoints = route?.nodes.map((node) => [modelX(node.x), floorY(floorById(node.floorId).level) + 0.38, modelZ(node.y)] as [number, number, number]) ?? [];
  const walker = route?.nodes[Math.min(simIndex, Math.max(0, (route?.nodes.length ?? 1) - 1))];

  return (
    <>
      <color attach="background" args={["#0b1422"]} />
      <ambientLight intensity={1.2} />
      <directionalLight castShadow position={[4, 9, 5]} intensity={2.4} shadow-mapSize={[2048, 2048]} />
      <directionalLight position={[-6, 4, -4]} intensity={0.65} color="#8cb8ff" />

      {FLOORS.map((floor) => {
        const y = floorY(floor.level);
        const active = floor.id === activeFloorId;
        return (
          <group key={floor.id}>
            <mesh position={[0, y, 0]} receiveShadow>
              <boxGeometry args={[(RING.x2 - RING.x1) * SCALE, FLOOR_THICKNESS, (RING.yBottom - RING.yTop) * SCALE]} />
              <meshStandardMaterial color={active ? "#22344b" : "#18283b"} transparent opacity={active ? 0.98 : 0.64} roughness={0.9} />
              <Edges color={active ? "#7ea6d8" : "#3c536c"} linewidth={active ? 1.8 : 1} />
            </mesh>
            <mesh position={[modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2), y + FLOOR_THICKNESS / 2 + 0.008, modelZ(CORRIDOR.band.y + CORRIDOR.band.h / 2)]}>
              <boxGeometry args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.025, CORRIDOR.band.h * SCALE]} />
              <meshStandardMaterial color="#314761" transparent opacity={active ? 0.95 : 0.5} />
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
          </group>
        );
      })}

      {routePoints.length > 1 && <Line points={routePoints} color="#f7c948" lineWidth={4} transparent opacity={0.92} />}      
      {walker && <mesh position={[modelX(walker.x), floorY(floorById(walker.floorId).level) + 0.55, modelZ(walker.y)]} castShadow>
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshStandardMaterial color="#fff1a6" emissive="#f7c948" emissiveIntensity={1.6} />
      </mesh>}
      <gridHelper args={[12, 24, "#263c54", "#16273a"]} position={[0, -2.35, 0]} />
    </>
  );
}

function ModelLabels() {
  const { activeFloorId } = useHospinav();
  const floor = floorById(activeFloorId);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-3 bottom-3 rounded-md border border-slate-600/70 bg-slate-950/75 px-2 py-1 text-[10px] font-semibold tracking-[0.14em] text-blue-200 backdrop-blur">
        {floor.name.toUpperCase()}
      </div>
    </div>
  );
}

export function Hospital3DModel({ className }: { className?: string }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);

  return (
    <div className={cn("hospital-3d-model relative overflow-hidden rounded-2xl border border-slate-700 bg-[#0b1422]", className)}>
      <Canvas
        shadows
        dpr={[1, 2]}
        style={{ width: "100%", height: "100%" }}
        camera={{ position: [8.8, 8.2, 8.8], fov: 42 }}
      >
        <HospitalScene />
        <OrbitControls ref={controlsRef} makeDefault enableDamping dampingFactor={0.08} minDistance={5} maxDistance={22} target={[0, 0, 0]} />
      </Canvas>
      <ModelLabels />
      <div className="pointer-events-none absolute right-14 top-3 rounded-md border border-slate-600/70 bg-slate-950/70 px-3 py-2 text-xs text-slate-200 backdrop-blur">
        Architectural model view
      </div>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        title="Reset 3D view"
        aria-label="Reset 3D view"
        className="absolute right-3 top-3 shadow-lg"
        onClick={() => controlsRef.current?.reset()}
      >
        <RotateCcw className="size-4" />
      </Button>
    </div>
  );
}
