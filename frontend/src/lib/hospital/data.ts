import { FLOORS } from "./floors";
import { NODES } from "./graph";
import type { Appointment, Department, Doctor, QRPoint, ResourceStat } from "./types";

export const HOSPITAL = {
  name: "LifeCare Multispeciality Hospital",
  tagline: "Smart Indoor Hospital Navigation",
  address: "Sector 14, Bengaluru",
  blocks: [
    { id: "A", name: "Block A", floors: ["G", "F1", "F2", "F3"] },
    { id: "B", name: "Block B", floors: ["G", "F1", "F2"] },
    { id: "E", name: "Emergency Block", floors: ["G"] },
  ],
};

export const DEPARTMENTS: Department[] = [
  {
    id: "cardiology",
    name: "Cardiology",
    icon: "heart",
    floorId: "F2",
    block: "A",
    spaceId: "cardiology",
    roomRange: "201–206",
    doctorCount: 12,
    availableDoctors: 4,
    queue: 12,
    accessible: true,
    description: "Heart care, ECG, echocardiography and cardiac catheterisation.",
  },
  {
    id: "neurology",
    name: "Neurology",
    icon: "brain",
    floorId: "F2",
    block: "A",
    spaceId: "neurology",
    roomRange: "207–212",
    doctorCount: 8,
    availableDoctors: 3,
    queue: 7,
    accessible: true,
    description: "Brain, spine and nervous system consultation and diagnostics.",
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    icon: "bone",
    floorId: "F1",
    block: "A",
    spaceId: "orthopedics",
    roomRange: "101–106",
    doctorCount: 9,
    availableDoctors: 5,
    queue: 9,
    accessible: true,
    description: "Bone, joint and sports injury care with on-floor physiotherapy.",
  },
  {
    id: "general-medicine",
    name: "General Medicine",
    icon: "stethoscope",
    floorId: "F1",
    block: "B",
    spaceId: "general-medicine",
    roomRange: "121–126",
    doctorCount: 14,
    availableDoctors: 6,
    queue: 18,
    accessible: true,
    description: "First point of care for fever, infections and chronic illness.",
  },
  {
    id: "dermatology",
    name: "Dermatology",
    icon: "sparkles",
    floorId: "F1",
    block: "B",
    spaceId: "dermatology",
    roomRange: "131–134",
    doctorCount: 5,
    availableDoctors: 2,
    queue: 4,
    accessible: true,
    description: "Skin, hair and allergy clinic with day procedures.",
  },
  {
    id: "pediatrics",
    name: "Pediatrics",
    icon: "baby",
    floorId: "F3",
    block: "B",
    spaceId: "pediatrics",
    roomRange: "301–306",
    doctorCount: 7,
    availableDoctors: 3,
    queue: 6,
    accessible: true,
    description: "Child health, immunisation and neonatal follow-up.",
  },
  {
    id: "obgyn",
    name: "Obstetrics & Gynaecology",
    icon: "heart-pulse",
    floorId: "F3",
    block: "B",
    spaceId: "maternity",
    roomRange: "311–314",
    doctorCount: 6,
    availableDoctors: 2,
    queue: 5,
    accessible: true,
    description: "Maternity, prenatal scans and women's health.",
  },
  {
    id: "surgery",
    name: "Surgery",
    icon: "scissors",
    floorId: "F3",
    block: "A",
    spaceId: "surgery",
    roomRange: "321–324",
    doctorCount: 10,
    availableDoctors: 3,
    queue: 3,
    accessible: true,
    description: "General and laparoscopic surgery, adjacent to Operation Theatre.",
  },
  {
    id: "radiology",
    name: "Radiology",
    icon: "scan",
    floorId: "G",
    block: "B",
    spaceId: "radiology",
    roomRange: "R1–R3",
    doctorCount: 6,
    availableDoctors: 3,
    queue: 6,
    accessible: true,
    description: "X-ray, ultrasound, CT and MRI diagnostic imaging.",
  },
  {
    id: "emergency",
    name: "Emergency Medicine",
    icon: "siren",
    floorId: "G",
    block: "E",
    spaceId: "emergency-dept",
    roomRange: "E1–E4",
    doctorCount: 11,
    availableDoctors: 6,
    queue: 8,
    accessible: true,
    description: "24×7 casualty and trauma care beside the ambulance entrance.",
  },
];

export const DOCTORS: Doctor[] = [
  { id: "d1", name: "Dr. Arun Kumar", departmentId: "cardiology", specialization: "Interventional Cardiologist", room: "204", floorId: "F2", available: true, hours: "9:00 AM – 2:00 PM", nextSlot: "11:30 AM", experience: "18 yrs" },
  { id: "d2", name: "Dr. Priya Sharma", departmentId: "neurology", specialization: "Neurologist", room: "208", floorId: "F2", available: true, hours: "10:00 AM – 4:00 PM", nextSlot: "12:15 PM", experience: "12 yrs" },
  { id: "d3", name: "Dr. Rahul Mehta", departmentId: "orthopedics", specialization: "Orthopedic Surgeon", room: "112", floorId: "F1", available: false, hours: "2:00 PM – 6:00 PM", nextSlot: "2:00 PM", experience: "15 yrs" },
  { id: "d4", name: "Dr. Kavya Nair", departmentId: "general-medicine", specialization: "Internal Medicine", room: "123", floorId: "F1", available: true, hours: "8:30 AM – 1:30 PM", nextSlot: "10:45 AM", experience: "9 yrs" },
  { id: "d5", name: "Dr. Imran Sheikh", departmentId: "dermatology", specialization: "Dermatologist", room: "132", floorId: "F1", available: true, hours: "11:00 AM – 5:00 PM", nextSlot: "1:00 PM", experience: "7 yrs" },
  { id: "d6", name: "Dr. Meera Iyer", departmentId: "pediatrics", specialization: "Pediatrician", room: "302", floorId: "F3", available: true, hours: "9:00 AM – 3:00 PM", nextSlot: "11:00 AM", experience: "11 yrs" },
  { id: "d7", name: "Dr. Sneha Reddy", departmentId: "obgyn", specialization: "Obstetrician", room: "312", floorId: "F3", available: false, hours: "10:00 AM – 4:00 PM", nextSlot: "Tomorrow 10:00 AM", experience: "14 yrs" },
  { id: "d8", name: "Dr. Vikram Desai", departmentId: "surgery", specialization: "Laparoscopic Surgeon", room: "322", floorId: "F3", available: true, hours: "8:00 AM – 12:00 PM", nextSlot: "9:40 AM", experience: "20 yrs" },
  { id: "d9", name: "Dr. Anita Joseph", departmentId: "radiology", specialization: "Radiologist", room: "R2", floorId: "G", available: true, hours: "24×7 rotation", nextSlot: "Walk-in", experience: "10 yrs" },
  { id: "d10", name: "Dr. Sanjay Rao", departmentId: "emergency", specialization: "Emergency Physician", room: "E2", floorId: "G", available: true, hours: "24×7", nextSlot: "Immediate", experience: "16 yrs" },
  { id: "d11", name: "Dr. Farah Khan", departmentId: "cardiology", specialization: "Cardiac Electrophysiologist", room: "202", floorId: "F2", available: false, hours: "3:00 PM – 7:00 PM", nextSlot: "3:00 PM", experience: "13 yrs" },
  { id: "d12", name: "Dr. Rohit Verma", departmentId: "neurology", specialization: "Neurosurgeon", room: "210", floorId: "F2", available: true, hours: "9:30 AM – 1:00 PM", nextSlot: "12:00 PM", experience: "17 yrs" },
];

export const APPOINTMENTS: Appointment[] = [
  { id: "a1", doctorId: "d1", patientEmail: "patient@demo.com", time: "11:30 AM", date: "Today", room: "204", status: "confirmed" },
  { id: "a2", doctorId: "d9", patientEmail: "patient@demo.com", time: "4:15 PM", date: "Today", room: "R2", status: "confirmed" },
  { id: "a3", doctorId: "d4", patientEmail: "patient@demo.com", time: "9:00 AM", date: "Tomorrow", room: "123", status: "confirmed" },
];

export const QR_POINTS: QRPoint[] = [
  { code: "QR-G-ENTRANCE", nodeId: "n-G-main-entrance", label: "Main Entrance · Ground Floor" },
  { code: "QR-G-RECEPTION", nodeId: "n-G-reception", label: "Reception · Ground Floor" },
  { code: "QR-G-PHARMACY", nodeId: "n-G-pharmacy", label: "Pharmacy · Ground Floor" },
  { code: "QR-F1-LIFT-A", nodeId: "n-F1-lift-a", label: "Lift A Lobby · Floor 1" },
  { code: "QR-F1-CORRIDOR-A", nodeId: "c-F1-1", label: "Corridor A · Floor 1" },
  { code: "QR-F2-CORRIDOR-A", nodeId: "c-F2-1", label: "Corridor A · Floor 2" },
  { code: "QR-F2-WAITING", nodeId: "n-F2-waiting-f2", label: "Waiting Area · Floor 2" },
  { code: "QR-F3-LAB", nodeId: "n-F3-bloodbank", label: "Blood Bank · Floor 3" },
];

export const RESOURCE_STATS: ResourceStat[] = [
  { id: "icu", name: "ICU", metric: "Available beds", value: 2, capacity: 20, level: "HIGH" },
  { id: "emergency", name: "Emergency", metric: "Current queue", value: 8, level: "MEDIUM" },
  { id: "lab", name: "Laboratory", metric: "Waiting", value: 12, level: "HIGH" },
  { id: "pharmacy", name: "Pharmacy", metric: "Waiting", value: 4, level: "LOW" },
  { id: "radiology", name: "Radiology", metric: "Waiting", value: 6, level: "MEDIUM" },
  { id: "ot", name: "Operation Theatre", metric: "In use", value: 3, capacity: 4, level: "MEDIUM" },
];

export const EQUIPMENT = [
  { id: "eq1", name: "Wheelchair Bay", floorId: "G", spaceId: "reception", count: 6 },
  { id: "eq2", name: "Wheelchair Bay", floorId: "F2", spaceId: "waiting-f2", count: 3 },
  { id: "eq3", name: "MRI Scanner", floorId: "F2", spaceId: "imaging-f2", count: 1 },
  { id: "eq4", name: "CT Scanner", floorId: "G", spaceId: "radiology", count: 2 },
  { id: "eq5", name: "AED Defibrillator", floorId: "G", spaceId: "aed-1", count: 1 },
  { id: "eq6", name: "Patient Stretcher", floorId: "G", spaceId: "emergency-dept", count: 8 },
];

export type SearchKind =
  | "Department"
  | "Doctor"
  | "Room"
  | "Facility"
  | "Equipment"
  | "Service"
  | "Location";

export interface SearchItem {
  id: string;
  name: string;
  kind: SearchKind;
  floorId: string;
  block: string;
  room?: string;
  nodeId: string;
  keywords: string;
  subtitle?: string;
}

const FACILITY_LABEL: Record<string, string> = {
  pharmacy: "Pharmacy",
  lab: "Laboratory",
  radiology: "Diagnostics",
  icu: "Critical Care",
  ot: "Operation Theatre",
  toilet: "Restroom",
  waiting: "Waiting Area",
  cafeteria: "Cafeteria",
  billing: "Billing",
  reception: "Reception",
  entrance: "Entrance",
  exit: "Emergency Exit",
  lift: "Lift",
  stairs: "Stairs",
  ramp: "Ramp",
  aed: "AED Point",
  firstaid: "First Aid",
  emergency: "Emergency",
  parking: "Parking",
  room: "Ward",
  department: "Department",
};

export const floorLabel = (id: string) => FLOORS.find((f) => f.id === id)?.name ?? id;

function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const floor of FLOORS) {
    for (const space of floor.spaces) {
      const nodeId = `n-${floor.id}-${space.id}`;
      if (!NODES.has(nodeId)) continue;
      const dept = DEPARTMENTS.find((d) => d.spaceId === space.id && d.floorId === floor.id);
      items.push({
        id: nodeId,
        name: space.name,
        kind: dept ? "Department" : space.type === "room" ? "Room" : "Facility",
        floorId: floor.id,
        block: space.block,
        nodeId,
        subtitle: FACILITY_LABEL[space.type] ?? "Facility",
        keywords: `${space.name} ${space.type} ${dept?.description ?? ""} ${dept?.name ?? ""}`,
      });
      for (const r of space.rooms ?? []) {
        const rid = `r-${floor.id}-${space.id}-${r.no}`;
        if (!NODES.has(rid)) continue;
        items.push({
          id: rid,
          name: `Room ${r.no}`,
          kind: "Room",
          floorId: floor.id,
          block: space.block,
          room: r.no,
          nodeId: rid,
          subtitle: space.name,
          keywords: `room ${r.no} ${space.name}`,
        });
      }
    }
  }
  for (const doc of DOCTORS) {
    const dept = DEPARTMENTS.find((d) => d.id === doc.departmentId)!;
    const roomNode = `r-${doc.floorId}-${dept.spaceId}-${doc.room}`;
    items.push({
      id: doc.id,
      name: doc.name,
      kind: "Doctor",
      floorId: doc.floorId,
      block: dept.block,
      room: doc.room,
      nodeId: NODES.has(roomNode) ? roomNode : `n-${dept.floorId}-${dept.spaceId}`,
      subtitle: `${dept.name} · Room ${doc.room}`,
      keywords: `${doc.name} ${doc.specialization} ${dept.name} doctor`,
    });
  }
  for (const eq of EQUIPMENT) {
    items.push({
      id: eq.id,
      name: eq.name,
      kind: "Equipment",
      floorId: eq.floorId,
      block: "A",
      nodeId: `n-${eq.floorId}-${eq.spaceId}`,
      subtitle: `${eq.count} available`,
      keywords: `${eq.name} wheelchair equipment mri ct aed stretcher`,
    });
  }
  items.push(
    { id: "svc-appt", name: "Appointment Desk", kind: "Service", floorId: "G", block: "A", nodeId: "n-G-reception", subtitle: "Reception", keywords: "appointment booking desk registration" },
    { id: "svc-bill", name: "Insurance & Billing", kind: "Service", floorId: "G", block: "B", nodeId: "n-G-billing", subtitle: "Billing", keywords: "billing insurance payment cash counter" },
  );
  return items;
}

export const SEARCH_INDEX = buildSearchIndex();

import { LocationResolver } from "./locationResolver";

export function searchHospital(query: string, limit = 12): SearchItem[] {
  const resolved = LocationResolver.resolve(query);
  if (resolved.candidates.length === 0) {
    // Fallback to legacy index search
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const scored = SEARCH_INDEX.map((item) => {
      const name = item.name.toLowerCase();
      const keywords = item.keywords.toLowerCase();
      let score = 0;
      if (name === q) score = 100;
      else if (name.startsWith(q)) score = 80;
      else if (name.includes(q)) score = 60;
      else if (keywords.includes(q)) score = 40;
      return { item, score };
    }).filter((s) => s.score > 0).sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map((s) => s.item);
  }

  return resolved.candidates.slice(0, limit).map((loc) => ({
    id: loc.id,
    name: loc.name,
    kind: loc.type === "department" ? "Department" : loc.type === "doctor" ? "Doctor" : loc.type === "facility" ? "Service" : "Location",
    floorId: loc.floorId,
    block: loc.block,
    nodeId: loc.nodeId,
    subtitle: `${loc.name} · Room ${loc.roomNumber ?? "Main"} (Floor ${loc.floorId})`,
    keywords: loc.aliases.join(" ") + " " + loc.services.join(" "),
  }));
}

export const DEMO_USERS = [
  { email: "patient@demo.com", name: "Ananya Rao", role: "patient" as const },
  { email: "visitor@demo.com", name: "Manoj Pillai", role: "visitor" as const },
  { email: "doctor@demo.com", name: "Dr. Arun Kumar", role: "doctor" as const },
  { email: "nurse@demo.com", name: "Sister Leela", role: "nurse" as const },
  { email: "admin@demo.com", name: "Hospital Admin", role: "admin" as const },
];
