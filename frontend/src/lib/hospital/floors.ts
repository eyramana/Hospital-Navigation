import type { FloorDef, SpaceDef } from "./types";

export const CANVAS = { w: 1000, h: 600 };
export const PX_TO_M = 0.12;

/** Corridor spine geometry shared by every floor: Spacious 3.6m dual corridors with central service core */
export const CORRIDOR = {
  y: 378,
  x1: 60,
  x2: 950,
  band: { y: 340, h: 75 },
  north: { y: 222, band: { y: 185, h: 75 } },
  south: { y: 378, band: { y: 340, h: 75 } },
};
export const CORRIDOR_NORTH = CORRIDOR.north;
export const CORRIDOR_SOUTH = CORRIDOR.south;
export const CORRIDOR_XS = [90, 190, 290, 390, 490, 590, 690, 790, 890];

type Partial_ = Omit<SpaceDef, "door" | "y" | "h">;

// Generous spacing: 3.6m wide North and South corridors (75px) eliminate cramped wall pinching
const top = (s: Partial_): SpaceDef => ({ ...s, y: 50, h: 135, door: "bottom" });
const bottom = (s: Partial_): SpaceDef => ({ ...s, y: 415, h: 150, door: "top" });
const band = (s: Partial_): SpaceDef => ({ ...s, y: 260, h: 80, door: "bottom" });

const rooms = (prefix: string, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ no: `${prefix}${from + i}` }));

/** Vertical connectors repeated on every floor (same x, so they line up) */
const connectors = (levels: { ramp?: boolean } = {}): SpaceDef[] => {
  const list: SpaceDef[] = [
    band({ id: "stairs-1", name: "Stairs 1", type: "stairs", block: "A", x: 110, w: 70 }),
    band({
      id: "lift-a",
      name: "Lift A",
      type: "lift",
      block: "A",
      x: 250,
      w: 80,
      accessible: true,
      description: "Accessible passenger lift",
    }),
    band({ id: "aed-1", name: "AED Point", type: "aed", block: "A", x: 450, w: 60 }),
    band({
      id: "lift-b",
      name: "Lift B",
      type: "lift",
      block: "B",
      x: 580,
      w: 80,
      accessible: true,
      description: "Accessible service + passenger lift",
    }),
    band({ id: "stairs-2", name: "Stairs 2", type: "stairs", block: "B", x: 740, w: 70 }),
    band({ id: "firstaid-1", name: "First Aid Point", type: "firstaid", block: "B", x: 860, w: 80 }),
  ];
  if (levels.ramp) {
    list.splice(2, 0, band({ id: "ramp-1", name: "Accessible Ramp", type: "ramp", block: "A", x: 360, w: 60, accessible: true }));
  }
  return list;
};

export const FLOORS: FloorDef[] = [
  {
    id: "G",
    level: 0,
    name: "G — Emergency & Diagnostics",
    shortName: "G",
    spaces: [
      top({ id: "main-entrance", name: "Main Entrance", type: "entrance", block: "A", x: 60, w: 140, accessible: true, description: "Main hospital glass entrance & lobby" }),
      top({ id: "reception", name: "Reception", type: "reception", block: "A", x: 210, w: 150, accessible: true }),
      top({ id: "pharmacy", name: "Pharmacy", type: "pharmacy", block: "A", x: 370, w: 130, accessible: true }),
      top({ id: "billing", name: "Billing & Insurance", type: "billing", block: "B", x: 510, w: 120 }),
      top({ id: "cafeteria", name: "Cafeteria", type: "cafeteria", block: "B", x: 640, w: 140 }),
      top({ id: "help-desk", name: "Help Desk", type: "reception", block: "B", x: 790, w: 160 }),
      bottom({
        id: "emergency-dept",
        name: "Emergency Department",
        type: "emergency",
        block: "E",
        x: 60,
        w: 180,
        departmentId: "emergency",
        accessible: true,
        rooms: [{ no: "E1" }, { no: "E2" }, { no: "E3" }, { no: "E4" }],
      }),
      bottom({ id: "ambulance-entrance", name: "Ambulance Entrance", type: "entrance", block: "E", x: 250, w: 120, accessible: true, description: "Emergency ambulance drop-off bay" }),
      bottom({ id: "laboratory", name: "Laboratory", type: "lab", block: "A", x: 380, w: 140, rooms: [{ no: "L1" }, { no: "L2" }, { no: "L3" }] }),
      bottom({
        id: "radiology",
        name: "Radiology",
        type: "radiology",
        block: "B",
        x: 530,
        w: 150,
        departmentId: "radiology",
        accessible: true,
        rooms: [{ no: "R1" }, { no: "R2" }, { no: "R3" }],
      }),
      bottom({ id: "waiting-g", name: "Waiting Area", type: "waiting", block: "B", x: 690, w: 110 }),
      bottom({ id: "toilet-g", name: "Restrooms", type: "toilet", block: "B", x: 810, w: 80, accessible: true }),
      bottom({ id: "exit-g", name: "Emergency Exit G", type: "exit", block: "B", x: 900, w: 70 }),
      // Outdoor Campus Spaces (North front entrance approach)
      { id: "drop-off-zone", name: "Main Drop-Off Zone", type: "dropOff", block: "A", x: 60, y: 15, w: 140, h: 35, door: "bottom", accessible: true, description: "Patient drop-off and taxi pickup zone under HAV NAV canopy" },
      { id: "accessible-parking", name: "Accessible Parking", type: "accessibleParking", block: "A", x: 220, y: 15, w: 140, h: 35, door: "bottom", accessible: true, description: "Dedicated wheelchair accessible parking spaces" },
      { id: "car-parking-a", name: "Car Parking Area A", type: "parking", block: "A", x: 380, y: 15, w: 160, h: 35, door: "bottom", accessible: true, description: "Standard visitor and patient parking bay" },
      { id: "car-parking-b", name: "Car Parking Area B", type: "parking", block: "B", x: 560, y: 15, w: 160, h: 35, door: "bottom", accessible: true, description: "Staff and long-term parking bay" },
      ...connectors({ ramp: true }),
    ],
  },
  {
    id: "F1",
    level: 1,
    name: "L1 — Consultation & Outpatient",
    shortName: "L1",
    spaces: [
      top({
        id: "orthopedics",
        name: "Orthopedics",
        type: "department",
        block: "A",
        x: 60,
        w: 200,
        departmentId: "orthopedics",
        accessible: true,
        rooms: rooms("1", 101, 106),
      }),
      top({ id: "physiotherapy", name: "Physiotherapy", type: "department", block: "A", x: 270, w: 140, rooms: rooms("1", 107, 108), accessible: true }),
      top({ id: "waiting-f1", name: "Waiting Area", type: "waiting", block: "A", x: 420, w: 110 }),
      top({
        id: "general-medicine",
        name: "General Medicine",
        type: "department",
        block: "B",
        x: 540,
        w: 200,
        departmentId: "general-medicine",
        accessible: true,
        rooms: rooms("1", 121, 126),
      }),
      top({
        id: "dermatology",
        name: "Dermatology",
        type: "department",
        block: "B",
        x: 750,
        w: 200,
        departmentId: "dermatology",
        accessible: true,
        rooms: rooms("1", 131, 134),
      }),
      bottom({ id: "daycare-f1", name: "Day Care Ward", type: "room", block: "A", x: 60, w: 150, rooms: [{ no: "111" }, { no: "112" }] }),
      bottom({ id: "pharm-f1", name: "Pharmacy Counter", type: "pharmacy", block: "A", x: 220, w: 120 }),
      bottom({ id: "toilet-f1", name: "Restrooms", type: "toilet", block: "A", x: 350, w: 80, accessible: true }),
      bottom({ id: "lounge-f1", name: "Visitor Lounge", type: "waiting", block: "A", x: 440, w: 110 }),
      bottom({ id: "collection-f1", name: "Sample Collection Lab", type: "lab", block: "B", x: 560, w: 160 }),
      bottom({ id: "ward-b1", name: "Ward B1", type: "room", block: "B", x: 730, w: 150, rooms: rooms("1", 141, 144) }),
      bottom({ id: "exit-f1", name: "Emergency Exit F1", type: "exit", block: "B", x: 895, w: 75 }),
      ...connectors({ ramp: true }),
    ],
  },
  {
    id: "F2",
    level: 2,
    name: "L2 — Surgery & Intensive Care",
    shortName: "L2",
    spaces: [
      top({
        id: "cardiology",
        name: "Cardiology",
        type: "department",
        block: "A",
        x: 60,
        w: 220,
        departmentId: "cardiology",
        accessible: true,
        rooms: rooms("2", 201, 206),
      }),
      top({
        id: "neurology",
        name: "Neurology",
        type: "department",
        block: "A",
        x: 290,
        w: 180,
        departmentId: "neurology",
        accessible: true,
        rooms: rooms("2", 207, 212),
      }),
      top({ id: "waiting-f2", name: "Waiting Area", type: "waiting", block: "A", x: 480, w: 110 }),
      top({ id: "icu", name: "Intensive Care Unit", type: "icu", block: "B", x: 600, w: 180, accessible: true, rooms: [{ no: "ICU-1" }, { no: "ICU-2" }, { no: "ICU-3" }, { no: "ICU-4" }] }),
      top({ id: "imaging-f2", name: "Diagnostic Imaging", type: "radiology", block: "B", x: 790, w: 160, rooms: [{ no: "MRI-1" }, { no: "CT-1" }] }),
      bottom({ id: "cathlab", name: "Cardiac Cath Lab", type: "lab", block: "A", x: 60, w: 150, rooms: [{ no: "213" }] }),
      bottom({ id: "echo-f2", name: "Echo & ECG", type: "lab", block: "A", x: 220, w: 130, rooms: [{ no: "214" }, { no: "215" }] }),
      bottom({ id: "toilet-f2", name: "Restrooms", type: "toilet", block: "A", x: 360, w: 80, accessible: true }),
      bottom({ id: "nurse-f2", name: "Nurse Station 2", type: "room", block: "A", x: 450, w: 120 }),
      bottom({ id: "neurolab", name: "Neuro Lab", type: "lab", block: "B", x: 580, w: 140 }),
      bottom({ id: "ward-a2", name: "Ward A2", type: "room", block: "B", x: 730, w: 150, rooms: rooms("2", 221, 224) }),
      bottom({ id: "exit-f2", name: "Emergency Exit F2", type: "exit", block: "B", x: 895, w: 75 }),
      ...connectors(),
    ],
  },
  {
    id: "F3",
    level: 3,
    name: "L3 — Patient Rooms & Recovery",
    shortName: "L3",
    spaces: [
      top({
        id: "operation-theatre",
        name: "Operation Theatre",
        type: "ot",
        block: "A",
        x: 60,
        w: 200,
        accessible: true,
        rooms: [{ no: "OT-1" }, { no: "OT-2" }, { no: "OT-3" }, { no: "OT-4" }],
      }),
      top({ id: "recovery-f3", name: "Pre-Op & Recovery", type: "room", block: "A", x: 270, w: 160 }),
      top({ id: "sterile-f3", name: "Sterilization Unit", type: "room", block: "A", x: 440, w: 130 }),
      top({
        id: "pediatrics",
        name: "Pediatrics",
        type: "department",
        block: "B",
        x: 580,
        w: 190,
        departmentId: "pediatrics",
        accessible: true,
        rooms: rooms("3", 301, 306),
      }),
      top({
        id: "maternity",
        name: "Obstetrics & Gynaecology",
        type: "department",
        block: "B",
        x: 780,
        w: 170,
        departmentId: "obgyn",
        accessible: true,
        rooms: rooms("3", 311, 314),
      }),
      bottom({
        id: "surgery",
        name: "Surgery Department",
        type: "department",
        block: "A",
        x: 60,
        w: 170,
        departmentId: "surgery",
        accessible: true,
        rooms: rooms("3", 321, 324),
      }),
      bottom({ id: "toilet-f3", name: "Restrooms", type: "toilet", block: "A", x: 240, w: 80, accessible: true }),
      bottom({ id: "waiting-f3", name: "Waiting Area", type: "waiting", block: "A", x: 330, w: 120 }),
      bottom({ id: "nicu", name: "Neonatal ICU", type: "icu", block: "B", x: 460, w: 150, accessible: true }),
      bottom({ id: "bloodbank", name: "Blood Bank", type: "lab", block: "B", x: 620, w: 140 }),
      bottom({ id: "ward-a3", name: "Ward A3", type: "room", block: "B", x: 770, w: 130, rooms: rooms("3", 331, 334) }),
      bottom({ id: "exit-f3", name: "Emergency Exit F3", type: "exit", block: "B", x: 910, w: 60 }),
      ...connectors(),
    ],
  },
];

export const floorById = (id: string) => {
  const normalized = id.replace(/^L/, "F");
  return (
    FLOORS.find((f) => f.id === id || f.id === normalized || f.shortName === id) ??
    FLOORS[0]!
  );
};
