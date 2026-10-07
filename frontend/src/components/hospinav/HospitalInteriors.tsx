import React, { useMemo } from "react";
import * as THREE from "three";
import { modelX, modelZ, type ColliderBox } from "@/lib/hospital/collision";
import type { SpaceDef } from "@/lib/hospital/types";

// ==========================================
// 1. REUSABLE LOW-POLY 3D FURNITURE MODELS
// ==========================================

export function HospitalBed({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Bed Base / Frame */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <boxGeometry args={[1.0, 0.14, 2.0]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.4} metalness={0.2} />
      </mesh>
      {/* Mattress */}
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[0.92, 0.18, 1.9]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.6} />
      </mesh>
      {/* Folded Hospital Blanket (Clean Soft Blue) */}
      <mesh position={[0, 0.48, 0.25]}>
        <boxGeometry args={[0.94, 0.05, 1.3]} />
        <meshStandardMaterial color="#93C5FD" roughness={0.7} />
      </mesh>
      {/* Patient Pillow */}
      <mesh position={[0, 0.51, -0.68]}>
        <boxGeometry args={[0.68, 0.1, 0.38]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.8} />
      </mesh>
      {/* Headboard */}
      <mesh position={[0, 0.55, -0.98]}>
        <boxGeometry args={[1.02, 0.55, 0.06]} />
        <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.3} />
      </mesh>
      {/* Footboard */}
      <mesh position={[0, 0.42, 0.98]}>
        <boxGeometry args={[1.02, 0.35, 0.06]} />
        <meshStandardMaterial color="#64748B" roughness={0.3} metalness={0.3} />
      </mesh>
      {/* Side Guard Rails */}
      {[-0.48, 0.48].map((sideX) => (
        <mesh key={`rail-${sideX}`} position={[sideX, 0.52, -0.1]}>
          <boxGeometry args={[0.04, 0.16, 0.95]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.2} />
        </mesh>
      ))}
      {/* Caster Wheels */}
      {[-0.42, 0.42].flatMap((wx) =>
        [-0.85, 0.85].map((wz) => (
          <mesh key={`bed-wheel-${wx}-${wz}`} position={[wx, 0.07, wz]}>
            <cylinderGeometry args={[0.06, 0.06, 0.14, 8]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
        )),
      )}
    </group>
  );
}

export function ICUBed({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Base Hospital Bed */}
      <HospitalBed position={[0, 0, 0]} />
      {/* Overhead Medical Service Boom / Rail */}
      <mesh position={[0, 1.6, -0.9]}>
        <boxGeometry args={[1.2, 0.12, 0.18]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
      </mesh>
      {/* Articulated Monitor Pole */}
      <mesh position={[0.55, 0.85, -0.7]}>
        <cylinderGeometry args={[0.025, 0.025, 1.2, 8]} />
        <meshStandardMaterial color="#64748B" metalness={0.6} />
      </mesh>
      {/* High-Tech Patient Vital Monitor */}
      <group position={[0.55, 1.2, -0.55]} rotation={[0, -0.4, 0]}>
        <mesh>
          <boxGeometry args={[0.32, 0.24, 0.08]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <boxGeometry args={[0.28, 0.2, 0.01]} />
          <meshBasicMaterial color="#0284C7" />
        </mesh>
      </group>
      {/* Infusion Pump Rack */}
      <mesh position={[-0.55, 1.05, -0.65]}>
        <boxGeometry args={[0.22, 0.42, 0.12]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.3} />
      </mesh>
    </group>
  );
}

export function ExaminationTable({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Solid Stainless Pedestal Base */}
      <mesh position={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.75, 0.38, 1.6]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.4} roughness={0.4} />
      </mesh>
      {/* High-Density Examination Cushion */}
      <mesh position={[0, 0.42, 0.1]}>
        <boxGeometry args={[0.72, 0.12, 1.2]} />
        <meshStandardMaterial color="#0284C7" roughness={0.5} />
      </mesh>
      {/* Inclined Headrest */}
      <group position={[0, 0.45, -0.6]} rotation={[0.28, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.72, 0.12, 0.45]} />
          <meshStandardMaterial color="#0284C7" roughness={0.5} />
        </mesh>
      </group>
      {/* Roll of Sanitary Examination Paper */}
      <mesh position={[0, 0.52, -0.85]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.07, 0.65, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function OperatingTable({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Central Heavy Hydraulic Column */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.22, 0.26, 0.62, 16]} />
        <meshStandardMaterial color="#64748B" metalness={0.7} roughness={0.2} />
      </mesh>
      {/* Segmented Surgical Top with Soft Green Drape */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[0.75, 0.08, 1.95]} />
        <meshStandardMaterial color="#10B981" roughness={0.6} />
      </mesh>
      {/* Head section */}
      <mesh position={[0, 0.66, -0.88]}>
        <boxGeometry args={[0.48, 0.07, 0.32]} />
        <meshStandardMaterial color="#10B981" roughness={0.6} />
      </mesh>
      {/* Twin Overhead Surgical Theatre Lights with Articulating Arms */}
      {[-0.45, 0.45].map((lightX, i) => (
        <group key={`surgical-lamp-${i}`} position={[lightX, 1.85, (i - 0.5) * 0.4]}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.4, 8]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.7} />
          </mesh>
          <mesh position={[0, 0, 0]} rotation={[0.25 * (i ? 1 : -1), 0, 0]}>
            <cylinderGeometry args={[0.34, 0.28, 0.12, 24]} />
            <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <circleGeometry args={[0.26, 24]} />
            <meshBasicMaterial color="#FFFFFF" />
          </mesh>
        </group>
      ))}
      {/* Anesthesia / Instrument Cart adjacent to OT Bed */}
      <group position={[-0.75, 0, -0.3]}>
        <mesh position={[0, 0.42, 0]}>
          <boxGeometry args={[0.42, 0.82, 0.48]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <boxGeometry args={[0.34, 0.18, 0.12]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
      </group>
    </group>
  );
}

export function MRIScanner({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* MRI Gantry Cylinder Shell */}
      <group position={[0, 0.95, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <mesh>
          <cylinderGeometry args={[1.05, 1.05, 1.3, 28]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.25} />
        </mesh>
        {/* Accent Blue Ring on Gantry */}
        <mesh position={[0, 0.62, 0]}>
          <cylinderGeometry args={[1.07, 1.07, 0.08, 28]} />
          <meshStandardMaterial color="#2563EB" roughness={0.3} />
        </mesh>
        {/* Patient Bore Tunnel */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 1.32, 24]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
        </mesh>
      </group>
      {/* Motorized Scanning Table Couch */}
      <mesh position={[0, 0.38, 0.65]}>
        <boxGeometry args={[0.62, 0.15, 1.7]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.48, 0.65]}>
        <boxGeometry args={[0.56, 0.08, 1.6]} />
        <meshStandardMaterial color="#93C5FD" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.18, 0.9]}>
        <cylinderGeometry args={[0.18, 0.22, 0.36, 12]} />
        <meshStandardMaterial color="#64748B" metalness={0.5} />
      </mesh>
    </group>
  );
}

export function DoctorDesk({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Modern Desktop Surface */}
      <mesh position={[0, 0.52, 0]} castShadow>
        <boxGeometry args={[1.3, 0.06, 0.75]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.3} />
      </mesh>
      {/* Desk Legs / Side Panels */}
      {[-0.58, 0.58].map((lx) => (
        <mesh key={`desk-leg-${lx}`} position={[lx, 0.25, 0]}>
          <boxGeometry args={[0.06, 0.5, 0.68]} />
          <meshStandardMaterial color="#64748B" metalness={0.3} roughness={0.5} />
        </mesh>
      ))}
      {/* Rear Modesty Panel */}
      <mesh position={[0, 0.28, -0.32]}>
        <boxGeometry args={[1.1, 0.42, 0.04]} />
        <meshStandardMaterial color="#94A3B8" roughness={0.5} />
      </mesh>
      {/* Computer LCD Monitor */}
      <group position={[0.2, 0.72, -0.12]}>
        <mesh>
          <boxGeometry args={[0.42, 0.26, 0.03]} />
          <meshStandardMaterial color="#1E293B" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <boxGeometry args={[0.39, 0.23, 0.005]} />
          <meshBasicMaterial color="#38BDF8" />
        </mesh>
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 0.12, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.21, 0]}>
          <boxGeometry args={[0.16, 0.02, 0.14]} />
          <meshStandardMaterial color="#475569" metalness={0.6} />
        </mesh>
      </group>
      {/* Doctor Swivel Office Chair */}
      <group position={[0, 0, -0.6]} rotation={[0, Math.PI, 0]}>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.42, 0.08, 0.42]} />
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.65, -0.18]}>
          <boxGeometry args={[0.4, 0.52, 0.06]} />
          <meshStandardMaterial color="#1E293B" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} />
        </mesh>
      </group>
      {/* Patient Visitor Chair */}
      <group position={[0, 0, 0.6]}>
        <mesh position={[0, 0.35, 0]}>
          <boxGeometry args={[0.42, 0.08, 0.42]} />
          <meshStandardMaterial color="#2563EB" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.65, 0.18]}>
          <boxGeometry args={[0.4, 0.5, 0.06]} />
          <meshStandardMaterial color="#2563EB" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

export function PharmacyCounter({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Main Service Counter */}
      <mesh position={[0, 0.55, 0]}>
        <boxGeometry args={[1.8, 0.08, 0.65]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0.26, 0]}>
        <boxGeometry args={[1.76, 0.52, 0.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>
      {/* Acrylic Glass Safety Screen */}
      <mesh position={[0, 0.88, 0.22]}>
        <boxGeometry args={[1.7, 0.55, 0.02]} />
        <meshPhysicalMaterial color="#93C5FD" transparent opacity={0.3} roughness={0.1} />
      </mesh>
      {/* Medicine Shelving Unit in Background */}
      <group position={[0, 0.8, -0.8]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[1.8, 1.4, 0.35]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
        </mesh>
        {/* Horizontal Shelf Trays with Medicine Boxes */}
        {[-0.45, -0.15, 0.15, 0.45].map((sy, i) => (
          <group key={`shelf-${i}`} position={[0, sy, 0.12]}>
            <mesh>
              <boxGeometry args={[1.7, 0.04, 0.28]} />
              <meshStandardMaterial color="#E2E8F0" />
            </mesh>
            {[-0.6, -0.2, 0.2, 0.6].map((bx, j) => (
              <mesh key={`med-box-${i}-${j}`} position={[bx, 0.07, 0]}>
                <boxGeometry args={[0.22, 0.1, 0.12]} />
                <meshStandardMaterial color={j % 2 === 0 ? "#10B981" : "#3B82F6"} roughness={0.6} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    </group>
  );
}

export function LaboratoryBench({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Heavy Chemical-Resistant Lab Countertop */}
      <mesh position={[0, 0.58, 0]} castShadow>
        <boxGeometry args={[1.8, 0.08, 0.75]} />
        <meshStandardMaterial color="#334155" roughness={0.3} />
      </mesh>
      {/* Stainless Storage Cabinet Body */}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[1.74, 0.54, 0.68]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>
      {/* Microscope Prop */}
      <group position={[-0.45, 0.72, 0]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.16, 0.04, 0.16]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.12, -0.05]}>
          <cylinderGeometry args={[0.02, 0.02, 0.22, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.18, 0.02]} rotation={[0.4, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.14, 8]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
      </group>
      {/* Centrifuge Prop */}
      <mesh position={[0.45, 0.72, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.18, 16]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
      </mesh>
    </group>
  );
}

export function ReceptionDesk({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Curved / Rectangular Hospital Reception Front */}
      <mesh position={[0, 0.65, 0]}>
        <boxGeometry args={[2.4, 0.1, 0.75]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.2} />
      </mesh>
      {/* Front Face with Hospital Blue Accent Line */}
      <mesh position={[0, 0.32, 0.32]}>
        <boxGeometry args={[2.36, 0.62, 0.08]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.32, 0.37]}>
        <boxGeometry args={[2.2, 0.12, 0.02]} />
        <meshStandardMaterial color="#2563EB" roughness={0.3} />
      </mesh>
      {/* Dual Receptionist Monitors */}
      {[-0.55, 0.55].map((mx) => (
        <group key={`rec-mon-${mx}`} position={[mx, 0.85, -0.05]}>
          <mesh>
            <boxGeometry args={[0.42, 0.26, 0.04]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0, 0.022]}>
            <boxGeometry args={[0.39, 0.23, 0.005]} />
            <meshBasicMaterial color="#38BDF8" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function WaitingBench({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Steel Connector Beam */}
      <mesh position={[0, 0.24, 0]}>
        <boxGeometry args={[1.9, 0.06, 0.1]} />
        <meshStandardMaterial color="#475569" metalness={0.7} />
      </mesh>
      {/* Ground Legs */}
      {[-0.8, 0.8].map((lx) => (
        <mesh key={`bench-leg-${lx}`} position={[lx, 0.12, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.24, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.7} />
        </mesh>
      ))}
      {/* Row of 3 Padded Waiting Chairs */}
      {[-0.6, 0, 0.6].map((cx) => (
        <group key={`seat-${cx}`} position={[cx, 0.38, 0]}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.46, 0.07, 0.44]} />
            <meshStandardMaterial color="#2563EB" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.28, -0.18]}>
            <boxGeometry args={[0.44, 0.46, 0.06]} />
            <meshStandardMaterial color="#2563EB" roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function MedicalCabinet({
  position,
  rotation = 0,
}: {
  position: [number, number, number];
  rotation?: number;
}) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      {/* Tall Steel Enclosure */}
      <mesh position={[0, 0.85, 0]}>
        <boxGeometry args={[0.85, 1.65, 0.45]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
      </mesh>
      {/* Upper Glass Door Panes */}
      <mesh position={[0, 1.25, 0.23]}>
        <boxGeometry args={[0.76, 0.72, 0.02]} />
        <meshPhysicalMaterial color="#93C5FD" transparent opacity={0.35} roughness={0.1} />
      </mesh>
      {/* Chrome Handles */}
      {[-0.08, 0.08].map((hx) => (
        <mesh key={`handle-${hx}`} position={[hx, 0.85, 0.24]}>
          <boxGeometry args={[0.02, 0.16, 0.02]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.8} />
        </mesh>
      ))}
    </group>
  );
}

export function IVStand({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Wheeled Base */}
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.22, 0.22, 0.04, 6]} />
        <meshStandardMaterial color="#64748B" metalness={0.8} />
      </mesh>
      {/* Chrome Telescopic Pole */}
      <mesh position={[0, 0.9, 0]}>
        <cylinderGeometry args={[0.015, 0.015, 1.75, 8]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Top Hook Crossbar */}
      <mesh position={[0, 1.76, 0]}>
        <boxGeometry args={[0.34, 0.02, 0.02]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.9} />
      </mesh>
      {/* Saline IV Drip Bags */}
      {[-0.12, 0.12].map((bx) => (
        <mesh key={`drip-${bx}`} position={[bx, 1.62, 0]}>
          <boxGeometry args={[0.08, 0.18, 0.04]} />
          <meshPhysicalMaterial color="#BAE6FD" transparent opacity={0.65} roughness={0.2} />
        </mesh>
      ))}
    </group>
  );
}

export function IndoorPlanter({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Modern White Planter Cube */}
      <mesh position={[0, 0.28, 0]}>
        <boxGeometry args={[0.48, 0.55, 0.48]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
      </mesh>
      {/* Soil */}
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.44, 0.04, 0.44]} />
        <meshStandardMaterial color="#334155" roughness={0.9} />
      </mesh>
      {/* Lush Green Foliage */}
      <group position={[0, 0.72, 0]}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.28, 8, 8]} />
          <meshStandardMaterial color="#10B981" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <sphereGeometry args={[0.2, 8, 8]} />
          <meshStandardMaterial color="#34D399" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

export function MedicalWasteBin({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.22, 0]}>
        <cylinderGeometry args={[0.15, 0.15, 0.42, 12]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.44, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.04, 12]} />
        <meshStandardMaterial color="#DC2626" roughness={0.5} />
      </mesh>
    </group>
  );
}

// ==========================================
// 2. CORRIDOR & WAYFINDING SIGNAGE
// ==========================================

export function DoorwaySign({ space }: { space: SpaceDef }) {
  const left = modelX(space.x);
  const right = modelX(space.x + space.w);
  const north = modelZ(space.y);
  const south = modelZ(space.y + space.h);
  const centerX = (left + right) / 2;
  const doorZ = space.door === "top" ? north : south;

  const isEmergency = space.type === "emergency" || space.type === "aed" || space.type === "firstaid";
  const signColor = isEmergency ? "#DC2626" : "#2563EB";

  return (
    <group position={[centerX, 1.85, doorZ]}>
      {/* Header Sign Plate */}
      <mesh>
        <boxGeometry args={[1.2, 0.22, 0.08]} />
        <meshStandardMaterial color={signColor} roughness={0.3} />
      </mesh>
      {/* White Border Frame */}
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[1.14, 0.18, 0.01]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      {/* Dark Inner Text Plate */}
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[1.08, 0.14, 0.01]} />
        <meshBasicMaterial color={signColor} />
      </mesh>
    </group>
  );
}

export function CorridorWayfindingSign({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Ceiling Hanger Wires */}
      {[-0.6, 0.6].map((hx) => (
        <mesh key={`wire-${hx}`} position={[hx, 0.35, 0]}>
          <cylinderGeometry args={[0.01, 0.01, 0.7, 6]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} />
        </mesh>
      ))}
      {/* Double-Sided Directional Board */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[1.5, 0.38, 0.06]} />
        <meshStandardMaterial color="#1E293B" roughness={0.3} />
      </mesh>
      {/* White/Blue Wayfinding Panels */}
      <mesh position={[0, 0, 0.035]}>
        <boxGeometry args={[1.42, 0.32, 0.01]} />
        <meshBasicMaterial color="#2563EB" />
      </mesh>
      <mesh position={[0, 0, -0.035]}>
        <boxGeometry args={[1.42, 0.32, 0.01]} />
        <meshBasicMaterial color="#2563EB" />
      </mesh>
    </group>
  );
}

export function CorridorCeilingLights({ count = 8 }: { count?: number }) {
  // Spaced evenly along both North and South corridor spines
  const lights = useMemo(() => {
    const list: [number, number, number][] = [];
    const minX = modelX(100);
    const maxX = modelX(900);
    const zNorth = modelZ(222);
    const zSouth = modelZ(378);
    for (let i = 0; i < count; i++) {
      const x = minX + (i / (count - 1)) * (maxX - minX);
      list.push([x, 2.38, zNorth]);
      list.push([x, 2.38, zSouth]);
    }
    return list;
  }, [count]);

  return (
    <group name="corridor-ceiling-lights">
      {lights.map(([x, y, z], i) => (
        <group key={`light-${i}`} position={[x, y, z]}>
          {/* Flush LED Troffer Fixture */}
          <mesh>
            <boxGeometry args={[1.2, 0.04, 0.45]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.2} />
          </mesh>
          {/* Emissive Diffuser Panel */}
          <mesh position={[0, -0.022, 0]}>
            <boxGeometry args={[1.1, 0.01, 0.38]} />
            <meshStandardMaterial color="#F8FAFC" emissive="#FFFFFF" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function ExitSign({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Green Glowing Exit Box */}
      <mesh>
        <boxGeometry args={[0.48, 0.22, 0.08]} />
        <meshStandardMaterial color="#059669" emissive="#10B981" emissiveIntensity={0.9} />
      </mesh>
      {/* White Running Person / Exit Symbol Plate */}
      <mesh position={[0, 0, 0.045]}>
        <boxGeometry args={[0.42, 0.16, 0.01]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
      <mesh position={[0, 0, 0.052]}>
        <boxGeometry args={[0.34, 0.1, 0.01]} />
        <meshBasicMaterial color="#059669" />
      </mesh>
    </group>
  );
}

// ==========================================
// 3. SMART ROOM INTERIOR BUILDER
// ==========================================

export function RoomInterior({ space }: { space: SpaceDef }) {
  const left = modelX(space.x);
  const right = modelX(space.x + space.w);
  const north = modelZ(space.y);
  const south = modelZ(space.y + space.h);
  const centerX = (left + right) / 2;
  const width = right - left;
  const depth = north - south;

  const doorZ = space.door === "top" ? north : south;
  const farZ = space.door === "top" ? south : north;

  // Offset placements along perimeter walls to maintain a wide clear central corridor (>1.2m)
  // Left wall zone: left + 0.75
  // Right wall zone: right - 0.75
  // Back wall zone: farZ (with sign-aware offset)
  const leftZoneX = left + Math.min(0.85, width * 0.25);
  const rightZoneX = right - Math.min(0.85, width * 0.25);
  const backOffset = space.door === "top" ? -0.85 : 0.85;
  const backZoneZ = farZ + backOffset;

  const roomType = space.type;
  const spaceId = space.id;

  // Decide interior arrangement based on clinical space type & ID
  return (
    <group name={`interior-${space.id}`}>
      {/* Overhead Door Header Sign */}
      <DoorwaySign space={space} />

      {/* 1. Emergency Department */}
      {roomType === "emergency" && (
        <group>
          <ExaminationTable position={[leftZoneX, 0, backZoneZ]} rotation={0} />
          <ExaminationTable position={[rightZoneX, 0, backZoneZ]} rotation={0} />
          <IVStand position={[leftZoneX - 0.5, 0, backZoneZ - 0.4]} />
          <IVStand position={[rightZoneX + 0.5, 0, backZoneZ - 0.4]} />
          <MedicalCabinet position={[leftZoneX - 0.1, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
          <MedicalWasteBin position={[rightZoneX, 0, doorZ - backOffset * 0.8]} />
        </group>
      )}

      {/* 2. Intensive Care Unit (ICU / NICU) */}
      {(roomType === "icu" || spaceId === "nicu") && (
        <group>
          <ICUBed position={[leftZoneX, 0, backZoneZ]} rotation={0} />
          <ICUBed position={[rightZoneX, 0, backZoneZ]} rotation={0} />
          <IVStand position={[leftZoneX - 0.55, 0, backZoneZ + 0.2]} />
          <IVStand position={[rightZoneX + 0.55, 0, backZoneZ + 0.2]} />
          <MedicalCabinet position={[leftZoneX, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
        </group>
      )}

      {/* 3. Surgical Theatres (OT) */}
      {(roomType === "ot" || spaceId.includes("surgery") || spaceId.includes("recovery")) && (
        <group>
          <OperatingTable position={[centerX, 0, backZoneZ]} rotation={0} />
          <MedicalCabinet position={[leftZoneX, 0, backZoneZ]} rotation={Math.PI / 2} />
          <MedicalCabinet position={[rightZoneX, 0, backZoneZ]} rotation={-Math.PI / 2} />
          <MedicalWasteBin position={[leftZoneX, 0, doorZ - backOffset * 0.8]} />
        </group>
      )}

      {/* 4. Radiology, Imaging, MRI, CT */}
      {(roomType === "radiology" || spaceId.includes("imaging") || spaceId.includes("cathlab")) && (
        <group>
          <MRIScanner position={[leftZoneX + 0.4, 0, backZoneZ]} rotation={0} />
          <DoctorDesk position={[rightZoneX, 0, backZoneZ + 0.4]} rotation={0} />
          <MedicalCabinet position={[rightZoneX, 0, (doorZ + farZ) / 2]} rotation={-Math.PI / 2} />
        </group>
      )}

      {/* 5. Pharmacy */}
      {roomType === "pharmacy" && (
        <group>
          <PharmacyCounter position={[centerX, 0, backZoneZ]} rotation={0} />
          <MedicalCabinet position={[leftZoneX, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
          <MedicalCabinet position={[rightZoneX, 0, (doorZ + farZ) / 2]} rotation={-Math.PI / 2} />
        </group>
      )}

      {/* 6. Laboratories, Pathology, Blood Bank, ECG */}
      {(roomType === "lab" || spaceId.includes("bloodbank") || spaceId.includes("echo")) && (
        <group>
          <LaboratoryBench position={[leftZoneX, 0, backZoneZ]} rotation={0} />
          <LaboratoryBench position={[rightZoneX, 0, backZoneZ]} rotation={0} />
          <MedicalCabinet position={[leftZoneX, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
          <MedicalWasteBin position={[rightZoneX, 0, doorZ - backOffset * 0.8]} />
        </group>
      )}

      {/* 7. Consultation Departments (Dermatology, Orthopedics, Cardiology, Neurology, Pediatrics, etc.) */}
      {(roomType === "department" || spaceId.includes("dermatology") || spaceId.includes("orthopedics")) && (
        <group>
          <DoctorDesk position={[leftZoneX, 0, backZoneZ]} rotation={0} />
          <ExaminationTable position={[rightZoneX, 0, backZoneZ]} rotation={0} />
          <MedicalCabinet position={[leftZoneX, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
          <IndoorPlanter position={[rightZoneX, 0, doorZ - backOffset * 0.6]} />
        </group>
      )}

      {/* 8. Patient Wards & Day Care Rooms */}
      {(roomType === "room" || spaceId.includes("ward") || spaceId.includes("daycare")) && (
        <group>
          <HospitalBed position={[leftZoneX, 0, backZoneZ]} rotation={0} />
          {width > 3.0 && <HospitalBed position={[rightZoneX, 0, backZoneZ]} rotation={0} />}
          <IVStand position={[leftZoneX - 0.45, 0, backZoneZ - 0.3]} />
          <MedicalCabinet position={[rightZoneX, 0, (doorZ + farZ) / 2]} rotation={-Math.PI / 2} />
        </group>
      )}

      {/* 9. Reception, Help Desk, Billing */}
      {(roomType === "reception" || roomType === "billing") && (
        <group>
          <ReceptionDesk position={[centerX, 0, backZoneZ]} rotation={0} />
          <WaitingBench position={[leftZoneX, 0, (doorZ + farZ) / 2]} rotation={Math.PI / 2} />
          <IndoorPlanter position={[rightZoneX, 0, (doorZ + farZ) / 2]} />
        </group>
      )}

      {/* 10. Waiting Areas & Lounges */}
      {(roomType === "waiting" || spaceId.includes("lounge")) && (
        <group>
          <WaitingBench position={[centerX, 0, backZoneZ]} rotation={0} />
          <IndoorPlanter position={[leftZoneX, 0, backZoneZ]} />
          <IndoorPlanter position={[rightZoneX, 0, backZoneZ]} />
        </group>
      )}

      {/* 11. Emergency Exits */}
      {roomType === "exit" && (
        <ExitSign position={[centerX, 1.85, doorZ]} />
      )}
    </group>
  );
}

export { getSpaceFurnitureColliders } from "@/lib/hospital/collision";
