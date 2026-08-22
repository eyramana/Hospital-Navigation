import { NODES } from "./graph";
import type { GraphNode } from "./types";

export interface HospitalCheckpoint {
  checkpointId: string;
  name: string;
  department: string;
  floor: string;
  block: "A" | "B" | "E" | "P";
  nodeId: string;
  description: string;
}

export interface HospitalQRPayload {
  type: "hospital_checkpoint";
  checkpointId: string;
  name: string;
  department: string;
  floor: string;
}

export interface ValidationSuccess {
  valid: true;
  payload: HospitalQRPayload;
  checkpoint: HospitalCheckpoint;
  node: GraphNode;
}

export interface ValidationFailure {
  valid: false;
  reason: "invalid_json" | "not_hospital_qr" | "missing_fields" | "unknown_checkpoint";
  errorMessage: string;
}

export type QRValidationResult = ValidationSuccess | ValidationFailure;

/**
 * SINGLE SOURCE OF TRUTH: Complete 30 Hospital Checkpoints
 */
export const HOSPITAL_CHECKPOINTS: HospitalCheckpoint[] = [
  // Ground Floor — G (11 Checkpoints)
  {
    checkpointId: "MAIN_ENTRANCE",
    name: "Main Entrance",
    department: "Reception & Information",
    floor: "G",
    block: "A",
    nodeId: "n-G-main-entrance",
    description: "Main hospital entrance portal, security control & welcome desk.",
  },
  {
    checkpointId: "RECEPTION",
    name: "Main Reception",
    department: "Administration",
    floor: "G",
    block: "A",
    nodeId: "n-G-reception",
    description: "Central visitor pass counter, outpatient registration & inquiry desk.",
  },
  {
    checkpointId: "PHARMACY",
    name: "Main Pharmacy",
    department: "Pharmacy & Supplies",
    floor: "G",
    block: "B",
    nodeId: "n-G-pharmacy",
    description: "24×7 prescription dispensing, medication counter & surgical supplies.",
  },
  {
    checkpointId: "EMERGENCY",
    name: "Emergency & Casualty",
    department: "Emergency Medicine",
    floor: "G",
    block: "E",
    nodeId: "n-G-emergency-dept",
    description: "24×7 casualty trauma unit and direct ambulance bay access.",
  },
  {
    checkpointId: "PARKING",
    name: "Visitor Car Parking",
    department: "Campus Infrastructure",
    floor: "G",
    block: "A",
    nodeId: "n-G-accessible-parking",
    description: "Primary visitor parking area and multi-level parking access.",
  },
  {
    checkpointId: "ACCESSIBLE_PARKING",
    name: "Wheelchair Accessible Parking",
    department: "Campus Infrastructure",
    floor: "G",
    block: "A",
    nodeId: "n-G-accessible-parking",
    description: "Priority barrier-free disabled parking bay with immediate ramp access.",
  },
  {
    checkpointId: "LIFT_A_FLOOR_G",
    name: "Lift A Lobby — Ground Floor",
    department: "Vertical Transport",
    floor: "G",
    block: "A",
    nodeId: "n-G-lift-a",
    description: "Block A main elevator bank serving Ground, F1, F2, and F3.",
  },
  {
    checkpointId: "LIFT_B_FLOOR_G",
    name: "Lift B Lobby — Ground Floor",
    department: "Vertical Transport",
    floor: "G",
    block: "B",
    nodeId: "n-G-lift-b",
    description: "Block B secondary elevator bank serving Ground, F1, and F2.",
  },
  {
    checkpointId: "RADIOLOGY",
    name: "Radiology & Imaging Center",
    department: "Radiology",
    floor: "G",
    block: "B",
    nodeId: "n-G-radiology",
    description: "Comprehensive diagnostic imaging including digital X-Ray and Ultrasound.",
  },
  {
    checkpointId: "CT_SCAN",
    name: "CT Scan Unit",
    department: "Radiology",
    floor: "G",
    block: "B",
    nodeId: "n-G-radiology",
    description: "High-speed multi-slice Computed Tomography scanning suite.",
  },
  {
    checkpointId: "LAB",
    name: "Central Pathology Lab",
    department: "Diagnostics",
    floor: "G",
    block: "B",
    nodeId: "n-G-radiology",
    description: "24×7 clinical pathology, blood sample collection & analysis laboratory.",
  },

  // Floor 1 — F1 (5 Checkpoints)
  {
    checkpointId: "LIFT_A_FLOOR_1",
    name: "Lift A Lobby — Floor 1",
    department: "Vertical Transport",
    floor: "F1",
    block: "A",
    nodeId: "n-F1-lift-a",
    description: "Block A primary elevator lobby on Floor 1.",
  },
  {
    checkpointId: "LIFT_B_FLOOR_1",
    name: "Lift B Lobby — Floor 1",
    department: "Vertical Transport",
    floor: "F1",
    block: "B",
    nodeId: "n-F1-lift-b",
    description: "Block B secondary elevator lobby on Floor 1.",
  },
  {
    checkpointId: "ORTHOPEDICS",
    name: "Orthopedics Department",
    department: "Orthopedics",
    floor: "F1",
    block: "A",
    nodeId: "n-F1-orthopedics",
    description: "Bone, joint, spine & sports injury consultation OPD.",
  },
  {
    checkpointId: "GENERAL_MEDICINE",
    name: "General Medicine Department",
    department: "General Medicine",
    floor: "F1",
    block: "B",
    nodeId: "n-F1-general-medicine",
    description: "Internal medicine consultation, fever clinic & health checkups.",
  },
  {
    checkpointId: "DERMATOLOGY",
    name: "Dermatology Clinic",
    department: "Dermatology",
    floor: "F1",
    block: "B",
    nodeId: "n-F1-dermatology",
    description: "Skin, hair, allergy and cosmetology OPD suites.",
  },

  // Floor 2 — F2 (9 Checkpoints)
  {
    checkpointId: "LIFT_A_FLOOR_2",
    name: "Lift A Lobby — Floor 2",
    department: "Vertical Transport",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-lift-a",
    description: "Block A primary elevator lobby on Floor 2.",
  },
  {
    checkpointId: "LIFT_B_FLOOR_2",
    name: "Lift B Lobby — Floor 2",
    department: "Vertical Transport",
    floor: "F2",
    block: "B",
    nodeId: "n-F2-lift-b",
    description: "Block B secondary elevator lobby on Floor 2.",
  },
  {
    checkpointId: "CARDIOLOGY",
    name: "Cardiology Department",
    department: "Cardiology",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-cardiology",
    description: "Heart care, ECG, echocardiography & cardiac catheterization OPD.",
  },
  {
    checkpointId: "CARDIOLOGY_F2",
    name: "Cardiology OPD (Floor 2)",
    department: "Cardiology",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-cardiology",
    description: "Specialist cardiology OPD consultation rooms 201–206.",
  },
  {
    checkpointId: "NEUROLOGY",
    name: "Neurology Department",
    department: "Neurology",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-neurology",
    description: "Brain, spine & nervous system diagnostic and consultation wing.",
  },
  {
    checkpointId: "NEUROLOGY_F2",
    name: "Neurology OPD (Floor 2)",
    department: "Neurology",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-neurology",
    description: "Neurology specialist consultation rooms 207–212.",
  },
  {
    checkpointId: "MRI",
    name: "MRI Diagnostic Suite",
    department: "Radiology",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-imaging-f2",
    description: "3 Tesla High-field Magnetic Resonance Imaging scanner suite.",
  },
  {
    checkpointId: "ICU",
    name: "Intensive Care Unit (ICU)",
    department: "Critical Care",
    floor: "F2",
    block: "B",
    nodeId: "n-F2-icu-f2",
    description: "24×7 multi-disciplinary intensive critical care unit.",
  },
  {
    checkpointId: "WAITING_F2",
    name: "Central Waiting Lounge — Floor 2",
    department: "Patient Amenities",
    floor: "F2",
    block: "A",
    nodeId: "n-F2-waiting-f2",
    description: "Air-conditioned patient lounge with appointment display screens.",
  },

  // Floor 3 — F3 (5 Checkpoints)
  {
    checkpointId: "LIFT_A_FLOOR_3",
    name: "Lift A Lobby — Floor 3",
    department: "Vertical Transport",
    floor: "F3",
    block: "A",
    nodeId: "n-F3-lift-a",
    description: "Block A primary elevator lobby on Floor 3.",
  },
  {
    checkpointId: "PEDIATRICS",
    name: "Pediatrics Department",
    department: "Pediatrics",
    floor: "F3",
    block: "B",
    nodeId: "n-F3-pediatrics",
    description: "Child health, immunization OPD & pediatric care unit.",
  },
  {
    checkpointId: "OBGYN",
    name: "Obstetrics & Gynaecology",
    department: "Obstetrics & Gynaecology",
    floor: "F3",
    block: "B",
    nodeId: "n-F3-maternity",
    description: "Maternity ward, prenatal scans & women's health center.",
  },
  {
    checkpointId: "SURGERY",
    name: "Surgery Department",
    department: "Surgery",
    floor: "F3",
    block: "A",
    nodeId: "n-F3-surgery",
    description: "General & laparoscopic surgical OPD adjacent to Operation Theatre.",
  },
  {
    checkpointId: "BLOOD_BANK",
    name: "Blood Bank & Donor Center",
    department: "Diagnostics",
    floor: "F3",
    block: "A",
    nodeId: "n-F3-bloodbank",
    description: "Blood component storage, cross-matching & donor processing unit.",
  },
];

/** Lookup Map by Checkpoint ID for O(1) retrieval */
export const CHECKPOINTS_MAP: Record<string, HospitalCheckpoint> = Object.fromEntries(
  HOSPITAL_CHECKPOINTS.map((cp) => [cp.checkpointId.toUpperCase(), cp]),
);

/**
 * Creates structured JSON QR Payload for a given checkpoint object.
 */
export function createCheckpointQRPayload(cp: HospitalCheckpoint): string {
  const payload: HospitalQRPayload = {
    type: "hospital_checkpoint",
    checkpointId: cp.checkpointId,
    name: cp.name,
    department: cp.department,
    floor: cp.floor,
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Validates any scanned QR text string or JSON object against the 30 checkpoints.
 */
export function validateHospitalQR(rawText: string): QRValidationResult {
  if (!rawText || typeof rawText !== "string") {
    return {
      valid: false,
      reason: "invalid_json",
      errorMessage: "Invalid Hospital QR Code",
    };
  }

  const trimmed = rawText.trim();
  let parsed: any = null;

  try {
    parsed = JSON.parse(trimmed);
  } catch {
    // Check if raw string is an exact checkpoint ID string as fallback
    const idUpper = trimmed.toUpperCase();
    if (CHECKPOINTS_MAP[idUpper]) {
      const cp = CHECKPOINTS_MAP[idUpper]!;
      const node = NODES.get(cp.nodeId);
      if (node) {
        return {
          valid: true,
          payload: {
            type: "hospital_checkpoint",
            checkpointId: cp.checkpointId,
            name: cp.name,
            department: cp.department,
            floor: cp.floor,
          },
          checkpoint: cp,
          node,
        };
      }
    }
    return {
      valid: false,
      reason: "invalid_json",
      errorMessage: "Invalid Hospital QR Code",
    };
  }

  if (!parsed || typeof parsed !== "object") {
    return {
      valid: false,
      reason: "not_hospital_qr",
      errorMessage: "Invalid Hospital QR Code",
    };
  }

  // Validate QR payload type
  if (parsed.type !== "hospital_checkpoint" && parsed.type !== "hospital_location") {
    return {
      valid: false,
      reason: "not_hospital_qr",
      errorMessage: "Invalid Hospital QR Code",
    };
  }

  // Support both checkpointId and locationId
  const rawId = (parsed.checkpointId || parsed.locationId || "").toString().trim().toUpperCase();

  if (!rawId) {
    return {
      valid: false,
      reason: "missing_fields",
      errorMessage: "Invalid Hospital QR Code",
    };
  }

  const checkpoint = CHECKPOINTS_MAP[rawId];
  if (!checkpoint) {
    return {
      valid: false,
      reason: "unknown_checkpoint",
      errorMessage: "Unknown Hospital Checkpoint",
    };
  }

  const node = NODES.get(checkpoint.nodeId);
  if (!node) {
    return {
      valid: false,
      reason: "unknown_checkpoint",
      errorMessage: "Unknown Hospital Checkpoint",
    };
  }

  return {
    valid: true,
    payload: {
      type: "hospital_checkpoint",
      checkpointId: checkpoint.checkpointId,
      name: checkpoint.name,
      department: checkpoint.department,
      floor: checkpoint.floor,
    },
    checkpoint,
    node,
  };
}

/** Helper getters */
export function getAllCheckpoints(): HospitalCheckpoint[] {
  return HOSPITAL_CHECKPOINTS;
}

export function getCheckpointById(id: string): HospitalCheckpoint | undefined {
  return CHECKPOINTS_MAP[id.toUpperCase()];
}
