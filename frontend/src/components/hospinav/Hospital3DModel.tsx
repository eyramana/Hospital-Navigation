import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Edges, Line, OrbitControls, Sparkles, Html } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import * as THREE from "three";
import {
  Layers,
  RotateCcw,
  Plus,
  Minus,
  LocateFixed,
  Crosshair,
  Play,
  Pause,
  Compass,
  Filter,
  Eye,
  EyeOff,
  Navigation,
  Navigation2,
  ShieldAlert,
  Building2,
  Car,
  Footprints,
  Sparkles as SparklesIcon,
  Check,
  ChevronRight,
  ArrowUpDown,
  X,
} from "lucide-react";
import { CANVAS, CORRIDOR, floorById, FLOORS } from "@/lib/hospital/floors";
import { RING, roomRects, NODES } from "@/lib/hospital/graph";
import { useHospinav } from "@/lib/hospital/store";
import { SpeechManager, type SpeechState } from "@/lib/hospital/speechManager";
import type { GraphNode, SpaceDef, SpaceType } from "@/lib/hospital/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import {
  RoomInterior,
  CorridorCeilingLights,
  CorridorWayfindingSign,
} from "./HospitalInteriors";
import { resolveAvatarCollision, AVATAR_RADIUS } from "@/lib/hospital/collision";

// ==========================================
// 1. SCALE, THEME & TRANSFORMS
// ==========================================
const SCALE = 0.048;
const FLOOR_HEIGHT_BASE = 4.4;
const FLOOR_THICKNESS = 0.22;
const SPACE_HEIGHT = 2.45;
const FLOOR_CENTER = 1.5;
const SHELL_MARGIN = 1.2;
const WALL_THICKNESS = 0.16;

export const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
export const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;

// Clean, light hospital aesthetic colors (no orange as dominant accent)
const PALETTE = {
  bg: "#F0F6FC",
  floorSlab: "#F8FAFC",
  floorSlabEdge: "#CBD5E1",
  floorSlabActive: "#FFFFFF",
  floorSlabActiveEdge: "#2563EB",
  corridor: "#F1F5F9",
  corridorStripe: "#2563EB",
  corridorStripeSecondary: "#60A5FA",
  wall: "#E2E8F0",
  wallActive: "#93C5FD",
  glassFacade: "#93C5FD",
  routePrimary: "#2563EB",
  routeGlow: "#60A5FA",
  walkerMarker: "#2563EB",
  walkerHalo: "#93C5FD",
  accessibleBay: "#2563EB",
  emergencyRed: "#DC2626",
  roadAsphalt: "#334155",
  roadStripe: "#F8FAFC",
  grass: "#94A3B8",
  sidewalk: "#E2E8F0",
};

// Subtle clinical department finishes
const SPACE_COLORS: Partial<Record<SpaceType, string>> = {
  department: "#DBEAFE",
  emergency: "#FEE2E2",
  icu: "#EDE9FE",
  ot: "#E0E7FF",
  lift: "#BFDBFE",
  stairs: "#E2E8F0",
  ramp: "#D1FAE5",
  aed: "#FEE2E2",
  firstaid: "#FEE2E2",
  exit: "#E2E8F0",
  entrance: "#BFDBFE",
  reception: "#DBEAFE",
  pharmacy: "#D1FAE5",
  lab: "#E0F2FE",
  radiology: "#E0E7FF",
  billing: "#F1F5F9",
  cafeteria: "#FFEDD5",
  toilet: "#F1F5F9",
  waiting: "#EFF6FF",
  parking: "#CBD5E1",
  accessibleParking: "#2563EB",
  dropOff: "#BFDBFE",
};

// ==========================================
// 2. CAMPUS PROCEDURAL ENVIRONMENT
// ==========================================

function LowPolyTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 0.7, 6]} />
        <meshStandardMaterial color="#475569" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0]}>
        <coneGeometry args={[0.55, 0.85, 6]} />
        <meshStandardMaterial color="#10B981" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.35, 0]}>
        <coneGeometry args={[0.38, 0.65, 6]} />
        <meshStandardMaterial color="#34D399" roughness={0.7} />
      </mesh>
    </group>
  );
}

function MovingCar({
  baseY,
  offset,
  speed,
  laneZ,
}: {
  baseY: number;
  offset: number;
  speed: number;
  laneZ: number;
}) {
  const carRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!carRef.current) return;
    carRef.current.position.x = ((clock.elapsedTime * speed + offset + 40) % 80) - 40;
  });

  return (
    <group ref={carRef} position={[0, baseY + 0.18, laneZ]} rotation={[0, Math.PI / 2, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.7, 0.6, 3.8]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.3} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.42, -0.1]}>
        <boxGeometry args={[1.4, 0.45, 1.9]} />
        <meshStandardMaterial color="#93C5FD" roughness={0.2} metalness={0.1} />
      </mesh>
      {[-0.65, 0.65].flatMap((wheelX) =>
        [-1.2, 1.2].map((wheelZ) => (
          <mesh key={`${wheelX}-${wheelZ}`} position={[wheelX, -0.18, wheelZ]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.26, 0.26, 0.16, 12]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  );
}

function ParkedAmbulance({ position }: { position: [number, number, number] }) {
  return (
    <group position={position} rotation={[0, Math.PI, 0]}>
      {/* Main Ambulance Van Body */}
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[2.0, 1.1, 4.4]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
      </mesh>
      {/* Front Cab */}
      <mesh position={[0, 0.42, 1.6]} castShadow>
        <boxGeometry args={[1.9, 0.8, 1.2]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.25} />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 0.55, 1.7]}>
        <boxGeometry args={[1.7, 0.5, 0.9]} />
        <meshStandardMaterial color="#93C5FD" roughness={0.15} metalness={0.1} />
      </mesh>
      {/* Emergency Red Livery Stripe */}
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[2.02, 0.22, 4.2]} />
        <meshStandardMaterial color="#DC2626" roughness={0.3} />
      </mesh>
      {/* Medical Cross Sign on Side */}
      {[-1.02, 1.02].map((sideX) => (
        <group key={`cross-${sideX}`} position={[sideX, 0.65, -0.5]} rotation={[0, sideX > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[0.5, 0.15, 0.02]} />
            <meshBasicMaterial color="#DC2626" />
          </mesh>
          <mesh>
            <boxGeometry args={[0.15, 0.5, 0.02]} />
            <meshBasicMaterial color="#DC2626" />
          </mesh>
        </group>
      ))}
      {/* Emergency Lightbar on Roof */}
      <mesh position={[0, 1.26, 0.8]}>
        <boxGeometry args={[1.2, 0.16, 0.35]} />
        <meshStandardMaterial color="#DC2626" emissive="#EF4444" emissiveIntensity={1.2} />
      </mesh>
      {/* Wheels */}
      {[-0.75, 0.75].flatMap((wheelX) =>
        [-1.3, 1.3].map((wheelZ) => (
          <mesh key={`amb-wheel-${wheelX}-${wheelZ}`} position={[wheelX, 0.2, wheelZ]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.3, 0.3, 0.2, 12]} />
            <meshStandardMaterial color="#1E293B" roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  );
}

function CampusEnvironment({ baseY }: { baseY: number }) {
  // Trees along perimeter and walkways
  const trees = useMemo(() => {
    const coords: [number, number, number][] = [];
    // North side along entrance road
    for (let x = -28; x <= 28; x += 7) coords.push([x, baseY, -24]);
    // East side
    for (let z = -20; z <= 18; z += 6.5) coords.push([29, baseY, z]);
    // West side
    for (let z = -20; z <= 18; z += 6.5) coords.push([-29, baseY, z]);
    // South garden
    for (let x = -24; x <= 24; x += 8) coords.push([x, baseY, 22]);
    return coords;
  }, [baseY]);

  // Parked Visitor Cars
  const parkedCars = [
    [-3, -16.5, "#FFFFFF"],
    [1.5, -16.5, "#93C5FD"],
    [6, -16.5, "#E2E8F0"],
    [10.5, -16.5, "#64748B"],
  ] as const;

  return (
    <group name="campus-environment">
      {/* Main Ground Plate */}
      <mesh position={[0, baseY - 0.12, 0]} receiveShadow>
        <boxGeometry args={[78, 0.24, 62]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.9} />
      </mesh>

      {/* Grass Lawn Perimeter */}
      <mesh position={[0, baseY - 0.08, 0]} receiveShadow>
        <boxGeometry args={[74, 0.18, 58]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.95} />
      </mesh>

      {/* Approach Roadway (Asphalt) */}
      <mesh position={[0, baseY + 0.02, -26]} receiveShadow>
        <boxGeometry args={[76, 0.06, 8.5]} />
        <meshStandardMaterial color="#334155" roughness={0.88} />
      </mesh>

      {/* Road Lane Markings */}
      {[-28, -26, -24].map((z) => (
        <mesh key={`road-stripe-${z}`} position={[0, baseY + 0.06, z]}>
          <boxGeometry args={[70, 0.02, 0.14]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      ))}

      {/* Main Pedestrian Sidewalk / Entrance Plaza */}
      <mesh position={[0, baseY + 0.035, -14]} receiveShadow>
        <boxGeometry args={[68, 0.06, 12]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.85} />
      </mesh>

      {/* Visitor Parking Bay (Asphalt Pad) */}
      <mesh position={[6, baseY + 0.045, -16.5]}>
        <boxGeometry args={[22, 0.04, 6.2]} />
        <meshStandardMaterial color="#475569" roughness={0.85} />
      </mesh>

      {/* Parking Stall White Striping */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={`stall-line-${i}`} position={[-4 + i * 4.5, baseY + 0.075, -16.5]}>
          <boxGeometry args={[0.1, 0.02, 5.8]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      ))}

      {/* ACCESSIBLE PARKING BAY (Directly near Entrance Walkway, Painted Hospital Blue) */}
      <mesh position={[-10, baseY + 0.048, -16.5]}>
        <boxGeometry args={[8.5, 0.045, 6.2]} />
        <meshStandardMaterial color="#2563EB" roughness={0.5} />
      </mesh>
      {/* White Wheelchair Marking Box */}
      <mesh position={[-10, baseY + 0.075, -16.5]}>
        <boxGeometry args={[2.0, 0.02, 2.0]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {/* Blue inner symbol */}
      <mesh position={[-10, baseY + 0.088, -16.5]}>
        <boxGeometry args={[1.2, 0.02, 1.2]} />
        <meshBasicMaterial color="#2563EB" />
      </mesh>

      {/* EMERGENCY AMBULANCE BAY (Painted Hazard Chevrons outside Emergency wing) */}
      <mesh position={[-19, baseY + 0.045, -14.5]}>
        <boxGeometry args={[7.5, 0.045, 9.5]} />
        <meshStandardMaterial color="#DC2626" roughness={0.6} />
      </mesh>
      {/* Yellow/White Crosshatch border */}
      <mesh position={[-19, baseY + 0.075, -14.5]}>
        <boxGeometry args={[7.0, 0.02, 9.0]} />
        <meshBasicMaterial color="#FEE2E2" />
      </mesh>
      <mesh position={[-19, baseY + 0.082, -14.5]}>
        <boxGeometry args={[6.2, 0.02, 8.2]} />
        <meshBasicMaterial color="#DC2626" />
      </mesh>
      <ParkedAmbulance position={[-19, baseY + 0.08, -14.5]} />

      {/* Parked Cars in Visitor Bays */}
      {parkedCars.map(([x, z, color], i) => (
        <group key={`parked-car-${i}`} position={[x, baseY + 0.18, z]}>
          <mesh castShadow>
            <boxGeometry args={[1.8, 0.6, 3.8]} />
            <meshStandardMaterial color={color} roughness={0.3} metalness={0.12} />
          </mesh>
          <mesh position={[0, 0.42, -0.1]}>
            <boxGeometry args={[1.4, 0.44, 1.9]} />
            <meshStandardMaterial color="#93C5FD" roughness={0.2} metalness={0.1} />
          </mesh>
        </group>
      ))}

      {/* Dynamic Moving Road Cars */}
      <MovingCar baseY={baseY} offset={0} speed={4.8} laneZ={-27.5} />
      <MovingCar baseY={baseY} offset={30} speed={-4.0} laneZ={-24.5} />

      {/* Pedestrian Crosswalks */}
      {[-16, -14, -12, -10, -8, -6].map((x) => (
        <mesh key={`crosswalk-${x}`} position={[x, baseY + 0.07, -21.8]}>
          <boxGeometry args={[1.0, 0.02, 3.8]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      ))}

      {/* MAIN ENTRANCE CANOPY WITH "HAV NAV" & "MAIN ENTRANCE" SIGNAGE */}
      <group position={[modelX(130), baseY, modelZ(70) - 2.5]}>
        {/* Cantilever Canopy Roof */}
        <mesh position={[0, 3.4, 0]} castShadow>
          <boxGeometry args={[7.8, 0.32, 4.8]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.2} metalness={0.1} />
        </mesh>
        {/* Canopy Blue Accent Fascia */}
        <mesh position={[0, 3.25, 0]}>
          <boxGeometry args={[7.95, 0.12, 4.95]} />
          <meshStandardMaterial color="#2563EB" roughness={0.3} />
        </mesh>
        {/* Columns */}
        {[-3.4, 3.4].map((colX) => (
          <mesh key={`canopy-col-${colX}`} position={[colX, 1.6, -1.8]}>
            <cylinderGeometry args={[0.12, 0.12, 3.2, 12]} />
            <meshStandardMaterial color="#64748B" metalness={0.6} roughness={0.3} />
          </mesh>
        ))}
        {/* HAV NAV 3D Front Signboard */}
        <mesh position={[0, 2.8, 2.45]}>
          <boxGeometry args={[4.4, 0.72, 0.14]} />
          <meshStandardMaterial color="#2563EB" roughness={0.2} />
        </mesh>
        {/* White Text Plate representing "HAV NAV" */}
        <mesh position={[0, 2.8, 2.54]}>
          <boxGeometry args={[3.8, 0.42, 0.04]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 2.8, 2.57]}>
          <boxGeometry args={[2.8, 0.22, 0.02]} />
          <meshBasicMaterial color="#16324F" />
        </mesh>
      </group>

      {/* Campus Approach Monument Sign: "HAV NAV HOSPITAL" */}
      <group position={[-16, baseY, -21]}>
        <mesh position={[0, 1.1, 0]} castShadow>
          <boxGeometry args={[3.2, 2.2, 0.4]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
          <Edges color="#2563EB" linewidth={2} />
        </mesh>
        <mesh position={[0, 1.4, 0.22]}>
          <boxGeometry args={[2.8, 0.8, 0.06]} />
          <meshStandardMaterial color="#2563EB" roughness={0.2} />
        </mesh>
      </group>

      {/* Emergency Department Signboard */}
      <group position={[-20, baseY, -9.5]}>
        <mesh position={[0, 2.4, 0]}>
          <boxGeometry args={[3.6, 0.7, 0.14]} />
          <meshStandardMaterial color="#DC2626" roughness={0.2} />
        </mesh>
      </group>

      {/* Modern Benches along pedestrian plaza */}
      {[-8, 4, 16].map((bx) => (
        <group key={`bench-${bx}`} position={[bx, baseY + 0.15, -11]}>
          <mesh position={[0, 0.22, 0]}>
            <boxGeometry args={[1.6, 0.08, 0.55]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.5, -0.24]}>
            <boxGeometry args={[1.6, 0.48, 0.06]} />
            <meshStandardMaterial color="#64748B" roughness={0.7} />
          </mesh>
        </group>
      ))}

      {/* Perimeter and Garden Trees */}
      {trees.map((pos, i) => (
        <LowPolyTree key={`campus-tree-${i}`} position={pos} />
      ))}
    </group>
  );
}

// ==========================================
// 3. BUILDING FACADE & ROOF
// ==========================================

function BuildingShell({
  floorYList,
  glassMode,
}: {
  floorYList: number[];
  glassMode: "tinted" | "transparent" | "hidden";
}) {
  if (glassMode === "hidden") return null;

  const width = (RING.x2 - RING.x1) * SCALE + SHELL_MARGIN;
  const depth = (RING.yBottom - RING.yTop) * SCALE + SHELL_MARGIN;
  const opacity = glassMode === "transparent" ? 0.08 : 0.24;

  return (
    <group name="building-shell">
      {FLOORS.map((floor) => {
        const y = floorYList[floor.level] ?? 0;
        return (
          <group key={`facade-${floor.id}`} position={[0, y, 0]}>
            {/* North glass wall */}
            <mesh position={[0, 1.8, -depth / 2]} raycast={() => null}>
              <boxGeometry args={[width, 3.4, 0.08]} />
              <meshPhysicalMaterial
                color={PALETTE.glassFacade}
                transparent
                opacity={opacity}
                roughness={0.15}
                metalness={0.1}
                depthWrite={false}
              />
            </mesh>
            {/* South glass wall */}
            <mesh position={[0, 1.8, depth / 2]} raycast={() => null}>
              <boxGeometry args={[width, 3.4, 0.08]} />
              <meshPhysicalMaterial
                color={PALETTE.glassFacade}
                transparent
                opacity={opacity}
                roughness={0.15}
                metalness={0.1}
                depthWrite={false}
              />
            </mesh>
            {/* West glass wall */}
            <mesh position={[-width / 2, 1.8, 0]} raycast={() => null}>
              <boxGeometry args={[0.08, 3.4, depth]} />
              <meshPhysicalMaterial
                color={PALETTE.glassFacade}
                transparent
                opacity={opacity}
                roughness={0.15}
                metalness={0.1}
                depthWrite={false}
              />
            </mesh>
            {/* East glass wall */}
            <mesh position={[width / 2, 1.8, 0]} raycast={() => null}>
              <boxGeometry args={[0.08, 3.4, depth]} />
              <meshPhysicalMaterial
                color={PALETTE.glassFacade}
                transparent
                opacity={opacity}
                roughness={0.15}
                metalness={0.1}
                depthWrite={false}
              />
            </mesh>
            {/* Architectural Mullions / Vertical Louvers */}
            {[-width / 3, 0, width / 3].map((mX) => (
              <mesh key={`mullion-${mX}`} position={[mX, 1.8, depth / 2 + 0.06]}>
                <boxGeometry args={[0.12, 3.4, 0.16]} />
                <meshStandardMaterial color="#64748B" roughness={0.6} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function RoofCanopy({
  roofY,
  roofMode,
}: {
  roofY: number;
  roofMode: "visible" | "faded" | "hidden";
}) {
  if (roofMode === "hidden") return null;

  const width = (RING.x2 - RING.x1) * SCALE + SHELL_MARGIN + 0.8;
  const depth = (RING.yBottom - RING.yTop) * SCALE + SHELL_MARGIN + 0.8;
  const opacity = roofMode === "faded" ? 0.18 : 0.88;

  return (
    <group position={[0, roofY, 0]} name="roof-structure">
      {/* Main Roof Slab */}
      <mesh position={[0, 0, 0]} castShadow>
        <boxGeometry args={[width, 0.22, depth]} />
        <meshStandardMaterial
          color="#E2E8F0"
          transparent={roofMode === "faded"}
          opacity={opacity}
          roughness={0.7}
        />
        <Edges color="#94A3B8" linewidth={1.5} />
      </mesh>

      {/* Helipad Marking Pad */}
      <mesh position={[6, 0.13, 0]}>
        <boxGeometry args={[8, 0.04, 8]} />
        <meshStandardMaterial color="#334155" />
      </mesh>
      {/* Helipad Yellow Outer Ring */}
      <mesh position={[6, 0.16, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.8, 3.2, 32]} />
        <meshBasicMaterial color="#FBBF24" side={THREE.DoubleSide} />
      </mesh>
      {/* Helipad Letter "H" */}
      <group position={[6, 0.17, 0]}>
        <mesh position={[-0.8, 0, 0]}>
          <boxGeometry args={[0.35, 0.02, 2.4]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.8, 0, 0]}>
          <boxGeometry args={[0.35, 0.02, 2.4]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.3, 0.02, 0.35]} />
          <meshBasicMaterial color="#FFFFFF" />
        </mesh>
      </group>

      {/* HVAC and Mechanical Enclosures */}
      {[-8, -14].map((hx) => (
        <mesh key={`roof-hvac-${hx}`} position={[hx, 0.65, 0]} castShadow>
          <boxGeometry args={[3.2, 1.1, 2.4]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
          <Edges color="#64748B" linewidth={1} />
        </mesh>
      ))}
    </group>
  );
}

// ==========================================
// 4. VERTICAL CIRCULATION (ELEVATOR & STAIRS)
// ==========================================

function VerticalElevatorShaft({
  baseY,
  topY,
  walkerFloorY,
  isMovingVertical,
  activeFloorY,
}: {
  baseY: number;
  topY: number;
  walkerFloorY: number;
  isMovingVertical: boolean;
  activeFloorY?: number;
}) {
  const liftAX = modelX(290);
  const liftAZ = modelZ(300);
  const liftBX = modelX(620);
  const liftBZ = modelZ(300);
  const shaftHeight = topY - baseY + 3.2;
  const centerY = (baseY + topY) / 2 + 1.2;

  const currentCabinY = isMovingVertical ? walkerFloorY : (activeFloorY ?? walkerFloorY);

  const renderLiftTower = (lx: number, lz: number, name: string) => (
    <group key={name} position={[lx, 0, lz]}>
      {/* 1. Transparent Glass Elevator Shaft Enclosure */}
      <mesh position={[0, centerY, 0]}>
        <boxGeometry args={[2.2, shaftHeight, 2.2]} />
        <meshPhysicalMaterial
          color="#93C5FD"
          transparent
          opacity={0.12}
          depthWrite={false}
          roughness={0.15}
        />
        <Edges color="#3B82F6" linewidth={1.5} />
      </mesh>

      {/* 2. Steel Corner Structural Guide Rails */}
      {[-1.08, 1.08].map((rx) =>
        [-1.08, 1.08].map((rz) => (
          <mesh key={`rail-${rx}-${rz}`} position={[rx, centerY, rz]}>
            <boxGeometry args={[0.04, shaftHeight, 0.04]} />
            <meshStandardMaterial color="#64748B" roughness={0.4} metalness={0.8} />
          </mesh>
        ))
      )}

      {/* 3. Moving Architectural Glass Elevator Cabin */}
      <group position={[0, currentCabinY, 0]}>
        {/* Cabin Floor Slab */}
        <mesh position={[0, 0.025, 0]}>
          <boxGeometry args={[1.86, 0.05, 1.86]} />
          <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.4} />
          <Edges color="#38BDF8" linewidth={1.5} />
        </mesh>

        {/* Cabin Ceiling Panel */}
        <mesh position={[0, 1.82, 0]}>
          <boxGeometry args={[1.86, 0.05, 1.86]} />
          <meshStandardMaterial color="#1E293B" roughness={0.6} metalness={0.4} />
          <Edges color="#38BDF8" linewidth={1.5} />
        </mesh>

        {/* Ceiling Downlight Accent */}
        <mesh position={[0, 1.79, 0]}>
          <boxGeometry args={[0.6, 0.015, 0.6]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive={isMovingVertical ? "#38BDF8" : "#93C5FD"}
            emissiveIntensity={isMovingVertical ? 1.0 : 0.4}
          />
        </mesh>

        {/* 4 Cabin Corner Stanchions */}
        {[-0.9, 0.9].map((cx) =>
          [-0.9, 0.9].map((cz) => (
            <mesh key={`post-${cx}-${cz}`} position={[cx, 0.92, cz]}>
              <boxGeometry args={[0.05, 1.76, 0.05]} />
              <meshStandardMaterial color="#94A3B8" roughness={0.3} metalness={0.7} />
            </mesh>
          ))
        )}

        {/* North (Back) Glass Wall */}
        <mesh position={[0, 0.92, -0.9]}>
          <boxGeometry args={[1.76, 1.76, 0.03]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.32}
            roughness={0.1}
            transmission={0.6}
            depthWrite={false}
          />
        </mesh>

        {/* West (Left) Glass Wall */}
        <mesh position={[-0.9, 0.92, 0]}>
          <boxGeometry args={[0.03, 1.76, 1.76]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.32}
            roughness={0.1}
            transmission={0.6}
            depthWrite={false}
          />
        </mesh>

        {/* East (Right) Glass Wall */}
        <mesh position={[0.9, 0.92, 0]}>
          <boxGeometry args={[0.03, 1.76, 1.76]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.32}
            roughness={0.1}
            transmission={0.6}
            depthWrite={false}
          />
        </mesh>

        {/* South (Front Door Jambs - Open Center Doorway for Corridor Entry) */}
        <mesh position={[-0.68, 0.92, 0.9]}>
          <boxGeometry args={[0.42, 1.76, 0.03]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.32}
            roughness={0.1}
            transmission={0.6}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[0.68, 0.92, 0.9]}>
          <boxGeometry args={[0.42, 1.76, 0.03]} />
          <meshPhysicalMaterial
            color="#BAE6FD"
            transparent
            opacity={0.32}
            roughness={0.1}
            transmission={0.6}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );

  return (
    <group name="vertical-circulation">
      {renderLiftTower(liftAX, liftAZ, "lift-a")}
      {renderLiftTower(liftBX, liftBZ, "lift-b")}
    </group>
  );
}

// ==========================================
// 5. INTERIOR ROOM DIVISIONS & FURNITURE
// ==========================================

function SpaceBlock({
  space,
  status,
  selected,
  onSelect,
  visibleLayer,
}: {
  space: SpaceDef;
  status: string;
  selected: boolean;
  onSelect: () => void;
  visibleLayer: boolean;
}) {
  if (!visibleLayer) return null;

  const left = modelX(space.x);
  const right = modelX(space.x + space.w);
  const north = modelZ(space.y);
  const south = modelZ(space.y + space.h);
  const centerX = (left + right) / 2;
  const centerZ = (north + south) / 2;
  const width = right - left;
  const depth = Math.abs(south - north);
  const doorWidth = Math.min(1.4, width * 0.35);
  const wallH = 1.6;
  const doorZ = space.door === "top" ? north : south;
  const farZ = space.door === "top" ? south : north;

  const wallMat = (
    <meshStandardMaterial
      color={selected ? "#93C5FD" : PALETTE.wall}
      roughness={0.8}
    />
  );

  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect(); }}>
      {/* Floor Room Tile */}
      <mesh position={[centerX, 0.015, centerZ]} receiveShadow>
        <boxGeometry args={[width, 0.03, depth]} />
        <meshStandardMaterial
          color={selected ? "#BFDBFE" : SPACE_COLORS[space.type] ?? "#FFFFFF"}
          roughness={0.7}
        />
        <Edges color={selected ? "#2563EB" : "#CBD5E1"} linewidth={selected ? 2.5 : 1} />
      </mesh>

      {/* Room Partitions with Walkable Door Openings */}
      {/* Left Wall */}
      <mesh position={[left, wallH / 2, centerZ]}>
        <boxGeometry args={[WALL_THICKNESS, wallH, depth]} />
        {wallMat}
      </mesh>
      {/* Right Wall */}
      <mesh position={[right, wallH / 2, centerZ]}>
        <boxGeometry args={[WALL_THICKNESS, wallH, depth]} />
        {wallMat}
      </mesh>
      {/* Back Wall */}
      <mesh position={[centerX, wallH / 2, farZ]}>
        <boxGeometry args={[width, wallH, WALL_THICKNESS]} />
        {wallMat}
      </mesh>
      {/* Front Wall Left of Door */}
      <mesh position={[centerX - (width + doorWidth) / 4, wallH / 2, doorZ]}>
        <boxGeometry args={[(width - doorWidth) / 2, wallH, WALL_THICKNESS]} />
        {wallMat}
      </mesh>
      {/* Front Wall Right of Door */}
      <mesh position={[centerX + (width + doorWidth) / 4, wallH / 2, doorZ]}>
        <boxGeometry args={[(width - doorWidth) / 2, wallH, WALL_THICKNESS]} />
        {wallMat}
      </mesh>

      {/* Clinical Furniture & Doorway Header Signage */}
      <RoomInterior space={space} />
    </group>
  );
}

// ==========================================
// 6. 3D HUMANOID AVATAR & LOCATION BEACON
// ==========================================

export type NavViewMode = "eye" | "avatar" | "overview";

function HospitalAvatar({
  position,
  heading,
  isWalking,
  playbackSpeed,
  viewMode,
  isStale,
  locationStatus,
  isLiveMode,
  floorName,
  isVerticalTransition,
}: {
  position: [number, number, number];
  heading: number;
  isWalking: boolean;
  playbackSpeed: number;
  viewMode: NavViewMode;
  isStale: boolean;
  locationStatus?: string | undefined;
  isLiveMode: boolean;
  floorName: string;
  isVerticalTransition: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Mesh>(null);
  const walkPhaseRef = useRef<number>(0);

  const prefersReducedMotion =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.1);
    const clock = state.clock;

    // Floor beacon pulse
    if (haloRef.current) {
      if (prefersReducedMotion) {
        haloRef.current.scale.setScalar(1.2);
        (haloRef.current.material as THREE.MeshBasicMaterial).opacity = 0.5;
      } else {
        const t = (clock.getElapsedTime() * 1.2) % 1;
        haloRef.current.scale.setScalar(1 + t * 0.7);
        (haloRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.65;
      }
    }

    // Walking stride animation for legs and arms
    if (isWalking && !isVerticalTransition && !prefersReducedMotion) {
      walkPhaseRef.current += clampedDelta * (7.5 * playbackSpeed);
      const phase = walkPhaseRef.current;
      const legAngle = Math.sin(phase) * 0.48;
      const armAngle = -Math.sin(phase) * 0.42;

      if (leftLegRef.current) leftLegRef.current.rotation.x = legAngle;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -legAngle;
      if (leftArmRef.current) leftArmRef.current.rotation.x = armAngle;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -armAngle;
      if (torsoRef.current) torsoRef.current.position.y = 0.95 + Math.abs(Math.sin(phase)) * 0.035;
    } else {
      // Natural idle standing posture with breathing cycle
      const breath = prefersReducedMotion ? 0 : Math.sin(clock.getElapsedTime() * 2.2) * 0.015;
      if (leftLegRef.current) leftLegRef.current.rotation.x = 0;
      if (rightLegRef.current) rightLegRef.current.rotation.x = 0;
      if (leftArmRef.current) leftArmRef.current.rotation.x = 0;
      if (rightArmRef.current) rightArmRef.current.rotation.x = 0;
      if (torsoRef.current) torsoRef.current.position.y = 0.95 + breath;
    }
  });

  // In Eye View (1st-person forward), hide head & torso to prevent camera near-clipping
  const showBody = viewMode !== "eye";

  return (
    <group ref={groupRef} position={position} rotation-y={heading}>
      {/* 1. Ground Pulsating Halo & Wayfinding Chevron */}
      <mesh ref={haloRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.26, 0.58, 32]} />
        <meshBasicMaterial color="#2563EB" transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Solid Inner Target Ring */}
      <mesh position={[0, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.18, 0.26, 32]} />
        <meshBasicMaterial color="#38BDF8" side={THREE.DoubleSide} />
      </mesh>

      {/* Direction Heading Pointer Arrow */}
      <mesh position={[0, 0.03, 0.38]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.12, 0.28, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#60A5FA" emissiveIntensity={0.8} />
      </mesh>

      {/* 2. X-Ray Depth-Agnostic Silhouette (visible through all upper floors and walls) */}
      <mesh position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={999}>
        <ringGeometry args={[0.28, 0.65, 32]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.45} depthTest={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.55, 0]} renderOrder={999}>
        <sphereGeometry args={[0.15, 16, 16]} />
        <meshBasicMaterial color="#0284C7" transparent opacity={0.4} depthTest={false} />
      </mesh>

      {/* 3. Vertical Light Beacon Pillar */}
      <mesh position={[0, 1.8, 0]}>
        <cylinderGeometry args={[0.03, 0.16, 3.4, 16]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.25} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>

      {/* 4. 3D Humanoid Walking Character (Visible in Avatar View & Overview) */}
      {showBody && (
        <group>
          {/* Torso & Head Group with walking bob */}
          <group ref={torsoRef} position={[0, 0.95, 0]}>
            {/* Jacket / Torso */}
            <mesh position={[0, 0, 0]} castShadow>
              <boxGeometry args={[0.34, 0.44, 0.22]} />
              <meshStandardMaterial color="#1D4ED8" roughness={0.5} />
            </mesh>
            {/* White Collar / Lanyard Accent */}
            <mesh position={[0, 0.16, 0.115]}>
              <boxGeometry args={[0.14, 0.08, 0.02]} />
              <meshBasicMaterial color="#FFFFFF" />
            </mesh>

            {/* Head */}
            <mesh position={[0, 0.36, 0]} castShadow>
              <sphereGeometry args={[0.15, 16, 16]} />
              <meshStandardMaterial color="#FDBA74" roughness={0.6} />
            </mesh>
            {/* Dark Hair / Cap */}
            <mesh position={[0, 0.42, -0.02]}>
              <sphereGeometry args={[0.152, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color="#0F172A" roughness={0.7} />
            </mesh>

            {/* Left Arm (Pivoting at shoulder) */}
            <group ref={leftArmRef} position={[-0.22, 0.14, 0]}>
              <mesh position={[0, -0.18, 0]}>
                <boxGeometry args={[0.09, 0.36, 0.1]} />
                <meshStandardMaterial color="#1E40AF" />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.38, 0]}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshStandardMaterial color="#FDBA74" />
              </mesh>
            </group>

            {/* Right Arm (Pivoting at shoulder) */}
            <group ref={rightArmRef} position={[0.22, 0.14, 0]}>
              <mesh position={[0, -0.18, 0]}>
                <boxGeometry args={[0.09, 0.36, 0.1]} />
                <meshStandardMaterial color="#1E40AF" />
              </mesh>
              {/* Hand */}
              <mesh position={[0, -0.38, 0]}>
                <sphereGeometry args={[0.05, 12, 12]} />
                <meshStandardMaterial color="#FDBA74" />
              </mesh>
            </group>
          </group>

          {/* Left Leg (Pivoting at hip) */}
          <group ref={leftLegRef} position={[-0.1, 0.72, 0]}>
            <mesh position={[0, -0.28, 0]} castShadow>
              <boxGeometry args={[0.12, 0.56, 0.14]} />
              <meshStandardMaterial color="#1E293B" roughness={0.6} />
            </mesh>
            {/* Sneaker */}
            <mesh position={[0, -0.56, 0.04]}>
              <boxGeometry args={[0.13, 0.08, 0.22]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
            </mesh>
          </group>

          {/* Right Leg (Pivoting at hip) */}
          <group ref={rightLegRef} position={[0.1, 0.72, 0]}>
            <mesh position={[0, -0.28, 0]} castShadow>
              <boxGeometry args={[0.12, 0.56, 0.14]} />
              <meshStandardMaterial color="#1E293B" roughness={0.6} />
            </mesh>
            {/* Sneaker */}
            <mesh position={[0, -0.56, 0.04]}>
              <boxGeometry args={[0.13, 0.08, 0.22]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
            </mesh>
          </group>
        </group>
      )}

      {/* 5. Modern 3D Location Map Pin & Compact 'You are here' Marker */}
      <LocationPinMarker
        floorName={floorName}
        isWalking={isWalking}
        isLiveMode={isLiveMode}
        locationStatus={locationStatus}
        isStale={isStale}
        viewMode={viewMode}
      />
    </group>
  );
}

function LocationPinMarker({
  floorName,
  isWalking,
  isLiveMode,
  locationStatus,
  isStale,
  viewMode,
}: {
  floorName: string;
  isWalking: boolean;
  isLiveMode: boolean;
  locationStatus?: string | undefined;
  isStale: boolean;
  viewMode: NavViewMode;
}) {
  const pinGroupRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    // Gentle floating bob
    if (pinGroupRef.current) {
      pinGroupRef.current.position.y = 1.95 + Math.sin(t * 3.0) * 0.05;
    }
    // Subtle animated pulse ring underneath pin
    if (pulseRingRef.current) {
      const p = (t * 1.6) % 1;
      pulseRingRef.current.scale.setScalar(0.7 + p * 0.7);
      (pulseRingRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.75;
    }
  });

  // In Eye View (1st-person forward), do not render overhead pin right in front of camera
  if (viewMode === "eye") return null;

  return (
    <group ref={pinGroupRef} position={[0, 1.95, 0]}>
      {/* 3D Location Map Pin */}
      {/* Spherical Head */}
      <mesh position={[0, 0.22, 0]} renderOrder={998}>
        <sphereGeometry args={[0.13, 20, 20]} />
        <meshStandardMaterial color="#2563EB" emissive="#1D4ED8" emissiveIntensity={0.6} roughness={0.25} />
      </mesh>
      {/* Inner White Core Dot */}
      {[-0.08, 0.08].map((sideZ) => (
        <mesh key={`pin-dot-${sideZ}`} position={[0, 0.22, sideZ]} renderOrder={999}>
          <sphereGeometry args={[0.045, 14, 14]} />
          <meshBasicMaterial color="#FFFFFF" depthTest={false} />
        </mesh>
      ))}
      {/* Tapered Inverted Cone pointing down at avatar */}
      <mesh position={[0, 0.09, 0]} rotation={[Math.PI, 0, 0]} renderOrder={998}>
        <coneGeometry args={[0.13, 0.22, 20]} />
        <meshStandardMaterial color="#2563EB" emissive="#1D4ED8" emissiveIntensity={0.6} roughness={0.25} />
      </mesh>
      {/* X-Ray Silhouette halo so pin is clearly visible even behind walls */}
      <mesh position={[0, 0.16, 0]} renderOrder={999}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.35} depthTest={false} />
      </mesh>

      {/* Small animated pulsing ring directly beneath pin tip */}
      <mesh ref={pulseRingRef} position={[0, -0.04, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={999}>
        <ringGeometry args={[0.08, 0.22, 24]} />
        <meshBasicMaterial color="#38BDF8" transparent opacity={0.7} side={THREE.DoubleSide} depthTest={false} />
      </mesh>

      {/* Small Compact Modern HTML Badge (Fixed screen-space size, NO distanceFactor explosion!) */}
      <Html position={[0, 0.44, 0]} center zIndexRange={[100, 0]}>
        <div className="flex flex-col items-center pointer-events-none select-none">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-600/90 text-white shadow-md border border-white/40 backdrop-blur text-[11px] font-bold tracking-tight whitespace-nowrap">
            <span className="size-1.5 rounded-full bg-white animate-pulse" />
            <span>
              {isLiveMode && locationStatus === "searching"
                ? "Locating..."
                : isWalking
                ? "Walking"
                : "You are here"}
            </span>
            <span className="text-[9.5px] text-blue-200 font-semibold">· {floorName}</span>
          </div>
          {/* Downward pointer triangle */}
          <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-blue-600/90 drop-shadow-xs" />
          {isStale && (
            <span className="text-[8.5px] font-semibold bg-amber-500/95 text-white px-1.5 py-0.2 rounded-full mt-0.5 shadow-xs whitespace-nowrap">
              Stale location
            </span>
          )}
        </div>
      </Html>
    </group>
  );
}

// ==========================================
// 7. CONTINUOUS NAVIGATION WALKER & ROUTE CONTROLLER
// ==========================================

function NavigationSceneController({
  pathMetrics,
  floorYList,
  simRunning,
  setSimRunning,
  playbackSpeed,
  followMode,
  userInteracting,
  controlsRef,
  activeFloorId,
  setActiveFloorId,
  simIndex,
  setSimIndex,
  routeStepsLength,
  idleCoords,
  isNavigating,
  isStale,
  navProgressDistance,
  setNavProgressDistance,
  hasArrived,
  setHasArrived,
  cameraNavMode,
  isLiveMode,
  locationStatus,
  setIsTransitioningVertical,
  setWalkerY,
  updateNavigationProgress,
}: {
  pathMetrics: {
    points: [number, number, number][];
    distances: number[];
    total: number;
    nodeFloorIds: string[];
    nodeLevels: number[];
  } | null;
  floorYList: number[];
  simRunning: boolean;
  setSimRunning: (running: boolean) => void;
  playbackSpeed: number;
  followMode: boolean;
  userInteracting: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  activeFloorId: string;
  setActiveFloorId: (id: string) => void;
  simIndex: number;
  setSimIndex: (idx: number) => void;
  routeStepsLength: number;
  idleCoords: [number, number, number];
  isNavigating: boolean;
  isStale: boolean;
  navProgressDistance: number;
  setNavProgressDistance: (d: number) => void;
  hasArrived: boolean;
  setHasArrived: (arrived: boolean) => void;
  cameraNavMode: NavViewMode;
  isLiveMode: boolean;
  locationStatus?: string | undefined;
  setIsTransitioningVertical: (transitioning: boolean) => void;
  setWalkerY: (y: number) => void;
  updateNavigationProgress?: (progressRatio: number, currentCoords3D?: [number, number, number]) => void;
}) {
  const progressDistRef = useRef<number>(navProgressDistance);
  const currentHeadingRef = useRef<number>(0);
  const prevRouteKeyRef = useRef<string>("");
  const lastThrottleTimeRef = useRef<number>(0);
  const [currentPosition, setCurrentPosition] = useState<[number, number, number]>(idleCoords);
  const [isTransitioningVerticalState, setIsTransitioningVerticalState] = useState<boolean>(false);
  const keysPressed = useRef<{ [key: string]: boolean }>({});
  const manualPosRef = useRef<[number, number, number] | null>(null);
  const [isManualWalking, setIsManualWalking] = useState(false);

  // Keyboard listeners for WASD & Arrow Key walkthrough exploration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName)) return;
      const key = e.key.toLowerCase();
      keysPressed.current[key] = true;
      keysPressed.current[e.code.toLowerCase()] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      keysPressed.current[key] = false;
      keysPressed.current[e.code.toLowerCase()] = false;
    };
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  // Track unique route signature
  const routeKey = useMemo(() => {
    if (!pathMetrics || pathMetrics.points.length < 2) return "";
    const p0 = pathMetrics.points[0]!;
    const pEnd = pathMetrics.points[pathMetrics.points.length - 1]!;
    return `${p0[0].toFixed(2)},${p0[1].toFixed(2)},${p0[2].toFixed(2)}->${pEnd[0].toFixed(2)},${pEnd[1].toFixed(2)},${pEnd[2].toFixed(2)}:${pathMetrics.total.toFixed(1)}`;
  }, [pathMetrics]);

  // Synchronize on actual route change (DOES NOT RESET on floor change or re-renders!)
  useEffect(() => {
    if (!routeKey) {
      prevRouteKeyRef.current = "";
      manualPosRef.current = null;
      return;
    }
    if (routeKey !== prevRouteKeyRef.current) {
      prevRouteKeyRef.current = routeKey;
      manualPosRef.current = null;
      progressDistRef.current = 0;
      setNavProgressDistance(0);
      setHasArrived(false);

      // Initialize heading along first valid segment
      if (pathMetrics && pathMetrics.points.length >= 2) {
        for (let i = 0; i < pathMetrics.points.length - 1; i++) {
          const dx = pathMetrics.points[i + 1]![0] - pathMetrics.points[i]![0];
          const dz = pathMetrics.points[i + 1]![2] - pathMetrics.points[i]![2];
          if (Math.hypot(dx, dz) > 0.05) {
            currentHeadingRef.current = Math.atan2(dx, dz);
            break;
          }
        }
      }
    }
  }, [routeKey, pathMetrics, setNavProgressDistance, setHasArrived]);

  // Reset manual walk position when active floor or idle coordinates change
  useEffect(() => {
    manualPosRef.current = null;
  }, [activeFloorId, idleCoords]);

  // External reset synchronization (e.g. Restart button)
  useEffect(() => {
    if (navProgressDistance === 0) {
      progressDistRef.current = 0;
    }
  }, [navProgressDistance]);

  useFrame((state, delta) => {
    const clampedDelta = Math.min(delta, 0.1);

    if (isNavigating && pathMetrics && pathMetrics.total > 0) {
      // 1. Advance distance using elapsed time and selected speed
      if (simRunning && !hasArrived) {
        const speed = 1.6 * playbackSpeed;
        progressDistRef.current += clampedDelta * speed;

        if (progressDistRef.current >= pathMetrics.total) {
          progressDistRef.current = pathMetrics.total;
          setSimRunning(false);
          setHasArrived(true);
        }
      }

      if (hasArrived) {
        progressDistRef.current = pathMetrics.total;
      }

      const d = Math.max(0, Math.min(progressDistRef.current, pathMetrics.total));
      const { points, distances, nodeFloorIds, nodeLevels } = pathMetrics;

      // Find active segment along polyline
      let segIndex = 0;
      for (let i = 0; i < distances.length - 1; i++) {
        if (d >= distances[i]! && d <= distances[i + 1]!) {
          segIndex = i;
          break;
        }
      }

      const d0 = distances[segIndex]!;
      const d1 = distances[segIndex + 1]!;
      const p0 = points[segIndex]!;
      const p1 = points[segIndex + 1]!;
      const segLen = d1 - d0;
      const alpha = segLen > 0 ? (d - d0) / segLen : 0;

      const level0 = nodeLevels[segIndex] ?? 0;
      const level1 = nodeLevels[segIndex + 1] ?? 0;
      const floorY0 = floorYList[level0] ?? p0[1];
      const floorY1 = floorYList[level1] ?? p1[1];

      // Current navigator position aligned to dynamic animated floor height
      let x = p0[0] + (p1[0] - p0[0]) * alpha;
      const y = floorY0 + (floorY1 - floorY0) * alpha;
      let z = p0[2] + (p1[2] - p0[2]) * alpha;

      // Detect vertical elevator/stairs movement to trigger exploded floor separation
      const isVertSeg = Math.abs(p1[1] - p0[1]) > 0.8;
      setIsTransitioningVerticalState(isVertSeg);
      setIsTransitioningVertical(isVertSeg);

      // Safe continuous collision clearance against walls & furniture
      if (!isVertSeg) {
        const activeFloor = alpha < 0.5 ? nodeFloorIds[segIndex]! : nodeFloorIds[segIndex + 1]!;
        const colRes = resolveAvatarCollision(x, z, activeFloor, AVATAR_RADIUS);
        x = colRes.x;
        z = colRes.z;
      }

      setCurrentPosition([x, y, z]);
      setWalkerY(y);

      // Sample look-ahead point for forward heading
      const lookAheadDist = Math.min(d + 4.2, pathMetrics.total);
      let aheadSegIdx = segIndex;
      for (let i = segIndex; i < distances.length - 1; i++) {
        if (lookAheadDist >= distances[i]! && lookAheadDist <= distances[i + 1]!) {
          aheadSegIdx = i;
          break;
        }
      }
      const ad0 = distances[aheadSegIdx]!;
      const ad1 = distances[aheadSegIdx + 1]!;
      const ap0 = points[aheadSegIdx]!;
      const ap1 = points[aheadSegIdx + 1]!;
      const aSegLen = ad1 - ad0;
      const aAlpha = aSegLen > 0 ? (lookAheadDist - ad0) / aSegLen : 0;
      const aheadX = ap0[0] + (ap1[0] - ap0[0]) * aAlpha;
      const aheadZ = ap0[2] + (ap1[2] - ap0[2]) * aAlpha;

      let fwdX = aheadX - x;
      let fwdZ = aheadZ - z;
      if (Math.hypot(fwdX, fwdZ) < 0.05) {
        const segDx = p1[0] - p0[0];
        const segDz = p1[2] - p0[2];
        if (Math.hypot(segDx, segDz) > 0.05) {
          fwdX = segDx;
          fwdZ = segDz;
        }
      }

      if (Math.hypot(fwdX, fwdZ) > 0.02) {
        const targetHeading = Math.atan2(fwdX, fwdZ);
        const angleDiff = Math.atan2(
          Math.sin(targetHeading - currentHeadingRef.current),
          Math.cos(targetHeading - currentHeadingRef.current)
        );
        currentHeadingRef.current += angleDiff * Math.min(1, clampedDelta * 7.5);
      }

      const smoothFx = Math.sin(currentHeadingRef.current);
      const smoothFz = Math.cos(currentHeadingRef.current);

      // Automatically update active floor without resetting progress
      const activeSegFloor = alpha < 0.5 ? nodeFloorIds[segIndex]! : nodeFloorIds[segIndex + 1]!;
      if (activeSegFloor && activeSegFloor !== activeFloorId) {
        setActiveFloorId(activeSegFloor);
      }

      // ROUTE-ALIGNED CAMERA CONTROLLER
      if (followMode && !userInteracting && controlsRef.current) {
        const controls = controlsRef.current;
        const eyeHeight = 1.55;

        let targetCamPos: THREE.Vector3;
        let targetLookAt: THREE.Vector3;

        if (cameraNavMode === "eye") {
          // Eye View: Eye-Level Forward Navigation View looking straight ahead down corridor
          targetCamPos = new THREE.Vector3(x, y + eyeHeight, z);
          targetLookAt = new THREE.Vector3(x + smoothFx * 4.5, y + eyeHeight - 0.05, z + smoothFz * 4.5);
        } else if (cameraNavMode === "avatar") {
          // Avatar View: Third-person chase view with avatar in frame
          targetCamPos = new THREE.Vector3(x - smoothFx * 2.8, y + 2.0, z - smoothFz * 2.8);
          targetLookAt = new THREE.Vector3(x + smoothFx * 3.0, y + 1.25, z + smoothFz * 3.0);
        } else {
          // Overview
          targetCamPos = new THREE.Vector3(x + 16, y + 14, z + 16);
          targetLookAt = new THREE.Vector3(x, y + 0.5, z);
        }

        const lerpFactor = Math.min(1, clampedDelta * 7.5);
        state.camera.position.lerp(targetCamPos, lerpFactor);
        controls.target.lerp(targetLookAt, lerpFactor);
        controls.update();
      }

      // Throttled synchronization for UI progress indicators
      const now = performance.now();
      if (now - lastThrottleTimeRef.current > 75) {
        lastThrottleTimeRef.current = now;
        setNavProgressDistance(d);
        if (segIndex !== simIndex) {
          setSimIndex(segIndex);
        }
        if (updateNavigationProgress) {
          const progressRatio = pathMetrics.total > 0 ? progressDistRef.current / pathMetrics.total : 0;
          updateNavigationProgress(progressRatio, [x, y, z]);
        }
      }
    } else {
      // Idle or interactive manual walkthrough mode
      const idleFloorDef = FLOORS.find((f) => f.id === activeFloorId);
      const idleY = floorYList[idleFloorDef?.level ?? 0] ?? idleCoords[1];

      // Check if user is pressing WASD or Arrow Keys for manual hospital walkthrough
      const k = keysPressed.current;
      const fwd = Boolean(k["w"] || k["arrowup"] || k["keyw"]);
      const bwd = Boolean(k["s"] || k["arrowdown"] || k["keys"]);
      const left = Boolean(k["a"] || k["arrowleft"] || k["keya"]);
      const right = Boolean(k["d"] || k["arrowright"] || k["keyd"]);

      let moving = false;
      if (fwd || bwd || left || right) {
        moving = true;
        const speed = 2.4;
        const curPos = manualPosRef.current ?? currentPosition;

        // Compute forward and right unit vectors relative to current camera heading or avatar heading
        let head = currentHeadingRef.current;
        if (cameraNavMode === "overview" && controlsRef.current) {
          const cam = state.camera;
          const camDir = new THREE.Vector3();
          cam.getWorldDirection(camDir);
          camDir.y = 0;
          camDir.normalize();
          head = Math.atan2(camDir.x, camDir.z);
        }

        const sinH = Math.sin(head);
        const cosH = Math.cos(head);

        let moveDirX = 0;
        let moveDirZ = 0;

        if (fwd) {
          moveDirX += sinH;
          moveDirZ += cosH;
        }
        if (bwd) {
          moveDirX -= sinH;
          moveDirZ -= cosH;
        }
        if (left) {
          moveDirX -= cosH;
          moveDirZ += sinH;
        }
        if (right) {
          moveDirX += cosH;
          moveDirZ -= sinH;
        }

        const len = Math.hypot(moveDirX, moveDirZ);
        if (len > 0.001) {
          moveDirX /= len;
          moveDirZ /= len;

          // Sub-step movement: divide total frame step into increments ≤ WALL_THICKNESS/4
          // so the avatar can never tunnel through thin walls at any frame rate.
          const MAX_SUBSTEP = 0.04; // metres — safe fraction of min wall thickness (0.16m)
          const totalStep = speed * clampedDelta;
          const subStepCount = Math.max(1, Math.ceil(totalStep / MAX_SUBSTEP));
          const subStepDist = totalStep / subStepCount;

          let curX = curPos[0];
          let curZ = curPos[2];
          for (let si = 0; si < subStepCount; si++) {
            const tx = curX + moveDirX * subStepDist;
            const tz = curZ + moveDirZ * subStepDist;
            const colRes = resolveAvatarCollision(tx, tz, activeFloorId, AVATAR_RADIUS);
            curX = colRes.x;
            curZ = colRes.z;
          }

          // Update heading towards actual movement vector
          const actualDx = curX - curPos[0];
          const actualDz = curZ - curPos[2];
          if (Math.hypot(actualDx, actualDz) > 0.005) {
            const targetHeading = Math.atan2(actualDx, actualDz);
            const diff = Math.atan2(
              Math.sin(targetHeading - currentHeadingRef.current),
              Math.cos(targetHeading - currentHeadingRef.current)
            );
            currentHeadingRef.current += diff * Math.min(1, clampedDelta * 10.0);
          }

          const newPos: [number, number, number] = [curX, idleY, curZ];
          manualPosRef.current = newPos;
          setCurrentPosition(newPos);
          setWalkerY(idleY);
        }
      } else {
        // If not actively moving manually and no manual position was established yet, align with idleCoords
        if (!manualPosRef.current) {
          const idlePos: [number, number, number] = [idleCoords[0], idleY, idleCoords[2]];
          setCurrentPosition(idlePos);
          setWalkerY(idleY);
        }
      }

      setIsManualWalking(moving);
      setIsTransitioningVerticalState(false);
      setIsTransitioningVertical(false);

      const activePos = manualPosRef.current ?? currentPosition;
      const [ix, iy, iz] = activePos;
      const smoothFx = Math.sin(currentHeadingRef.current);
      const smoothFz = Math.cos(currentHeadingRef.current);

      if (followMode && !userInteracting && controlsRef.current) {
        const controls = controlsRef.current;
        if (cameraNavMode === "eye") {
          const eyeHeight = 1.55;
          const targetCamPos = new THREE.Vector3(ix, iy + eyeHeight, iz);
          const targetLookAt = new THREE.Vector3(ix + smoothFx * 4.5, iy + eyeHeight - 0.05, iz + smoothFz * 4.5);
          state.camera.position.lerp(targetCamPos, Math.min(1, clampedDelta * 5.0));
          controls.target.lerp(targetLookAt, Math.min(1, clampedDelta * 5.0));
        } else if (cameraNavMode === "avatar") {
          const targetCamPos = new THREE.Vector3(ix - smoothFx * 2.8, iy + 2.0, iz - smoothFz * 2.8);
          const targetLookAt = new THREE.Vector3(ix + smoothFx * 3.0, iy + 1.25, iz + smoothFz * 3.0);
          state.camera.position.lerp(targetCamPos, Math.min(1, clampedDelta * 5.0));
          controls.target.lerp(targetLookAt, Math.min(1, clampedDelta * 5.0));
        } else {
          controls.target.lerp(
            new THREE.Vector3(ix, iy + 0.6, iz),
            Math.min(1, clampedDelta * 4.0)
          );
        }
        controls.update();
      }
    }
  });

  const activeFloorDef = FLOORS.find((f) => f.id === activeFloorId);
  const floorName = activeFloorDef ? `${activeFloorDef.shortName}` : "Ground Floor";

  return (
    <HospitalAvatar
      position={currentPosition}
      heading={currentHeadingRef.current}
      isWalking={(isNavigating && simRunning && !hasArrived) || isManualWalking}
      playbackSpeed={playbackSpeed}
      viewMode={cameraNavMode}
      isStale={isStale}
      locationStatus={locationStatus}
      isLiveMode={isLiveMode}
      floorName={floorName}
      isVerticalTransition={isTransitioningVerticalState}
    />
  );
}

// ==========================================
// 8. CAMERA TRANSITION & RESPONSIVE FRAMING
// ==========================================

function SceneCameraController({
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
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  const startTimeRef = useRef<number>(0);
  const startCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const startLookAtRef = useRef<THREE.Vector3>(new THREE.Vector3());

  useEffect(() => {
    if (isAnimating && targetPos && targetLookAt && controlsRef.current) {
      startTimeRef.current = performance.now();
      startCamPosRef.current.copy(controlsRef.current.object.position);
      startLookAtRef.current.copy(controlsRef.current.target);
    }
  }, [isAnimating, targetPos, targetLookAt, controlsRef]);

  useFrame(() => {
    if (!isAnimating || !targetPos || !targetLookAt || !controlsRef.current) return;

    const camera = controlsRef.current.object;
    const controls = controlsRef.current;
    const elapsedSec = (performance.now() - startTimeRef.current) / 1000;
    const duration = 0.85; // 850ms smooth cubic glide
    const rawProgress = Math.min(1, elapsedSec / duration);
    // Smooth ease-out cubic
    const t = 1 - Math.pow(1 - rawProgress, 3);

    camera.position.lerpVectors(startCamPosRef.current, targetPos, t);
    controls.target.lerpVectors(startLookAtRef.current, targetLookAt, t);
    controls.update();

    if (rawProgress >= 1) {
      onTransitionEnd();
    }
  });

  return null;
}

function ResponsiveModelFraming({
  hasUserInteracted,
  routeActive,
  controlsRef,
  onResetTrigger,
}: {
  hasUserInteracted: boolean;
  routeActive: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onResetTrigger?: (fn: () => void) => void;
}) {
  const { camera, size } = useThree();
  const initialFramedRef = useRef(false);

  const frameModel = useCallback(() => {
    if (!controlsRef.current) return;
    const controls = controlsRef.current;

    // Building visual center
    const targetCenter = new THREE.Vector3(0, 1.8, 0);

    // Calculate optimal distance for perspective camera with fov 38
    const fov = (camera as THREE.PerspectiveCamera).fov * (Math.PI / 180);
    const aspect = size.width / Math.max(size.height, 1);

    // Bounding footprint radius (~25.5m)
    const radius = 25.5;
    const distVertical = radius / Math.sin(fov / 2);
    const distHorizontal = radius / (Math.sin(fov / 2) * Math.min(aspect, 1.45));
    const optimalDist = Math.max(distVertical, distHorizontal) * 1.15;

    // Balanced elevated isometric perspective looking at building center
    const dir = new THREE.Vector3(1.0, 0.82, 1.0).normalize();
    const optimalPos = new THREE.Vector3().copy(targetCenter).addScaledVector(dir, optimalDist);

    camera.position.copy(optimalPos);
    controls.target.copy(targetCenter);
    controls.update();
  }, [camera, size.width, size.height, controlsRef]);

  // Expose frameModel to reset camera
  useEffect(() => {
    if (onResetTrigger) {
      onResetTrigger(frameModel);
    }
  }, [frameModel, onResetTrigger]);

  // Frame on mount
  useEffect(() => {
    if (!initialFramedRef.current) {
      initialFramedRef.current = true;
      frameModel();
    }
  }, [frameModel]);

  // Reframe on resize if user hasn't manually orbited or navigated
  useEffect(() => {
    if (!hasUserInteracted && !routeActive) {
      frameModel();
    }
  }, [size.width, size.height, hasUserInteracted, routeActive, frameModel]);

  return null;
}

function ControlsInteractivity({
  onUserInteract,
}: {
  onUserInteract: () => void;
}) {
  const { controls } = useThree();
  useEffect(() => {
    if (!controls) return;
    const ctrl = controls as unknown as OrbitControlsImpl;
    const handleStart = () => {
      onUserInteract();
    };
    ctrl.addEventListener("start", handleStart);
    return () => {
      ctrl.removeEventListener("start", handleStart);
    };
  }, [controls, onUserInteract]);

  return null;
}

// ==========================================
// 8. MAIN HOSPITAL 3D EXPLORER COMPONENT
// ==========================================

export function Hospital3DModel({ className }: { className?: string }) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const resetFramingRef = useRef<(() => void) | null>(null);
  const {
    route,
    activeFloorId,
    setActiveFloorId,
    currentNodeId,
    destinationId,
    startNavigation,
    stopNavigation,
    selectedSpaceId,
    selectSpace,
    closures,
    layers,
    toggleLayer,
    simRunning,
    setSimRunning,
    simIndex,
    setSimIndex,
    playbackSpeed,
    navProgressDistance,
    setNavProgressDistance,
    hasArrived,
    setHasArrived,
    restartRoute,
    deviceLocation,
    locationStatus,
    isLocationStale,
    requestDeviceLocation,
    isLiveMode,
    updateNavigationProgress,
    navigationSessionId,
    navigationStatus,
    distanceTravelled,
    distanceRemaining,
    activeStepIndex,
    activeStep,
    avatar3DCoords,
    accessibility,
  } = useHospinav();

  // Developer Diagnostic HUD State & Shortcut Listener (Ctrl+Shift+D)
  const [showDiagnostics, setShowDiagnostics] = useState<boolean>(false);
  const [speechState, setSpeechState] = useState<SpeechState>("IDLE");

  useEffect(() => {
    return SpeechManager.subscribe((state) => {
      setSpeechState(state);
    });
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === "D" || e.key === "d")) {
        e.preventDefault();
        setShowDiagnostics((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Visual & Inspection Modes
  const [viewMode, setViewMode] = useState<"assembled" | "exploded" | "solo">("assembled");
  const [explodedSpacing, setExplodedSpacing] = useState<number>(1.85);
  const [roofMode, setRoofMode] = useState<"visible" | "faded" | "hidden">("visible");
  const [glassMode, setGlassMode] = useState<"tinted" | "transparent" | "hidden">("tinted");

  // Navigation Follow State & Camera Walking View
  const [followMode, setFollowMode] = useState<boolean>(true);
  const [userInteracting, setUserInteracting] = useState<boolean>(false);
  const [cameraNavMode, setCameraNavMode] = useState<NavViewMode>("avatar");
  const [isTransitioningVertical, setIsTransitioningVertical] = useState<boolean>(false);
  const [walkerY, setWalkerY] = useState<number>(0);

  // Camera Animation State (for smooth overview and my-location glides)
  const [targetPos, setTargetPos] = useState<THREE.Vector3 | null>(null);
  const [targetLookAt, setTargetLookAt] = useState<THREE.Vector3 | null>(null);
  const [isAnimatingCamera, setIsAnimatingCamera] = useState<boolean>(false);

  // Animated Floor Y Positions
  const currentFloorYRef = useRef<number[]>([0, 4.4, 8.8, 13.2]);
  const [, setRerenderTick] = useState(0);

  // Calculate target Y positions for each floor
  const targetFloorYList = useMemo(() => {
    return FLOORS.map((floor) => {
      if (viewMode === "solo") {
        const activeFloor = FLOORS.find((f) => f.id === activeFloorId) ?? FLOORS[0]!;
        return (floor.level - activeFloor.level) * 16;
      }
      if (viewMode === "exploded" || isTransitioningVertical) {
        return (floor.level - FLOOR_CENTER) * (FLOOR_HEIGHT_BASE * (isTransitioningVertical ? 1.75 : explodedSpacing));
      }
      return (floor.level - FLOOR_CENTER) * FLOOR_HEIGHT_BASE;
    });
  }, [viewMode, explodedSpacing, activeFloorId, isTransitioningVertical]);

  // Smooth floor Y transition (only animates when target positions change)
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const loop = (currentTime: number) => {
      const deltaSec = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      let floorChanged = false;
      for (let i = 0; i < 4; i++) {
        const target = targetFloorYList[i] ?? 0;
        const current = currentFloorYRef.current[i] ?? 0;
        if (Math.abs(target - current) > 0.01) {
          currentFloorYRef.current[i] = THREE.MathUtils.lerp(current, target, deltaSec * 6.0);
          floorChanged = true;
        }
      }
      if (floorChanged) {
        setRerenderTick((t) => t + 1);
        animId = requestAnimationFrame(loop);
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [targetFloorYList]);

  // Compute polyline path metrics from active route with stable floor coordinates
  const pathMetrics = useMemo(() => {
    if (!route || route.nodes.length < 2) return null;

    const points: [number, number, number][] = [];
    const nodeFloorIds: string[] = [];
    const nodeLevels: number[] = [];
    const distances: number[] = [0];
    let total = 0;

    for (let i = 0; i < route.nodes.length; i++) {
      const node = route.nodes[i]!;
      const x = modelX(node.x);
      const z = modelZ(node.y);
      const level = node.level;
      // Fixed assembled building floor coordinates (0, 4.4, 8.8, 13.2)
      const y = (level - FLOOR_CENTER) * FLOOR_HEIGHT_BASE;

      // Handle duplicate points and zero-length segments
      if (points.length > 0) {
        const prev = points[points.length - 1]!;
        const d = Math.hypot(x - prev[0], y - prev[1], z - prev[2]);
        if (d < 0.001) {
          // Skip duplicate consecutive points / zero-length segments
          continue;
        }
        total += d;
        distances.push(total);
      }
      points.push([x, y, z]);
      nodeFloorIds.push(node.floorId);
      nodeLevels.push(node.level);
    }

    if (points.length < 2) return null;

    return { points, distances, total, nodeFloorIds, nodeLevels };
  }, [route]);

  // Compute idle world coordinates (when not actively walking along a route)
  const idleCoords = useMemo(() => {
    if (isLiveMode && deviceLocation?.campusCoords) {
      const cx = modelX(deviceLocation.campusCoords.x);
      const cz = modelZ(deviceLocation.campusCoords.y);
      const cy = targetFloorYList[0] ?? 0;
      return [cx, cy, cz] as [number, number, number];
    }
    const node = NODES.get(currentNodeId);
    if (node) {
      const cx = modelX(node.x);
      const cz = modelZ(node.y);
      const cy = targetFloorYList[node.level] ?? 0;
      return [cx, cy, cz] as [number, number, number];
    }
    return [0, 0, 0] as [number, number, number];
  }, [currentNodeId, isLiveMode, deviceLocation, targetFloorYList]);

  // When route starts or changes, assemble building & engage follow mode
  useEffect(() => {
    if (route) {
      if (viewMode === "exploded") {
        setViewMode("assembled");
      }
      setFollowMode(true);
      setUserInteracting(false);
    } else {
      setFollowMode(false);
    }
  }, [route, viewMode]);

  // When simRunning starts, ensure camera follows
  useEffect(() => {
    if (simRunning) {
      setFollowMode(true);
      setUserInteracting(false);
    }
  }, [simRunning]);

  // Smooth camera glide trigger
  const triggerCameraGlide = useCallback((pos: THREE.Vector3, lookAt: THREE.Vector3) => {
    setTargetPos(pos);
    setTargetLookAt(lookAt);
    setIsAnimatingCamera(true);
  }, []);

  // Default overview position using dynamic framed camera
  const handleResetCamera = useCallback(() => {
    setUserInteracting(false);
    setFollowMode(false);
    if (resetFramingRef.current) {
      resetFramingRef.current();
    } else {
      triggerCameraGlide(new THREE.Vector3(26, 24, 26), new THREE.Vector3(0, 1.8, 0));
    }
  }, [triggerCameraGlide]);

  // Focus My Location: smooth focus glide, then fully restore orbit controls
  const handleFocusMyLocation = useCallback(() => {
    setUserInteracting(false);

    let targetX = 0;
    let targetY = 0;
    let targetZ = 0;
    let targetFloor = activeFloorId;

    if (isLiveMode && deviceLocation?.campusCoords) {
      targetX = modelX(deviceLocation.campusCoords.x);
      targetZ = modelZ(deviceLocation.campusCoords.y);
      targetY = currentFloorYRef.current[0] ?? 0;
      targetFloor = "G";
    } else {
      const node = NODES.get(currentNodeId);
      if (node) {
        targetX = modelX(node.x);
        targetZ = modelZ(node.y);
        targetY = currentFloorYRef.current[node.level] ?? 0;
        targetFloor = node.floorId;
      }
    }

    if (targetFloor !== activeFloorId) {
      setActiveFloorId(targetFloor);
    }

    if (route) {
      // During active navigation, re-engage follow mode
      setFollowMode(true);
      return;
    }

    // Set follow mode during glide so camera centers on location;
    // onTransitionEnd will set isAnimatingCamera(false) AND setFollowMode(false)
    // so orbit, pan, and zoom are 100% unrestricted afterward!
    setFollowMode(true);

    if (cameraNavMode === "eye") {
      triggerCameraGlide(
        new THREE.Vector3(targetX, targetY + 1.55, targetZ),
        new THREE.Vector3(targetX + 4.5, targetY + 1.5, targetZ)
      );
    } else if (cameraNavMode === "avatar") {
      triggerCameraGlide(
        new THREE.Vector3(targetX - 2.8, targetY + 2.0, targetZ - 2.8),
        new THREE.Vector3(targetX, targetY + 1.2, targetZ)
      );
    } else {
      triggerCameraGlide(
        new THREE.Vector3(targetX + 16, targetY + 14, targetZ + 16),
        new THREE.Vector3(targetX, targetY + 0.6, targetZ)
      );
    }
  }, [
    route,
    cameraNavMode,
    isLiveMode,
    deviceLocation,
    currentNodeId,
    activeFloorId,
    setActiveFloorId,
    triggerCameraGlide,
  ]);

  // Resume camera follow
  const handleResumeFollow = useCallback(() => {
    setUserInteracting(false);
    setFollowMode(true);
  }, []);

  const startNode = useMemo(() => NODES.get(currentNodeId), [currentNodeId]);
  const destNode = useMemo(() => (destinationId ? NODES.get(destinationId) : null), [destinationId]);

  return (
    <div
      className={cn(
        "hospital-3d-model relative overflow-hidden rounded-2xl border border-slate-200 bg-[#F0F6FC] shadow-sm select-none",
        className,
      )}
      onPointerDown={() => {
        if (isAnimatingCamera) {
          setIsAnimatingCamera(false);
          setFollowMode(false);
        }
      }}
      onWheel={() => {
        if (isAnimatingCamera) {
          setIsAnimatingCamera(false);
          setFollowMode(false);
        }
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%" }}
        camera={{ position: [32, 28, 32], fov: 38 }}
        onCreated={({ scene }) => {
          scene.background = new THREE.Color(PALETTE.bg);
        }}
      >
        {/* Soft daylight illumination */}
        <ambientLight intensity={0.65} color="#FFFFFF" />
        <hemisphereLight args={["#E0F2FE", "#E2E8F0", 0.55]} />
        <directionalLight
          castShadow
          position={[24, 36, 18]}
          intensity={1.2}
          shadow-mapSize={[2048, 2048]}
          color="#FFFFFF"
        />
        <directionalLight position={[-16, 18, -16]} intensity={0.35} color="#DBEAFE" />

        {/* Campus Environment & Approach Roads */}
        <CampusEnvironment baseY={currentFloorYRef.current[0] ?? 0} />

        {/* Building Exterior Glass Façade (hidden during navigation to eliminate corridor obstruction) */}
        {!route && (
          <BuildingShell
            floorYList={currentFloorYRef.current}
            glassMode={glassMode}
          />
        )}

        {/* Roof Structure (hidden during navigation to prevent overhead obstruction) */}
        {!route && roofMode !== "hidden" && (
          <RoofCanopy
            roofY={(currentFloorYRef.current[3] ?? 13.2) + 3.6}
            roofMode={roofMode}
          />
        )}

        {/* Vertical Elevator Shaft and Moving Cabin */}
        <VerticalElevatorShaft
          baseY={currentFloorYRef.current[0] ?? 0}
          topY={currentFloorYRef.current[3] ?? 13.2}
          walkerFloorY={walkerY}
          isMovingVertical={isTransitioningVertical}
          activeFloorY={currentFloorYRef.current[FLOORS.find((f) => f.id === activeFloorId)?.level ?? 0] ?? 0}
        />

        {/* Four Occupied Hospital Floors with Rigid Local Hierarchy */}
        {FLOORS.map((floor) => {
          const floorY = currentFloorYRef.current[floor.level] ?? 0;
          const isSolo = viewMode === "solo";
          const isActive = floor.id === activeFloorId;
          const isVisible = !isSolo || isActive;

          if (!isVisible) return null;

          // During route navigation, cut away floors above active floor to keep corridor visible
          const activeFloor = FLOORS.find((f) => f.id === activeFloorId) ?? FLOORS[0]!;
          if (route && floor.level > activeFloor.level) return null;

          return (
            <group
              key={floor.id}
              name={`floor-group-${floor.id}`}
              position={[0, floorY, 0]}
            >
              {/* Floor Slab */}
              <mesh position={[0, 0, 0]} receiveShadow>
                <boxGeometry
                  args={[
                    (RING.x2 - RING.x1) * SCALE,
                    FLOOR_THICKNESS,
                    (RING.yBottom - RING.yTop) * SCALE,
                  ]}
                />
                <meshStandardMaterial
                  color={isActive ? PALETTE.floorSlabActive : PALETTE.floorSlab}
                  roughness={0.7}
                />
                <Edges
                  color={isActive ? PALETTE.floorSlabActiveEdge : PALETTE.floorSlabEdge}
                  linewidth={isActive ? 2 : 1}
                />
              </mesh>

              {/* North Walkable Corridor Floor Slab (3.6m Wide) */}
              <mesh
                position={[
                  modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2),
                  FLOOR_THICKNESS / 2 + 0.01,
                  modelZ(222),
                ]}
              >
                <boxGeometry
                  args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.02, 75 * SCALE]}
                />
                <meshStandardMaterial color={PALETTE.corridor} roughness={0.6} />
              </mesh>

              {/* North Corridor Wayfinding Guideline */}
              <mesh
                position={[
                  modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2),
                  FLOOR_THICKNESS / 2 + 0.022,
                  modelZ(222),
                ]}
              >
                <boxGeometry
                  args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.01, 0.1]}
                />
                <meshBasicMaterial color={PALETTE.corridorStripe} />
              </mesh>

              {/* South Walkable Corridor Floor Slab (3.6m Wide) */}
              <mesh
                position={[
                  modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2),
                  FLOOR_THICKNESS / 2 + 0.01,
                  modelZ(378),
                ]}
              >
                <boxGeometry
                  args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.02, 75 * SCALE]}
                />
                <meshStandardMaterial color={PALETTE.corridor} roughness={0.6} />
              </mesh>

              {/* South Corridor Wayfinding Guideline */}
              <mesh
                position={[
                  modelX((CORRIDOR.x1 + CORRIDOR.x2) / 2),
                  FLOOR_THICKNESS / 2 + 0.022,
                  modelZ(378),
                ]}
              >
                <boxGeometry
                  args={[(CORRIDOR.x2 - CORRIDOR.x1) * SCALE, 0.01, 0.1]}
                />
                <meshBasicMaterial color={PALETTE.corridorStripe} />
              </mesh>

              {/* Wide Cross-Corridors Linking North & South Wings */}
              {[
                { cx: 85, cw: 50 },
                { cx: 215, cw: 70 },
                { cx: 545, cw: 70 },
                { cx: 700, cw: 80 },
                { cx: 900, cw: 60 },
              ].map((cross) => (
                <mesh
                  key={`cross-floor-${cross.cx}`}
                  position={[
                    modelX(cross.cx),
                    FLOOR_THICKNESS / 2 + 0.01,
                    modelZ(300),
                  ]}
                >
                  <boxGeometry args={[cross.cw * SCALE, 0.02, 80 * SCALE]} />
                  <meshStandardMaterial color={PALETTE.corridor} roughness={0.6} />
                </mesh>
              ))}

              {/* Modern Hospital Corridor Ceiling Lights */}
              <CorridorCeilingLights />

              {/* Wayfinding Directional Signboards at Key Corridor Intersections */}
              <CorridorWayfindingSign position={[modelX(215), 2.15, modelZ(222)]} />
              <CorridorWayfindingSign position={[modelX(215), 2.15, modelZ(378)]} />
              <CorridorWayfindingSign position={[modelX(700), 2.15, modelZ(222)]} />
              <CorridorWayfindingSign position={[modelX(700), 2.15, modelZ(378)]} />

              {/* Spaces and Room Divisions */}
              {floor.spaces.map((space) => {
                let layerVisible = true;
                if (space.type === "department" && !layers.departments) layerVisible = false;
                if (space.type === "emergency" && !layers.emergency) layerVisible = false;
                if (["toilet", "cafeteria", "waiting", "pharmacy", "reception", "lab", "radiology", "billing"].includes(space.type) && !layers.facilities) layerVisible = false;
                if (["lift", "stairs", "ramp", "aed", "firstaid", "exit"].includes(space.type) && !layers.services) layerVisible = false;

                return (
                  <SpaceBlock
                    key={space.id}
                    space={space}
                    status={closures[`n-${floor.id}-${space.id}`] ?? "open"}
                    selected={isActive && selectedSpaceId === space.id}
                    onSelect={() => {
                      if (isActive) selectSpace(selectedSpaceId === space.id ? null : space.id);
                    }}
                    visibleLayer={layerVisible}
                  />
                );
              })}

              {/* Floor-Local Route Line Segments (Locked to this floor group) */}
              {route && (
                <group position={[0, FLOOR_THICKNESS / 2 + 0.05, 0]}>
                  {route.edges.map((edge) => {
                    const from = route.nodes.find((n) => n.id === edge.source);
                    const to = route.nodes.find((n) => n.id === edge.destination);
                    if (!from || !to || from.floorId !== floor.id || to.floorId !== floor.id) return null;

                    const p1: [number, number, number] = [modelX(from.x), 0, modelZ(from.y)];
                    const p2: [number, number, number] = [modelX(to.x), 0, modelZ(to.y)];

                    return (
                      <group key={`route-edge-${edge.id}`}>
                        <Line points={[p1, p2]} color="#FFFFFF" lineWidth={8} transparent opacity={0.9} />
                        <Line points={[p1, p2]} color={PALETTE.routePrimary} lineWidth={5} />
                      </group>
                    );
                  })}
                </group>
              )}

              {/* Destination Beacon on this Floor */}
              {destNode && destNode.floorId === floor.id && (
                <group position={[modelX(destNode.x), FLOOR_THICKNESS / 2 + 0.1, modelZ(destNode.y)]}>
                  <mesh position={[0, 0.8, 0]}>
                    <cylinderGeometry args={[0.03, 0.22, 1.6, 16]} />
                    <meshBasicMaterial color="#2563EB" transparent opacity={0.4} side={THREE.DoubleSide} />
                  </mesh>
                  <mesh position={[0, 1.6, 0]}>
                    <sphereGeometry args={[0.15, 16, 16]} />
                    <meshStandardMaterial color="#2563EB" emissive="#60A5FA" emissiveIntensity={1.8} />
                  </mesh>
                </group>
              )}
            </group>
          );
        })}

        {/* Real Continuous Movement Walker & In-Canvas Camera Tracking */}
        <NavigationSceneController
          pathMetrics={pathMetrics}
          floorYList={currentFloorYRef.current}
          simRunning={simRunning}
          setSimRunning={setSimRunning}
          playbackSpeed={playbackSpeed}
          followMode={followMode}
          userInteracting={userInteracting}
          controlsRef={controlsRef}
          activeFloorId={activeFloorId}
          setActiveFloorId={setActiveFloorId}
          simIndex={simIndex}
          setSimIndex={setSimIndex}
          routeStepsLength={route?.steps.length ?? 0}
          idleCoords={idleCoords}
          isNavigating={Boolean(route)}
          isStale={isLocationStale}
          navProgressDistance={navProgressDistance}
          setNavProgressDistance={setNavProgressDistance}
          hasArrived={hasArrived}
          setHasArrived={setHasArrived}
          cameraNavMode={cameraNavMode}
          isLiveMode={isLiveMode}
          locationStatus={locationStatus}
          setIsTransitioningVertical={setIsTransitioningVertical}
          setWalkerY={setWalkerY}
          updateNavigationProgress={updateNavigationProgress}
        />

        {/* Camera Transition Controller */}
        <SceneCameraController
          targetPos={targetPos}
          targetLookAt={targetLookAt}
          isAnimating={isAnimatingCamera}
          onTransitionEnd={() => {
            setIsAnimatingCamera(false);
            setFollowMode(false);
          }}
          controlsRef={controlsRef}
        />

        {/* Responsive Model Framing for Viewport */}
        <ResponsiveModelFraming
          hasUserInteracted={userInteracting}
          routeActive={Boolean(route)}
          controlsRef={controlsRef}
          onResetTrigger={(fn) => {
            resetFramingRef.current = fn;
          }}
        />

        {/* User Interaction Detector (Restores OrbitControls immediately upon drag/orbit) */}
        <ControlsInteractivity
          onUserInteract={() => {
            setUserInteracting(true);
            setIsAnimatingCamera(false);
            setFollowMode(false);
          }}
        />

        {/* Orbit Controls with User Interaction Detection */}
        <OrbitControls
          ref={controlsRef as any}
          makeDefault
          enableDamping
          dampingFactor={0.08}
          minDistance={5}
          maxDistance={120}
          minPolarAngle={Math.PI * 0.05}
          maxPolarAngle={Math.PI * 0.47}
          enablePan
          autoRotate={false}
        />
      </Canvas>

      {/* COORDINATED TOP CONTROL BAR (Prevents overlap on constrained viewports) */}
      <div className="absolute top-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        {/* LEFT GROUP: Navigation Views, Building Modes, My Location */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-sm backdrop-blur pointer-events-auto">
          {/* Navigation View Modes Toggle */}
          <div className="flex items-center gap-1 bg-slate-100/90 p-0.5 rounded-lg border border-slate-200/70">
            <Button
              size="sm"
              variant={cameraNavMode === "eye" ? "default" : "ghost"}
              className={cn(
                "h-7 text-xs font-semibold px-2.5 gap-1.5 transition-all",
                cameraNavMode === "eye"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-blue-600 hover:bg-white/60"
              )}
              onClick={() => {
                setCameraNavMode("eye");
                setFollowMode(true);
                setUserInteracting(false);
              }}
              title="First-Person Eye-Level Walking View"
            >
              <Eye className="size-3.5" />
              Eye View
            </Button>

            <Button
              size="sm"
              variant={cameraNavMode === "avatar" ? "default" : "ghost"}
              className={cn(
                "h-7 text-xs font-semibold px-2.5 gap-1.5 transition-all",
                cameraNavMode === "avatar"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-blue-600 hover:bg-white/60"
              )}
              onClick={() => {
                setCameraNavMode("avatar");
                setFollowMode(true);
                setUserInteracting(false);
              }}
              title="Third-Person Animated Avatar Follow View"
            >
              <Footprints className="size-3.5" />
              Avatar View
            </Button>

            <Button
              size="sm"
              variant={cameraNavMode === "overview" ? "default" : "ghost"}
              className={cn(
                "h-7 text-xs font-semibold px-2.5 gap-1.5 transition-all",
                cameraNavMode === "overview"
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-700 hover:text-blue-600 hover:bg-white/60"
              )}
              onClick={() => {
                setCameraNavMode("overview");
                setFollowMode(false);
                setUserInteracting(false);
                handleResetCamera();
              }}
              title="Overview 3D Building Perspective"
            >
              <Building2 className="size-3.5" />
              Overview
            </Button>
          </div>

          {/* Building Structure Modes (when in Overview or no active route) */}
          {(cameraNavMode === "overview" || !route) && (
            <div className="flex items-center gap-1 pl-1 border-l border-slate-200">
              <Button
                size="sm"
                variant={viewMode === "assembled" ? "default" : "ghost"}
                className="h-7 text-xs font-semibold px-2"
                onClick={() => setViewMode("assembled")}
                title="Assembled Building View"
              >
                Assembled
              </Button>
              <Button
                size="sm"
                variant={viewMode === "exploded" ? "default" : "ghost"}
                className="h-7 text-xs font-semibold px-2"
                onClick={() => setViewMode("exploded")}
                title="Exploded Floor View"
              >
                Exploded
              </Button>
              <Button
                size="sm"
                variant={viewMode === "solo" ? "default" : "ghost"}
                className="h-7 text-xs font-semibold px-2"
                onClick={() => setViewMode("solo")}
                title="Single Floor Focus View"
              >
                Solo Floor
              </Button>
            </div>
          )}

          <div className="h-4 w-px bg-slate-200 mx-0.5" />

          {/* MY LOCATION BUTTON */}
          <Button
            size="sm"
            variant="outline"
            className={cn(
              "h-7 text-xs font-semibold px-2.5 gap-1.5 transition-colors",
              isAnimatingCamera
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white/95 text-slate-700 hover:text-blue-600 hover:border-blue-300"
            )}
            onClick={handleFocusMyLocation}
            title="Center view on user position"
          >
            <LocateFixed className="size-3.5" />
            My Location
          </Button>

          {viewMode === "exploded" && (cameraNavMode === "overview" || !route) && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <span className="text-[11px] font-medium text-slate-500">Spacing</span>
              <Slider
                value={[explodedSpacing]}
                min={1.2}
                max={2.6}
                step={0.1}
                className="w-20"
                onValueChange={([val]) => val && setExplodedSpacing(val)}
              />
            </div>
          )}
        </div>

        {/* RIGHT GROUP: Roof, Glass, Zoom, Reset */}
        <div className="flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 p-1.5 shadow-sm backdrop-blur pointer-events-auto ml-auto">
          {/* Roof Toggle */}
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs px-2 gap-1 text-slate-700"
            onClick={() =>
              setRoofMode((prev) => (prev === "visible" ? "faded" : prev === "faded" ? "hidden" : "visible"))
            }
            title="Toggle Roof Visibility"
          >
            Roof: <span className="font-bold capitalize">{roofMode}</span>
          </Button>

          {/* Façade Glass Toggle */}
          <Button
            size="sm"
            variant="outline"
            className="h-7 text-xs px-2 gap-1 text-slate-700"
            onClick={() =>
              setGlassMode((prev) => (prev === "tinted" ? "transparent" : prev === "transparent" ? "hidden" : "tinted"))
            }
            title="Toggle Façade Glass"
          >
            Glass: <span className="font-bold capitalize">{glassMode}</span>
          </Button>

          {/* Zoom In / Out / Reset */}
          <Button
            size="icon"
            variant="ghost"
            className="size-7 text-slate-700 hover:bg-slate-100"
            onClick={() => {
              if (!controlsRef.current) return;
              setUserInteracting(true);
              const c = controlsRef.current;
              const offset = new THREE.Vector3().subVectors(c.object.position, c.target);
              c.object.position.copy(c.target).add(offset.multiplyScalar(0.8));
              c.update();
            }}
            title="Zoom In"
          >
            <Plus className="size-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-7 text-slate-700 hover:bg-slate-100"
            onClick={() => {
              if (!controlsRef.current) return;
              setUserInteracting(true);
              const c = controlsRef.current;
              const offset = new THREE.Vector3().subVectors(c.object.position, c.target);
              c.object.position.copy(c.target).add(offset.multiplyScalar(1.25));
              c.update();
            }}
            title="Zoom Out"
          >
            <Minus className="size-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="size-7 text-slate-700 hover:bg-slate-100"
            onClick={handleResetCamera}
            title="Reset Camera View"
          >
            <RotateCcw className="size-3.5" />
          </Button>
        </div>
      </div>

      {/* DEVELOPER DIAGNOSTIC HUD (Ctrl+Shift+D) */}
      {showDiagnostics && (
        <div className="absolute bottom-4 left-4 z-30 w-80 rounded-xl border border-slate-700/80 bg-slate-950/90 p-3.5 font-mono text-xs text-slate-100 shadow-2xl backdrop-blur-md pointer-events-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2.5">
            <div className="flex items-center gap-1.5 font-semibold text-blue-400">
              <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
              Diagnostic HUD
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400">Ctrl+Shift+D</span>
              <button
                type="button"
                onClick={() => setShowDiagnostics(false)}
                className="text-slate-400 hover:text-white p-0.5 hover:bg-slate-800 rounded transition-colors"
                title="Close Diagnostic HUD"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>
          <div className="space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Session ID:</span>
              <span className="text-slate-200 truncate max-w-[170px]" title={navigationSessionId}>
                {navigationSessionId || "None"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Nav Status:</span>
              <span
                className={cn(
                  "font-semibold",
                  navigationStatus === "ARRIVED"
                    ? "text-emerald-400"
                    : navigationStatus === "NAVIGATING"
                    ? "text-blue-400"
                    : "text-slate-400"
                )}
              >
                {navigationStatus}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Active Floor:</span>
              <span className="text-slate-200 font-semibold">{activeFloorId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Segment Index:</span>
              <span className="text-slate-200">{simIndex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Step Index:</span>
              <span className="text-slate-200">{activeStepIndex}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Step ID:</span>
              <span className="text-slate-200 truncate max-w-[170px]" title={activeStep?.id || "None"}>
                {activeStep?.id || "None"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Avatar 3D:</span>
              <span className="text-slate-200">
                [{avatar3DCoords[0].toFixed(1)}, {avatar3DCoords[1].toFixed(1)}, {avatar3DCoords[2].toFixed(1)}]
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Travelled:</span>
              <span className="text-slate-200">{distanceTravelled} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Remaining:</span>
              <span className="text-slate-200">{distanceRemaining} m</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Speech State:</span>
              <span
                className={cn(
                  "font-semibold",
                  speechState === "SPEAKING" ? "text-amber-400 animate-pulse" : "text-slate-300"
                )}
              >
                {speechState}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Language:</span>
              <span className="text-slate-200 uppercase font-semibold">{accessibility.language}</span>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING RECENTER ACTION WHEN USER INTERACTED */}
      {userInteracting && (cameraNavMode === "eye" || cameraNavMode === "avatar") && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-20">
          <Button
            size="sm"
            variant="default"
            className="h-8 gap-1.5 rounded-full bg-blue-600 px-4 text-xs font-semibold text-white shadow-md hover:bg-blue-700 animate-in fade-in"
            onClick={handleResumeFollow}
          >
            <Crosshair className="size-3.5" />
            Recenter {cameraNavMode === "eye" ? "Eye View" : "Avatar View"}
          </Button>
        </div>
      )}
    </div>
  );
}
