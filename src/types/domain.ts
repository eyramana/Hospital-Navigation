/**
 * Hospinav Domain Entities
 * Contains all business domain models independent of presentation or navigation algorithms.
 */

export type UserRole = 'Patient' | 'Visitor' | 'Doctor' | 'Nurse' | 'Administrator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
}

export interface Hospital {
  id: string;
  name: string;
  code: string;
  address: string;
  phone: string;
  emergencyContact: string;
  blocks: Block[];
}

export interface Block {
  id: string;
  hospitalId: string;
  name: string;
  floors: Floor[];
}

export interface Floor {
  id: string;
  blockId: string;
  floorNumber: number; // 0 for Ground, 1 for Floor 1, 2 for Floor 2
  code: string;        // 'G', '1', '2'
  name: string;        // 'Ground Floor', 'Floor 1', 'Floor 2'
  svgAssetPath?: string;
  baseY: number;       // Elevation metric for 2.5D/3D visualization
}

export interface Department {
  id: string;
  name: string;
  code: string;
  floorId: string;
  description: string;
  headDoctorId?: string;
  phoneExtension?: string;
}

export type DoctorStatus = 'Available' | 'In Consultation' | 'In Surgery' | 'On Duty' | 'Off Duty';

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  departmentId: string;
  roomId: string; // Room ID reference
  experienceYears: number;
  availableHours: string;
  fee: string;
  status: DoctorStatus;
  avatarUrl?: string;
}

export type RoomType = 'consultation' | 'ward' | 'icu' | 'lab' | 'emergency' | 'utility' | 'ot';

export interface RoomInfo {
  bedType?: string;
  beds?: number;
  amenities?: string;
}

export interface Room {
  id: string;
  code: string;          // e.g. "101", "204", "OT-1"
  name: string;          // e.g. "OPD 201 — Dr. Rajesh"
  departmentId?: string;
  floorId: string;
  type: RoomType;
  description?: string;
  roomInfo?: RoomInfo;
  nodeRefId: string;     // Reference to Navigation Node ID
}

export type FacilityCategory = 'restroom' | 'cafeteria' | 'pharmacy' | 'reception' | 'elevator' | 'stairs' | 'atm' | 'parking';

export interface Facility {
  id: string;
  name: string;
  category: FacilityCategory;
  floorId: string;
  nodeRefId: string;
  description?: string;
}

export interface RouteClosure {
  id: string;
  edgeId: string;
  sourceNodeId: string;
  targetNodeId: string;
  reason: string;
  closedBy: string; // User ID or Name
  createdAt: string;
  expiresAt?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  departmentName: string;
  roomId: string;
  roomCode: string;
  nodeRefId: string;
  date: string;
  timeSlot: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
}
