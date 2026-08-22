import { Canvas, useFrame } from "@react-three/fiber";
<<<<<<< HEAD
import { Edges, Html, Line, OrbitControls, Sparkles } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import {
  Layers,
  Navigation2,
  RotateCcw,
  Compass,
  Filter,
  Plus,
  Minus,
  LocateFixed,
  Crosshair,
  Map as MapIcon,
  Cuboid,
} from "lucide-react";
import { CANVAS, CORRIDOR, floorById, FLOORS } from "@/lib/hospital/floors";
import { RING, roomRects, NODES } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import type { SpaceDef, SpaceType } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

// Scale factors
=======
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

>>>>>>> origin/main
const SCALE = 0.01;
const FLOOR_GAP = 1.45;
const FLOOR_THICKNESS = 0.12;
const SPACE_HEIGHT = 0.42;
const FLOOR_CENTER = 1.5;
<<<<<<< HEAD
const SHELL_MARGIN = 0.9;

=======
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

>>>>>>> origin/main
const floorY = (level: number) => (level - FLOOR_CENTER) * FLOOR_GAP;
const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;

<<<<<<< HEAD
// Blue & White color system hierarchy
const SPACE_COLORS: Partial<Record<SpaceType, string>> = {
  department: "#3b82f6", // Medium blue
  emergency: "#2563eb",  // Strong blue
  icu: "#1d4ed8",        // Deep blue
  ot: "#1e3a8a",         // Dark blue
  lift: "#0284c7",        // Sky blue
  stairs: "#64748b",      // Blue gray
  ramp: "#0284c7",
  aed: "#3b82f6",
  firstaid: "#3b82f6",
  exit: "#0284c7",
  entrance: "#38bdf8",    // Light blue
  reception: "#0284c7",
  pharmacy: "#2563eb",
  lab: "#3b82f6",
  radiology: "#1d4ed8",
  billing: "#64748b",
  cafeteria: "#64748b",
  toilet: "#94a3b8",
  waiting: "#94a3b8",
};

function LowPolyTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Trunk */}
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.06, 0.09, 0.6, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      {/* Foliage tier 1 */}
      <mesh position={[0, 0.75, 0]}>
        <coneGeometry args={[0.42, 0.7, 6]} />
        <meshStandardMaterial color="#059669" roughness={0.7} />
      </mesh>
      {/* Foliage tier 2 */}
      <mesh position={[0, 1.1, 0]}>
        <coneGeometry args={[0.3, 0.55, 6]} />
        <meshStandardMaterial color="#10b981" roughness={0.7} />
      </mesh>
    </group>
  );
}

function CampusEnvironment({ baseY }: { baseY: number }) {
  const treePositions: [number, number, number][] = [
    [-6.5, baseY, -4.5],
    [-4.5, baseY, -4.8],
    [5.5, baseY, -4.6],
    [7.2, baseY, -4.2],
    [-7.0, baseY, 3.8],
    [-5.8, baseY, 5.2],
    [6.2, baseY, 4.2],
    [7.5, baseY, 5.0],
  ];

  return (
    <group>
      {/* Clean White Campus Ground Base */}
      <mesh position={[0, baseY + 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 18]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.95} />
      </mesh>

      {/* Main Hospital Entrance Canopy & Glass Portal */}
      <group position={[-2.8, baseY, -0.8]}>
        {/* Canopy Roof */}
        <mesh position={[0, 0.55, 0]}>
          <boxGeometry args={[1.6, 0.1, 1.4]} />
          <meshStandardMaterial color="#ffffff" roughness={0.3} />
          <Edges color="#2563eb" linewidth={2} />
        </mesh>
        {/* Support Pillars */}
        <mesh position={[-0.7, 0.28, -0.6]}>
          <cylinderGeometry args={[0.04, 0.04, 0.55, 8]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <mesh position={[0.7, 0.28, -0.6]}>
          <cylinderGeometry args={[0.04, 0.04, 0.55, 8]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        {/* Glass Doors */}
        <mesh position={[0, 0.3, 0.6]}>
          <boxGeometry args={[0.9, 0.6, 0.04]} />
          <meshStandardMaterial color="#60a5fa" transparent opacity={0.7} roughness={0.1} />
        </mesh>
      </group>

      {/* Organized Car Parking Area A & B */}
      <mesh position={[0.5, baseY + 0.02, 3.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.5, 3.2]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.85} />
      </mesh>
      
      {/* White Parking Bay Dividers */}
      {[-3.5, -2.0, -0.5, 1.0, 2.5, 4.0].map((x, idx) => (
        <group key={`park-bay-${idx}`}>
          <mesh position={[x, baseY + 0.025, 3.2]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.06, 2.6]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.85} />
          </mesh>
        </group>
      ))}

      {/* Wheelchair Accessible Parking Blue Bay */}
      <group position={[-2.75, baseY + 0.026, 3.2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.45, 2.6]} />
          <meshStandardMaterial color="#0284c7" transparent opacity={0.4} />
        </mesh>
      </group>

      {/* Low-Poly Parked Cars */}
      <mesh position={[-3.5, baseY + 0.2, 3.1]}>
        <boxGeometry args={[0.8, 0.35, 1.4]} />
        <meshStandardMaterial color="#2563eb" roughness={0.4} />
      </mesh>
      <mesh position={[-0.5, baseY + 0.2, 3.1]}>
        <boxGeometry args={[0.8, 0.35, 1.4]} />
        <meshStandardMaterial color="#0284c7" roughness={0.4} />
      </mesh>
      <mesh position={[2.5, baseY + 0.2, 3.1]}>
        <boxGeometry args={[0.8, 0.35, 1.4]} />
        <meshStandardMaterial color="#64748b" roughness={0.4} />
      </mesh>

      {/* Outdoor Pedestrian Walkway connecting Parking -> Main Entrance */}
      <mesh position={[-2.75, baseY + 0.028, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.2, 2.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.8} />
      </mesh>

      {/* Stylized Muted Green Low-Poly Trees */}
      {treePositions.map((pos, i) => (
        <LowPolyTree key={`tree-${i}`} position={pos} />
      ))}
    </group>
  );
=======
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
>>>>>>> origin/main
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
<<<<<<< HEAD
    const targetScale = visible ? 1 : 0.0001;
    const scale = THREE.MathUtils.lerp(group.scale.x, targetScale, Math.min(1, delta * 2.5));
=======
    const scale = THREE.MathUtils.lerp(group.scale.x, visible ? 1 : 0.0001, Math.min(1, delta * FLOAT_SPEED));
>>>>>>> origin/main
    group.scale.setScalar(scale);
    group.visible = scale > 0.01;
  });

  return (
    <group ref={groupRef}>
      {FLOORS.map((floor) => {
        const y = floorY(floor.level);
<<<<<<< HEAD
        return (
          <group key={`story-${floor.id}`}>
            {/* Story facade outline */}
            <mesh position={[0, y, 0]}>
              <boxGeometry args={[width, storyHeight * 0.92, depth]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.4} transparent opacity={0.4} />
              <Edges color="#cbd5e1" linewidth={1} />
            </mesh>
            {/* Glass strip */}
            <mesh position={[0, y - storyHeight * 0.1, 0]}>
              <boxGeometry args={[width * 1.002, storyHeight * 0.22, depth * 1.002]} />
              <meshStandardMaterial color="#60a5fa" transparent opacity={0.6} roughness={0.1} metalness={0.2} />
            </mesh>
          </group>
        );
      })}
      {/* Roof structure */}
      <mesh position={[0, floorY(topFloor?.level ?? FLOOR_CENTER) + storyHeight * 0.62, 0]}>
        <boxGeometry args={[width * 0.32, storyHeight * 0.28, depth * 0.32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
      
      {/* Campus environment */}
      <CampusEnvironment baseY={baseY} />
=======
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
>>>>>>> origin/main
    </group>
  );
}

<<<<<<< HEAD

=======
>>>>>>> origin/main
function SpaceBlock({
  space,
  floorLevel,
  status,
  selected,
  onSelect,
<<<<<<< HEAD
  visibleLayer,
  isFloorActive,
=======
>>>>>>> origin/main
}: {
  space: SpaceDef;
  floorLevel: number;
  status: string;
  selected: boolean;
  onSelect: () => void;
<<<<<<< HEAD
  visibleLayer: boolean;
  isFloorActive: boolean;
}) {
  if (!visibleLayer) return null;
  const baseOpacity = isFloorActive ? (status === "open" ? 0.95 : 0.3) : 0.25;
  const color = selected ? "#2563eb" : (SPACE_COLORS[space.type] ?? "#64748b");
=======
}) {
  const opacity = status === "open" ? 0.96 : 0.35;
  const color = selected ? "#f7c948" : (SPACE_COLORS[space.type] ?? "#718096");
>>>>>>> origin/main
  const centerY = floorY(floorLevel) + FLOOR_THICKNESS / 2 + SPACE_HEIGHT / 2;

  return (
    <group onClick={(event) => { event.stopPropagation(); onSelect(); }}>
<<<<<<< HEAD
      {/* Space geometry block */}
      <mesh position={[modelX(space.x + space.w / 2), centerY, modelZ(space.y + space.h / 2)]}>
        <boxGeometry args={[space.w * SCALE, SPACE_HEIGHT, space.h * SCALE]} />
        <meshStandardMaterial
          color={color}
          transparent
          opacity={baseOpacity}
          roughness={0.6}
          metalness={0.1}
        />
        <Edges color={selected ? "#60a5fa" : (isFloorActive ? "#1e293b" : "#94a3b8")} linewidth={selected ? 2.5 : 1} />
      </mesh>
      {/* Inner rooms / dividers */}
      {isFloorActive && roomRects(space).map((room) => (
        <group key={room.room.no}>
          <mesh position={[modelX(room.x + room.w / 2), centerY + SPACE_HEIGHT / 2 + 0.012, modelZ(room.y + room.h / 2)]}>
            <boxGeometry args={[room.w * SCALE, 0.025, room.h * SCALE]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={status === "open" ? 0.2 : 0.05} />
            <Edges color="#94a3b8" linewidth={0.8} />
=======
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
>>>>>>> origin/main
          </mesh>
        </group>
      ))}
    </group>
  );
}

<<<<<<< HEAD
function YouAreHerePulse({ x, y, level }: { x: number; y: number; level: number }) {
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = (clock.getElapsedTime() * 2) % 1;
    ringRef.current.scale.setScalar(1 + t * 1.6);
    (ringRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.9;
  });

  const posY = floorY(level) + 0.35;
  return (
    <group position={[modelX(x), posY, modelZ(y)]}>
      {/* Center dot */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.1, 32]} />
        <meshBasicMaterial color="#2563eb" side={THREE.DoubleSide} />
      </mesh>
      {/* Outer ring pulse */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.08, 0.22, 32]} />
        <meshBasicMaterial color="#60a5fa" transparent opacity={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function TargetBeacon({ x, y, level }: { x: number; y: number; level: number }) {
  const beamRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!beamRef.current) return;
    beamRef.current.rotation.y = clock.getElapsedTime() * 1.5;
  });

  const posY = floorY(level) + 0.65;
  return (
    <group position={[modelX(x), posY, modelZ(y)]}>
      <mesh ref={beamRef} position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.02, 0.18, 1.2, 16]} />
        <meshBasicMaterial color="#2563eb" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#3b82f6" emissive="#2563eb" emissiveIntensity={2} />
      </mesh>
    </group>
  );
}

function AnimatedLift({ active, floorLevel }: { active: boolean; floorLevel: number }) {
  const liftRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!liftRef.current || !active) return;
    const t = Math.sin(clock.getElapsedTime() * 1.8) * 0.5 + 0.5;
    liftRef.current.position.y = floorY(floorLevel) + t * FLOOR_GAP;
  });

  if (!active) return null;
  return (
    <mesh ref={liftRef} position={[modelX(250), floorY(floorLevel), modelZ(260)]}>
      <boxGeometry args={[0.5, 0.6, 0.4]} />
      <meshStandardMaterial color="#0284c7" transparent opacity={0.85} emissive="#0369a1" emissiveIntensity={0.6} />
      <Edges color="#38bdf8" linewidth={2} />
    </mesh>
  );
}

function HospitalScene({
  activeFloorIds,
}: {
  activeFloorIds: string[];
}) {
  const { activeFloorId, route, simIndex, selectedSpaceId, selectSpace, closures, currentNodeId, destinationId, layers } = useHospinav();

  const startNode = useMemo(() => NODES.get(currentNodeId), [currentNodeId]);
  const destNode = useMemo(() => (destinationId ? NODES.get(destinationId) : null), [destinationId]);

  const routePoints = useMemo(() => route?.nodes.map((node) => {
    return [modelX(node.x), floorY(floorById(node.floorId).level) + 0.38, modelZ(node.y)] as [number, number, number];
  }) ?? [], [route]);

  const walker = route?.nodes[Math.min(simIndex, Math.max(0, (route?.nodes.length ?? 1) - 1))];

  return (
    <>
      <ambientLight intensity={1.3} color="#ffffff" />
      <directionalLight castShadow position={[12, 18, 12]} intensity={1.6} shadow-mapSize={[2048, 2048]} color="#ffffff" />
      <directionalLight position={[-8, 6, -6]} intensity={0.5} color="#f1f5f9" />
      
      <BuildingShell visible={!route} />
      {!route && <Sparkles count={50} scale={[18, 10, 18]} size={2} speed={0.25} opacity={0.35} color="#60a5fa" />}
=======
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
>>>>>>> origin/main

      {FLOORS.map((floor) => {
        const y = floorY(floor.level);
        const active = floor.id === activeFloorId;
<<<<<<< HEAD
        const visible = !route || activeFloorIds.includes(floor.id);
        const baseOpacity = active ? 0.98 : 0.25; // Requirement 8: Selected floor full opacity, other floors semitransparent

        if (!visible) return null;

        return (
          <group key={floor.id} name={`floor-group-${floor.id}`}>
            {/* Floor slab */}
            <mesh position={[0, y, 0]} receiveShadow>
              <boxGeometry args={[(RING.x2 - RING.x1) * SCALE, FLOOR_THICKNESS, (RING.yBottom - RING.yTop) * SCALE]} />
              <meshStandardMaterial color={active ? "#ffffff" : "#f1f5f9"} transparent opacity={baseOpacity} roughness={0.5} />
              <Edges color={active ? "#2563eb" : "#cbd5e1"} linewidth={active ? 2 : 1} />
            </mesh>

            {/* Corridor band */}
            <mesh position={[modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2), y + FLOOR_THICKNESS / 2 + 0.008, modelZ(CORRIDOR.band.y + CORRIDOR.band.h / 2)]}>
              <boxGeometry args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.025, CORRIDOR.band.h * SCALE]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={active ? 0.95 : 0.3} />
            </mesh>

            {/* Spaces & rooms */}
            {floor.spaces.map((space) => {
              const isDept = space.type === "department" || space.type === "icu" || space.type === "ot";
              const isEmerg = space.type === "emergency";
              const isFac = ["toilet", "cafeteria", "waiting", "pharmacy", "reception", "lab", "radiology", "billing"].includes(space.type);
              const isServ = ["lift", "stairs", "ramp", "aed", "firstaid", "exit"].includes(space.type);

              let visibleLayer = true;
              if (isDept && !layers.departments) visibleLayer = false;
              if (isEmerg && !layers.emergency) visibleLayer = false;
              if (isFac && !layers.facilities) visibleLayer = false;
              if (isServ && !layers.services) visibleLayer = false;

              return (
                <SpaceBlock
                  key={space.id}
                  space={space}
                  floorLevel={floor.level}
                  status={closures[`n-${floor.id}-${space.id}`] ?? "open"}
                  selected={active && selectedSpaceId === space.id}
                  onSelect={() => { if (active) selectSpace(selectedSpaceId === space.id ? null : space.id); }}
                  visibleLayer={visibleLayer}
                  isFloorActive={active}
                />
              );
            })}
          </group>
        );
      })}

      {/* Start "You Are Here" pulse animation */}
      {startNode && startNode.floorId === activeFloorId && (
        <YouAreHerePulse x={startNode.x} y={startNode.y} level={startNode.level} />
      )}

      {/* Target Destination Beacon */}
      {destNode && destNode.floorId === activeFloorId && (
        <TargetBeacon x={destNode.x} y={destNode.y} level={destNode.level} />
      )}

      {/* Animated Elevator Lift during multi-floor route */}
      <AnimatedLift active={!!route && route.floors.length > 1} floorLevel={floorById(activeFloorId).level} />

      {/* Active Navigation Path Line */}
      {routePoints.length > 1 && (
        <Line points={routePoints} color="#2563eb" lineWidth={5} transparent opacity={0.95} />
      )}

      {/* Navigation Walker Marker */}
      {route && walker && (
        <mesh position={[modelX(walker.x), floorY(floorById(walker.floorId).level) + 0.55, modelZ(walker.y)]} castShadow>
          <sphereGeometry args={[0.13, 24, 24]} />
          <meshStandardMaterial color="#ffffff" emissive="#2563eb" emissiveIntensity={1.5} />
        </mesh>
      )}
=======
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
>>>>>>> origin/main
    </>
  );
}

<<<<<<< HEAD
// Camera controller that respects OrbitControls and NEVER springs back on pointer release!
function CameraController({
  targetPos,
  targetLookAt,
  isAnimating,
  onTransitionEnd,
  controlsRef,
}: {
  targetPos: THREE.Vector3 | null;
  targetLookAt: THREE.Vector3 | null;
  isAnimating: boolean;
  onTransitionEnd: () => void;
  controlsRef: React.RefObject<OrbitControlsImpl>;
}) {
  useFrame((state, delta) => {
    if (!isAnimating || !targetPos || !targetLookAt || !controlsRef.current) return;

    const camera = state.camera;
    const controls = controlsRef.current;

    // Smooth lerp
    camera.position.lerp(targetPos, Math.min(1, delta * 3.5));
    controls.target.lerp(targetLookAt, Math.min(1, delta * 3.5));
    controls.update();

    // Check if lerp reached destination
    const posDist = camera.position.distanceTo(targetPos);
    const lookDist = controls.target.distanceTo(targetLookAt);

    if (posDist < 0.02 && lookDist < 0.02) {
      onTransitionEnd();
    }
  });

  return null;
}

function DestinationInfoOverlay({ className }: { className?: string }) {
  const { destinationId, route, startNavigation, stopNavigation } = useHospinav();
  if (!destinationId) return null;
  const destNode = NODES.get(destinationId);
  if (!destNode) return null;

  return (
    <div className={cn("absolute right-3 bottom-3 z-20 flex max-w-xs flex-col gap-1.5 rounded-xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur", className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-900 truncate">
          <MapIcon className="size-4 text-blue-600 shrink-0" />
          {destNode.name}
        </span>
        <Badge variant="secondary" className="text-[10px]">Floor {destNode.floorId}</Badge>
      </div>
      <p className="text-[11px] text-slate-600">
        Block {destNode.block ?? "A"} • Room {destNode.room ?? "Main"}
      </p>
      {route && (
        <div className="flex items-center justify-between text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-1 rounded">
          <span>{route.distance} meters</span>
          <span>{route.minutes} min walk</span>
        </div>
      )}
      <div className="mt-1 flex items-center gap-2">
        <Button size="sm" variant="default" className="h-7 text-xs flex-1 gap-1" onClick={() => startNavigation(destinationId)}>
          <Navigation2 className="size-3" /> Navigate
        </Button>
        <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => stopNavigation()}>
          Clear
        </Button>
=======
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
>>>>>>> origin/main
      </div>
    </div>
  );
}

export function Hospital3DModel({ className }: { className?: string }) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
<<<<<<< HEAD
  const { route, layers, toggleLayer, activeFloorId, currentNodeId, destinationId, simIndex, simRunning } = useHospinav();

  const [followRoute, setFollowRoute] = useState(false);
  const [targetPos, setTargetPos] = useState<THREE.Vector3 | null>(null);
  const [targetLookAt, setTargetLookAt] = useState<THREE.Vector3 | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const activeFloorIds = useMemo(
    () => (route ? Array.from(new Set(route.nodes.map((node) => node.floorId))) : []),
    [route],
  );

  // Default Overview Camera position
  const defaultPos = useMemo(() => new THREE.Vector3(10, 9, 11), []);
  const defaultLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  // Handle camera transition completion
  const handleTransitionEnd = useCallback(() => {
    setIsAnimating(false);
  }, []);

  // When user starts dragging/interacting via OrbitControls, CANCEL any programmatic lerping immediately!
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    const onStart = () => {
      setIsAnimating(false); // Stop programmatic lerp so manual user drag persists 100%!
    };

    controls.addEventListener("start", onStart);
    return () => {
      controls.removeEventListener("start", onStart);
    };
  }, []);

  // Smooth Focus Actions
  const triggerFocus = useCallback((pos: THREE.Vector3, lookAt: THREE.Vector3) => {
    setTargetPos(pos);
    setTargetLookAt(lookAt);
    setIsAnimating(true);
  }, []);

  // Reset View to default perspective
  const handleResetView = useCallback(() => {
    triggerFocus(defaultPos, defaultLookAt);
  }, [triggerFocus, defaultPos, defaultLookAt]);

  // Focus My Location
  const handleFocusMyLocation = useCallback(() => {
    const startNode = NODES.get(currentNodeId);
    if (!startNode) return;
    const x = modelX(startNode.x);
    const z = modelZ(startNode.y);
    const y = floorY(floorById(startNode.floorId).level);
    triggerFocus(new THREE.Vector3(x + 4, y + 4.5, z + 5), new THREE.Vector3(x, y, z));
  }, [currentNodeId, triggerFocus]);

  // Focus Route
  const handleFocusRoute = useCallback(() => {
    if (!route || route.nodes.length === 0) return;
    const box = new THREE.Box3();
    route.nodes.forEach((n) => {
      box.expandByPoint(new THREE.Vector3(modelX(n.x), floorY(floorById(n.floorId).level), modelZ(n.y)));
    });
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const rad = Math.max(size.length() / 2, 3);
    triggerFocus(
      new THREE.Vector3(center.x + rad * 1.2, center.y + rad * 1.1 + 1, center.z + rad * 1.2),
      center,
    );
  }, [route, triggerFocus]);

  // Handle Destination Focus
  useEffect(() => {
    if (!destinationId) return;
    const destNode = NODES.get(destinationId);
    if (!destNode) return;
    const x = modelX(destNode.x);
    const z = modelZ(destNode.y);
    const y = floorY(floorById(destNode.floorId).level);
    triggerFocus(new THREE.Vector3(x + 3.5, y + 4, z + 4), new THREE.Vector3(x, y, z));
  }, [destinationId, triggerFocus]);

  // Follow Route during simulation if enabled
  useEffect(() => {
    if (!followRoute || !simRunning || !route) return;
    const walker = route.nodes[Math.min(simIndex, route.nodes.length - 1)];
    if (!walker) return;
    const x = modelX(walker.x);
    const z = modelZ(walker.y);
    const y = floorY(floorById(walker.floorId).level);
    triggerFocus(new THREE.Vector3(x + 3, y + 3.5, z + 3.5), new THREE.Vector3(x, y, z));
  }, [simIndex, simRunning, route, followRoute, triggerFocus]);

  // Zoom In / Out
  const handleZoomIn = () => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const dir = new THREE.Vector3().subVectors(controls.object.position, controls.target).multiplyScalar(0.8);
    triggerFocus(new THREE.Vector3().addVectors(controls.target, dir), controls.target.clone());
  };

  const handleZoomOut = () => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;
    const dir = new THREE.Vector3().subVectors(controls.object.position, controls.target).multiplyScalar(1.25);
    triggerFocus(new THREE.Vector3().addVectors(controls.target, dir), controls.target.clone());
  };

  return (
    <div className={cn("hospital-3d-model relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-white via-sky-50 to-slate-100 shadow-sm", className)}>
=======
  const { route } = useHospinav();
  const [manualView, setManualView] = useState<ManualView>("auto");
  const mode: Mode = manualView === "auto" ? (route ? "navigating" : "idle") : manualView;
  const cloudOffsets = useCloudOffsets();
  const activeFloorIds = useMemo(() => route ? Array.from(new Set(route.nodes.map((node) => node.floorId))) : [], [route]);
  const framing = useSceneFraming(mode, activeFloorIds, cloudOffsets);

  return (
    <div className={cn("hospital-3d-model relative overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-white via-sky-50 to-blue-100", className)}>
>>>>>>> origin/main
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ alpha: true }}
        style={{ width: "100%", height: "100%" }}
<<<<<<< HEAD
        camera={{ position: [defaultPos.x, defaultPos.y, defaultPos.z], fov: 42 }}
      >
        <HospitalScene activeFloorIds={activeFloorIds} />
        <CameraController
          targetPos={targetPos}
          targetLookAt={targetLookAt}
          isAnimating={isAnimating}
          onTransitionEnd={handleTransitionEnd}
          controlsRef={controlsRef}
        />
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={2}
          maxDistance={35}
          minPolarAngle={Math.PI * 0.05}
          maxPolarAngle={Math.PI * 0.48} // Prevents camera going upside-down below ground!
        />
      </Canvas>

      {/* Top Left View Controls (Positioned adjacent to FloorSwitcher at left-16 to avoid any overlap) */}
      <div className="absolute left-16 top-3 flex flex-wrap gap-1.5 z-20">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 bg-white/90 backdrop-blur"
          onClick={handleFocusMyLocation}
          title="Focus My Location"
        >
          <LocateFixed className="size-3.5 text-blue-600" />
          My Location
        </Button>

        {route && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5 bg-white/90 backdrop-blur"
            onClick={handleFocusRoute}
            title="Focus Active Route"
          >
            <Crosshair className="size-3.5 text-blue-600" />
            Focus Route
          </Button>
        )}

        {/* Map Layers Toggle Popover */}
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" size="sm" className="gap-1.5 bg-white/90 backdrop-blur">
              <Filter className="size-3.5 text-slate-600" />
              Layers
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-56 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-700">Map Layers</p>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox id="layer-depts" checked={layers.departments} onCheckedChange={() => toggleLayer("departments")} />
                <Label htmlFor="layer-depts" className="text-xs">Departments & Care</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="layer-fac" checked={layers.facilities} onCheckedChange={() => toggleLayer("facilities")} />
                <Label htmlFor="layer-fac" className="text-xs">Facilities & Services</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="layer-emerg" checked={layers.emergency} onCheckedChange={() => toggleLayer("emergency")} />
                <Label htmlFor="layer-emerg" className="text-xs">Emergency Units</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox id="layer-serv" checked={layers.services} onCheckedChange={() => toggleLayer("services")} />
                <Label htmlFor="layer-serv" className="text-xs">Lifts & Escalators</Label>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </div>

      {/* Right Side Compact Control Cluster */}
      <div className="absolute right-3 top-3 flex flex-col gap-1.5 z-10">
        <Button
          type="button"
          variant="secondary"
          size="icon"
          title="Zoom In"
          className="size-8 bg-white/90 shadow-md backdrop-blur hover:bg-white"
          onClick={handleZoomIn}
        >
          <Plus className="size-4 text-slate-700" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          title="Zoom Out"
          className="size-8 bg-white/90 shadow-md backdrop-blur hover:bg-white"
          onClick={handleZoomOut}
        >
          <Minus className="size-4 text-slate-700" />
        </Button>
        <Button
          type="button"
          variant="secondary"
          size="icon"
          title="Reset View"
          aria-label="Reset View"
          className="size-8 bg-white/90 shadow-md backdrop-blur hover:bg-white"
          onClick={handleResetView}
        >
          <RotateCcw className="size-4 text-slate-700" />
        </Button>
        {route && (
          <Button
            type="button"
            variant={followRoute ? "default" : "secondary"}
            size="icon"
            title={followRoute ? "Disable Camera Follow" : "Follow Walking Simulation"}
            className="size-8 shadow-md backdrop-blur"
            onClick={() => setFollowRoute(!followRoute)}
          >
            <Navigation2 className="size-4" />
          </Button>
        )}
      </div>

      <DestinationInfoOverlay />
=======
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
>>>>>>> origin/main
    </div>
  );
}
