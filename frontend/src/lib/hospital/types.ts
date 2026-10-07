export type SpaceType =
  | "entrance"
  | "reception"
  | "department"
  | "room"
  | "waiting"
  | "lift"
  | "stairs"
  | "ramp"
  | "toilet"
  | "pharmacy"
  | "lab"
  | "radiology"
  | "icu"
  | "ot"
  | "emergency"
  | "cafeteria"
  | "billing"
  | "parking"
  | "accessibleParking"
  | "dropOff"
  | "exit"
  | "aed"
  | "firstaid"
  | "corridor";

export type Status = "open" | "closed" | "maintenance" | "restricted";

export interface RoomDef {
  no: string;
  label?: string;
}

export interface SpaceDef {
  id: string;
  name: string;
  type: SpaceType;
  block: "A" | "B" | "E";
  x: number;
  y: number;
  w: number;
  h: number;
  /** which side the door is on */
  door: "top" | "bottom";
  departmentId?: string;
  rooms?: RoomDef[];
  accessible?: boolean;
  description?: string;
}

export interface FloorDef {
  id: string;
  level: number;
  name: string;
  shortName: string;
  spaces: SpaceDef[];
}

export type NodeType =
  | "room"
  | "department"
  | "corridor"
  | "lift"
  | "stairs"
  | "ramp"
  | "entrance"
  | "exit"
  | "facility"
  | "parking"
  | "accessibleParking"
  | "dropOff"
  | "outdoorPath";

export interface GraphNode {
  id: string;
  name: string;
  floorId: string;
  level: number;
  x: number;
  y: number;
  type: NodeType;
  spaceId?: string;
  block?: "A" | "B" | "E";
}

export interface GraphEdge {
  id: string;
  source: string;
  destination: string;
  distance: number;
  accessible: boolean;
  stairs: boolean;
  type: "corridor" | "door" | "vertical";
  connectorId?: string | undefined;
  corridorId?: string | undefined;
}

export interface Department {
  id: string;
  name: string;
  icon: string;
  floorId: string;
  block: "A" | "B" | "E";
  spaceId: string;
  roomRange: string;
  doctorCount: number;
  availableDoctors: number;
  queue: number;
  accessible: boolean;
  description: string;
}

export interface Doctor {
  id: string;
  name: string;
  departmentId: string;
  specialization: string;
  room: string;
  floorId: string;
  available: boolean;
  hours: string;
  nextSlot: string;
  experience: string;
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientEmail: string;
  time: string;
  date: string;
  room: string;
  status: "confirmed" | "checked-in" | "completed";
}

export interface QRPoint {
  code: string;
  nodeId: string;
  label: string;
}

export interface ResourceStat {
  id: string;
  name: string;
  metric: string;
  value: number;
  capacity?: number;
  level: "LOW" | "MEDIUM" | "HIGH";
}

export type RoutePreference =
  | "fastest"
  | "shortest"
  | "wheelchair"
  | "avoid-stairs"
  | "prefer-lifts"
  | "elder";

export interface RouteStep {
  index: number;
  text: string;
  icon: "start" | "straight" | "left" | "right" | "stairs" | "lift" | "flag" | "left-dest" | "right-dest";
  floorId: string;
  distanceMeters?: number | undefined;
}

export interface RouteResult {
  nodes: GraphNode[];
  edges: GraphEdge[];
  distance: number;
  minutes: number;
  stepCount: number;
  floorsToChange: number;
  stairsCount: number;
  liftCount: number;
  steps: RouteStep[];
  floors: string[];
  accessible: boolean;
}

export type Role = "patient" | "visitor" | "doctor" | "nurse" | "admin";

export interface AppUser {
  email: string;
  name: string;
  role: Role;
}

export interface MapLayerToggles {
  departments: boolean;
  facilities: boolean;
  emergency: boolean;
  services: boolean;
  corridorNodes: boolean;
}

export type QuickActionTarget =
  | "pharmacy"
  | "washroom"
  | "exit"
  | "helpdesk"
  | "entrance"
  | "parking"
  | "emergency"
  | "accessibleParking";

export type AppLanguage = "en" | "hi" | "ta" | "te";

export interface AccessibilitySettings {
  voiceNavigation: boolean;
  avoidStairs: boolean;
  wheelchairAccessible: boolean;
  highContrast: boolean;
  largeText: boolean;
  audioInstructions: boolean;
  language: AppLanguage;
}


