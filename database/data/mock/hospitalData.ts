import { Hospital, Department, Doctor, Room, Facility } from '../../../shared/types/domain';

export const MOCK_HOSPITAL: Hospital = {
  id: 'hosp-01',
  name: 'Saveetha Multi-Specialty Hospital',
  code: 'SMSH',
  address: 'Saveetha Nagar, Poonamallee High Road, Chennai, Tamil Nadu',
  phone: '+91 44 2681 1000',
  emergencyContact: '+91 44 2681 9999',
  blocks: [
    {
      id: 'block-main',
      hospitalId: 'hosp-01',
      name: 'Main Block',
      floors: [
        { id: 'floor-g', blockId: 'block-main', floorNumber: 0, code: 'G', name: 'Ground Floor', baseY: 0 },
        { id: 'floor-1', blockId: 'block-main', floorNumber: 1, code: '1', name: 'Floor 1', baseY: 4.4 },
        { id: 'floor-2', blockId: 'block-main', floorNumber: 2, code: '2', name: 'Floor 2', baseY: 8.8 }
      ]
    }
  ]
};

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'dept-emergency', name: 'Casualty & Emergency Trauma', code: 'EMG', floorId: 'floor-g', description: '24/7 Acute Trauma, Resuscitation & Observation Bays', phoneExtension: '101' },
  { id: 'dept-radiology', name: 'Radiology & Diagnostics', code: 'RAD', floorId: 'floor-g', description: 'MRI, CT Scan, X-Ray & Ultrasound Diagnostics', phoneExtension: '102' },
  { id: 'dept-pathology', name: 'Pathology & Blood Bank', code: 'PATH', floorId: 'floor-g', description: 'Advanced Diagnostic Pathology & Hematology Labs', phoneExtension: '103' },
  { id: 'dept-cardio', name: 'Cardiology & Heart Care', code: 'CARD', floorId: 'floor-1', description: 'Comprehensive Cardiac Care & Outpatient Consultations', phoneExtension: '201' },
  { id: 'dept-neuro', name: 'Neurology & Brain Sciences', code: 'NEURO', floorId: 'floor-1', description: 'Brain & Spine Diagnostic Care', phoneExtension: '202' },
  { id: 'dept-ortho', name: 'Orthopedics & Joint Care', code: 'ORTHO', floorId: 'floor-1', description: 'Bone, Joint & Trauma Surgical Consultation', phoneExtension: '203' },
  { id: 'dept-derma', name: 'Dermatology & Skin Care', code: 'DERM', floorId: 'floor-1', description: 'Outpatient Dermatology & Skin Procedures', phoneExtension: '204' },
  { id: 'dept-peds', name: 'Pediatrics & Child Health', code: 'PEDS', floorId: 'floor-2', description: 'Pediatric Care & Child Wellness Clinic', phoneExtension: '301' },
  { id: 'dept-surgery', name: 'General & Laparoscopic Surgery', code: 'SURG', floorId: 'floor-2', description: 'Surgical Consultations & Pre-Op Assessment', phoneExtension: '302' },
  { id: 'dept-gynae', name: 'Gynecology & Women Health', code: 'GYN', floorId: 'floor-2', description: 'Maternal Care & Gynecological Services', phoneExtension: '303' },
  { id: 'dept-onco', name: 'Oncology & Cancer Care', code: 'ONCO', floorId: 'floor-2', description: 'Cancer Care & Oncology Consultations', phoneExtension: '304' },
  { id: 'dept-icu', name: 'Intensive Care Unit (ICU)', code: 'ICU', floorId: 'floor-2', description: 'Critical Care & Neonatal Intensive Care', phoneExtension: '309' }
];

export const MOCK_DOCTORS: Doctor[] = [
  { id: 'doc-sharma', name: 'Dr. Rajesh Sharma', specialty: 'General Medicine', departmentId: 'dept-emergency', roomId: 'room-g-opd-101', experienceYears: 14, availableHours: '09:00 AM - 01:00 PM', fee: '₹500', status: 'Available' },
  { id: 'doc-mehta', name: 'Dr. Suresh Mehta', specialty: 'Casualty & Triage', departmentId: 'dept-emergency', roomId: 'room-g-opd-102', experienceYears: 12, availableHours: '24 Hours Emergency', fee: '₹600', status: 'On Duty' },
  { id: 'doc-v-rajesh', name: 'Dr. V. Rajesh', specialty: 'Cardiology', departmentId: 'dept-cardio', roomId: 'room-1-opd-201', experienceYears: 18, availableHours: '10:00 AM - 02:00 PM', fee: '₹800', status: 'Available' },
  { id: 'doc-priya', name: 'Dr. Priya Nair', specialty: 'Neurology', departmentId: 'dept-neuro', roomId: 'room-1-opd-202', experienceYears: 15, availableHours: '11:00 AM - 03:00 PM', fee: '₹850', status: 'In Consultation' },
  { id: 'doc-kapoor', name: 'Dr. Amit Kapoor', specialty: 'Orthopedics', departmentId: 'dept-ortho', roomId: 'room-1-opd-203', experienceYears: 16, availableHours: '09:30 AM - 01:30 PM', fee: '₹750', status: 'Available' },
  { id: 'doc-sneha', name: 'Dr. Sneha Roy', specialty: 'Dermatology', departmentId: 'dept-derma', roomId: 'room-1-opd-204', experienceYears: 10, availableHours: '02:00 PM - 06:00 PM', fee: '₹650', status: 'Available' },
  { id: 'doc-ananya', name: 'Dr. Ananya Das', specialty: 'Pediatrics', departmentId: 'dept-peds', roomId: 'room-2-opd-301', experienceYears: 11, availableHours: '10:00 AM - 01:00 PM', fee: '₹700', status: 'Available' },
  { id: 'doc-vikram', name: 'Dr. Vikram Sethi', specialty: 'General Surgery', departmentId: 'dept-surgery', roomId: 'room-2-opd-302', experienceYears: 20, availableHours: '11:30 AM - 03:30 PM', fee: '₹900', status: 'In Surgery' },
  { id: 'doc-kavita', name: 'Dr. Kavita Rao', specialty: 'Gynecology', departmentId: 'dept-gynae', roomId: 'room-2-opd-303', experienceYears: 16, availableHours: '09:00 AM - 01:00 PM', fee: '₹750', status: 'Available' },
  { id: 'doc-suresh', name: 'Dr. Suresh Iyer', specialty: 'Oncology', departmentId: 'dept-onco', roomId: 'room-2-opd-304', experienceYears: 22, availableHours: '02:00 PM - 05:00 PM', fee: '₹1000', status: 'Available' }
];

export const MOCK_ROOMS: Room[] = [
  // Ground Floor Rooms
  { id: 'room-g-reception', code: 'REC-G', name: 'Main Reception & Info Desk', departmentId: 'dept-radiology', floorId: 'floor-g', type: 'consultation', nodeRefId: 'G-main-reception' },
  { id: 'room-g-pharmacy', code: 'PHARM-G', name: 'Central 24/7 Pharmacy', floorId: 'floor-g', type: 'utility', nodeRefId: 'G-pharmacy' },
  { id: 'room-g-radiology', code: 'RAD-101', name: 'Radiology & X-Ray Diagnostics', departmentId: 'dept-radiology', floorId: 'floor-g', type: 'lab', nodeRefId: 'G-radiology-x-ray' },
  { id: 'room-g-pathology', code: 'LAB-101', name: 'Pathology Lab', departmentId: 'dept-pathology', floorId: 'floor-g', type: 'lab', nodeRefId: 'G-pathology-lab' },
  { id: 'room-g-opd-101', code: 'OPD-101', name: 'OPD 101 — Dr. Sharma', departmentId: 'dept-emergency', floorId: 'floor-g', type: 'consultation', nodeRefId: 'G-opd-101-dr-sharma' },
  { id: 'room-g-opd-102', code: 'OPD-102', name: 'OPD 102 — Dr. Mehta', departmentId: 'dept-emergency', floorId: 'floor-g', type: 'consultation', nodeRefId: 'G-opd-102-dr-mehta' },
  { id: 'room-g-emg-1', code: 'EMG-1', name: 'Emergency Ward 1 (Trauma Bay)', departmentId: 'dept-emergency', floorId: 'floor-g', type: 'emergency', roomInfo: { bedType: 'Trauma Bay Bed', beds: 8, amenities: 'Ventilators, Resuscitation Monitor' }, nodeRefId: 'G-emergency-ward-1' },
  { id: 'room-g-emg-2', code: 'EMG-2', name: 'Emergency Ward 2 (Observation)', departmentId: 'dept-emergency', floorId: 'floor-g', type: 'emergency', roomInfo: { bedType: 'Observation Bed', beds: 6, amenities: 'Oxygen Line, Cardiac Monitor' }, nodeRefId: 'G-emergency-ward-2' },
  { id: 'room-g-cafe', code: 'CAF-G', name: 'Cafeteria & Visitor Lounge', floorId: 'floor-g', type: 'utility', nodeRefId: 'G-cafeteria-lounge' },

  // Floor 1 Rooms
  { id: 'room-1-opd-201', code: 'OPD-201', name: 'OPD 201 — Dr. Rajesh (Cardiology)', departmentId: 'dept-cardio', floorId: 'floor-1', type: 'consultation', nodeRefId: '1-opd-201-dr-rajesh' },
  { id: 'room-1-opd-202', code: 'OPD-202', name: 'OPD 202 — Dr. Priya (Neurology)', departmentId: 'dept-neuro', floorId: 'floor-1', type: 'consultation', nodeRefId: '1-opd-202-dr-priya' },
  { id: 'room-1-opd-203', code: 'OPD-203', name: 'OPD 203 — Dr. Kapoor (Orthopedics)', departmentId: 'dept-ortho', floorId: 'floor-1', type: 'consultation', nodeRefId: '1-opd-203-dr-kapoor' },
  { id: 'room-1-opd-204', code: 'OPD-204', name: 'OPD 204 — Dr. Sneha (Dermatology)', departmentId: 'dept-derma', floorId: 'floor-1', type: 'consultation', nodeRefId: '1-opd-204-dr-sneha' },
  { id: 'room-1-nurse', code: 'NS-1', name: 'Nurses Station 1', floorId: 'floor-1', type: 'utility', nodeRefId: '1-nurses-station-1' },
  { id: 'room-1-dialysis', code: 'DIAL-1', name: 'Dialysis Unit', floorId: 'floor-1', type: 'lab', nodeRefId: '1-dialysis-unit' },
  { id: 'room-1-ward-a', code: 'WARD-1A', name: 'General Patient Ward A', floorId: 'floor-1', type: 'ward', roomInfo: { bedType: 'Semi-Private Bed', beds: 6, amenities: 'Central Oxygen, TV' }, nodeRefId: '1-general-patient-ward-a' },
  { id: 'room-1-deluxe-201', code: 'SUITE-201', name: 'Deluxe Suite 201', floorId: 'floor-1', type: 'ward', roomInfo: { bedType: 'Private Deluxe Suite', beds: 1, amenities: 'Electric Bed, Sofa, Smart TV, Recliner' }, nodeRefId: '1-deluxe-suite-201' },

  // Floor 2 Rooms
  { id: 'room-2-opd-301', code: 'OPD-301', name: 'OPD 301 — Dr. Ananya (Pediatrics)', departmentId: 'dept-peds', floorId: 'floor-2', type: 'consultation', nodeRefId: '2-opd-301-dr-ananya' },
  { id: 'room-2-opd-302', code: 'OPD-302', name: 'OPD 302 — Dr. Vikram (Surgery)', departmentId: 'dept-surgery', floorId: 'floor-2', type: 'consultation', nodeRefId: '2-opd-302-dr-vikram' },
  { id: 'room-2-opd-303', code: 'OPD-303', name: 'OPD 303 — Dr. Kavita (Gynecology)', departmentId: 'dept-gynae', floorId: 'floor-2', type: 'consultation', nodeRefId: '2-opd-303-dr-kavita' },
  { id: 'room-2-opd-304', code: 'OPD-304', name: 'OPD 304 — Dr. Suresh (Oncology)', departmentId: 'dept-onco', floorId: 'floor-2', type: 'consultation', nodeRefId: '2-opd-304-dr-suresh' },
  { id: 'room-2-icu', code: 'ICU-1', name: 'ICU Beds 1-4', departmentId: 'dept-icu', floorId: 'floor-2', type: 'icu', roomInfo: { bedType: 'ICU Ventilator Bed', beds: 4, amenities: 'Multi-para Monitors, Defibrillator, Ventilator' }, nodeRefId: '2-icu-beds-1-4' },
  { id: 'room-2-nicu', code: 'NICU-1', name: 'NICU Care Unit', departmentId: 'dept-icu', floorId: 'floor-2', type: 'icu', roomInfo: { bedType: 'Neonatal Incubator', beds: 4, amenities: 'Phototherapy, Incubator' }, nodeRefId: '2-nicu-care-unit' },
  { id: 'room-2-ot1', code: 'OT-1', name: 'Operation Theatre 1 (Modular Cardiac)', departmentId: 'dept-surgery', floorId: 'floor-2', type: 'ot', nodeRefId: '2-operation-theatre-1-ot-1' },
  { id: 'room-2-ot2', code: 'OT-2', name: 'Operation Theatre 2 (General Surgical)', departmentId: 'dept-surgery', floorId: 'floor-2', type: 'ot', nodeRefId: '2-operation-theatre-2-ot-2' }
];

export const MOCK_FACILITIES: Facility[] = [
  { id: 'fac-lift-g', name: 'Main Elevator Lift (Ground)', category: 'elevator', floorId: 'floor-g', nodeRefId: 'G-main-elevator-lift', description: 'Wheelchair-accessible elevator serving all floors' },
  { id: 'fac-stairs-g', name: 'Main Stairwell (Ground)', category: 'stairs', floorId: 'floor-g', nodeRefId: 'G-main-stairwell' },
  { id: 'fac-entrance-g', name: 'Main Hospital Entrance', category: 'reception', floorId: 'floor-g', nodeRefId: 'G-main-entrance-gate' },
  { id: 'fac-exit-g', name: 'Emergency Exit (Ground)', category: 'parking', floorId: 'floor-g', nodeRefId: 'G-emergency-exit' },
  
  { id: 'fac-lift-1', name: 'Main Elevator Lift (Floor 1)', category: 'elevator', floorId: 'floor-1', nodeRefId: '1-main-elevator-lift' },
  { id: 'fac-stairs-1', name: 'Main Stairwell (Floor 1)', category: 'stairs', floorId: 'floor-1', nodeRefId: '1-main-stairwell' },

  { id: 'fac-lift-2', name: 'Main Elevator Lift (Floor 2)', category: 'elevator', floorId: 'floor-2', nodeRefId: '2-main-elevator-lift' },
  { id: 'fac-stairs-2', name: 'Main Stairwell (Floor 2)', category: 'stairs', floorId: 'floor-2', nodeRefId: '2-main-stairwell' }
];
