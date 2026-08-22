import type { AppLanguage } from "./types";

export interface SemanticLocation {
  id: string;
  name: string;
  type: "department" | "facility" | "service" | "infrastructure" | "room" | "doctor";
  category: "medical_department" | "diagnostic" | "emergency" | "patient_facility" | "campus_infrastructure" | "doctor_office";
  specialty?: string;
  roomNumber?: string;
  floorId: string;
  block: string;
  nodeId: string;
  aliases: string[];
  services: string[];
  specialists?: string[];
  description?: string;
  accessible: boolean;
}

export interface ResolveResult {
  bestMatch: SemanticLocation | null;
  candidates: SemanticLocation[];
  confidence: number;
  isAmbiguous: boolean;
}

export const SEMANTIC_LOCATIONS: SemanticLocation[] = [
  // Medical Departments
  {
    id: "loc_cardiology",
    name: "Cardiology Department",
    type: "department",
    category: "medical_department",
    specialty: "cardiology",
    roomNumber: "201",
    floorId: "F2",
    block: "A",
    nodeId: "n-F2-cardiology",
    aliases: [
      "cardiology", "cardio", "cardiac", "heart department", "heart center",
      "कार्डियोलॉजी", "हृदय रोग विभाग", "कार्डियो", "हृदय विभाग",
      "கார்டியாலஜி", "இதயவியல் துறை", "இதய பிரிவு",
      "కార్డియాలజీ", "గుండె వైద్య విభాగం", "కార్డియాక్"
    ],
    services: ["ECG", "Echocardiography", "Angiography", "Heart Checkup", "Cardiac Consultation"],
    specialists: ["heart doctor", "cardiologist", "cardiac surgeon", "हृदय डॉक्टर", "இதய மருத்துவர்", "గుండె డాక్టర్"],
    description: "Comprehensive heart and cardiovascular medical care.",
    accessible: true,
  },
  {
    id: "loc_neurology",
    name: "Neurology Department",
    type: "department",
    category: "medical_department",
    specialty: "neurology",
    roomNumber: "204",
    floorId: "F2",
    block: "A",
    nodeId: "n-F2-neurology",
    aliases: [
      "neurology", "neuro", "neurological department", "brain department", "nerve center",
      "न्यूरोलॉजी", "तंत्रिका रोग विभाग", "न्यूरो",
      "நரம்பியல்", "நரம்பியல் துறை", "நரம்பு பிரிவு",
      "న్యూరాలజీ", "నరాల వైద్య విభాగం", "న్యూరో"
    ],
    services: ["EEG", "Nerve Conduction Study", "Stroke Care", "Brain Consultation"],
    specialists: ["neurologist", "brain doctor", "nerve specialist", "न्यूरोलॉजिस्ट", "நரம்பியல் மருத்துவர்", "నరాల డాక్టర్"],
    description: "Specialized care for brain, spine, and nervous system disorders.",
    accessible: true,
  },
  {
    id: "loc_orthopedics",
    name: "Orthopedics Department",
    type: "department",
    category: "medical_department",
    specialty: "orthopedics",
    roomNumber: "105",
    floorId: "F1",
    block: "A",
    nodeId: "n-F1-orthopedics",
    aliases: [
      "orthopedics", "ortho", "bone department", "joint center",
      "ऑर्थोपेडिक्स", "हड्डी रोग विभाग", "ऑर्थो",
      "ஆர்த்தோபெடிக்ஸ்", "எலும்பு சிகிச்சைத் துறை",
      "ఆర్థోపెడిక్స్", "ఎముకల వైద్య విభాగం"
    ],
    services: ["Fracture Care", "Joint Replacement", "Spine Consultation", "Bone Density Test"],
    specialists: ["orthopedic doctor", "bone doctor", "joint specialist", "हड्डी डॉक्टर", "எலும்பு மருத்துவர்", "ఎముకల డాక్టర్"],
    description: "Diagnosis and treatment of bone, joint, and muscle disorders.",
    accessible: true,
  },
  {
    id: "loc_pediatrics",
    name: "Pediatrics Department",
    type: "department",
    category: "medical_department",
    specialty: "pediatrics",
    roomNumber: "302",
    floorId: "F3",
    block: "A",
    nodeId: "n-F3-pediatrics",
    aliases: [
      "pediatrics", "peds", "children department", "child care",
      "पीडियाट्रिक्स", "बाल रोग विभाग",
      "பீடியாட்ரிக்ஸ்", "குழந்தைகள் நலத் துறை",
      "పీడియాట్రిక్స్", "పిల్లల వైద్య విభాగం"
    ],
    services: ["Vaccination", "Child Growth Tracking", "Pediatric OPD", "Child Emergency"],
    specialists: ["pediatrician", "children doctor", "child specialist", "बाल चिकित्सक", "குழந்தை மருத்துவர்", "పిల్లల డాక్టర్"],
    description: "Specialized healthcare services for infants, children, and adolescents.",
    accessible: true,
  },
  {
    id: "loc_radiology",
    name: "Radiology & Imaging Center",
    type: "facility",
    category: "diagnostic",
    specialty: "radiology",
    roomNumber: "110",
    floorId: "F1",
    block: "B",
    nodeId: "n-F1-radiology",
    aliases: [
      "radiology", "mri", "xray", "x-ray", "ct scan", "imaging", "scan center",
      "रेडियोलॉजी", "एमआरआई", "एक्स-रे", "सीटी स्कैन",
      "ரேடியோலஜி", "எம்ஆர்ஐ", "எக்ஸ்-ரே", "சிடி ஸ்கேன்",
      "ரேடியாலజీ", "ఎంఆర్ఐ", "ఎక్స్-రే", "సిటి స్కాన్"
    ],
    services: ["MRI Scan", "CT Scan", "Digital X-Ray", "Ultrasound", "Mammography"],
    specialists: ["radiologist", "imaging specialist", "रेडियोलॉजिस्ट", "ரேடியோலஜிஸ்ட்", "రేడియాలజిస్ట్"],
    description: "Advanced diagnostic imaging including MRI, CT, and X-Ray.",
    accessible: true,
  },
  {
    id: "loc_pathology",
    name: "Central Pathology Lab",
    type: "facility",
    category: "diagnostic",
    roomNumber: "108",
    floorId: "F1",
    block: "B",
    nodeId: "n-F1-pathology",
    aliases: [
      "pathology", "lab", "blood test", "laboratory", "blood sample", "sample collection",
      "पैथोलॉजी", "लैब", "ब्लड टेस्ट", "प्रयोगशाला",
      "பேத்தாலஜி", "லேப்", "ரத்தப் பரிசோதனை",
      "పాథాలజీ", "ల్యాబ్", "రక్త పరీక్ష"
    ],
    services: ["Blood Test", "Urine Analysis", "Biopsy", "CBC Test", "Thyroid Profile"],
    specialists: ["pathologist", "lab technician", "पैथोलॉजिस्ट", "பேத்தாலஜிஸ்ட்", "పాథాలజిస్ట్"],
    description: "Full-service diagnostic laboratory for blood and specimen testing.",
    accessible: true,
  },
  {
    id: "loc_surgery",
    name: "Operation Theatre & Surgery",
    type: "facility",
    category: "emergency",
    roomNumber: "305",
    floorId: "F3",
    block: "B",
    nodeId: "n-F3-surgery",
    aliases: [
      "operation theatre", "surgery room", "ot", "surgical suite", "operation room",
      "ऑपरेशन थिएटर", "सर्जरी रूम", "शल्य चिकित्सा कक्ष",
      "அறுவை சிகிச்சை அரங்கம்", "சர்ஜரி ரூம்",
      "ఆపరేషన్ థియేటర్", "సర్జరీ రూమ్"
    ],
    services: ["General Surgery", "Laparoscopic Surgery", "Cardiac Surgery", "Neuro Surgery"],
    specialists: ["surgeon", "anesthetist", "सर्जन", "அறுவை சிகிச்சை நிபுணர்", "సర్జన్"],
    description: "State-of-the-art sterile surgical suites for inpatient procedures.",
    accessible: true,
  },
  {
    id: "loc_pharmacy",
    name: "Main Hospital Pharmacy",
    type: "service",
    category: "patient_facility",
    roomNumber: "G08",
    floorId: "G",
    block: "B",
    nodeId: "n-G-pharmacy",
    aliases: [
      "pharmacy", "chemist", "medical store", "medicines", "drug store",
      "फार्मेसी", "मेडिकल स्टोर", "दवाइयां", "औषधालय",
      "பார்மசி", "மருந்தகம்", "மருந்துகள்",
      "ఫార్మసీ", "మందుల షాపు", "మందులు"
    ],
    services: ["Prescription Medicines", "OTC Drugs", "Surgical Supplies", "First Aid"],
    description: "24/7 in-house pharmacy stocking essential medicines and supplies.",
    accessible: true,
  },
  {
    id: "loc_emergency",
    name: "Emergency & Casualty Department",
    type: "facility",
    category: "emergency",
    roomNumber: "G01",
    floorId: "G",
    block: "E",
    nodeId: "n-G-emergency-entrance",
    aliases: [
      "emergency", "casualty", "trauma center", "icu emergency", "er",
      "इमरजेंसी", "आपातकालीन", "ट्रॉमा सेंटर",
      "அவசர சிகிச்சை", "அவசர பிரிவு",
      "అత్యవసర విభాగం", "ఎమర్జెన్సీ"
    ],
    services: ["24/7 Trauma Care", "Triage", "Critical Care", "Ambulance Care"],
    specialists: ["emergency physician", "trauma surgeon", "ईआर डॉक्टर", "அவசர மருத்துவர்"],
    description: "Immediate 24/7 critical care and trauma resuscitation unit.",
    accessible: true,
  },
  {
    id: "loc_main_entrance",
    name: "Main Hospital Entrance",
    type: "infrastructure",
    category: "campus_infrastructure",
    floorId: "G",
    block: "A",
    nodeId: "n-G-entrance-portal",
    aliases: [
      "main entrance", "hospital entrance", "gate", "front gate", "drop off area",
      "मुख्य प्रवेश द्वार", "गेट", "एंट्रेंस",
      "முதன்மை நுழைவாயில்", "நுழைவாயில்",
      "ప్రధాన ప్రవేశ ద్వారం", "ఎంట్రన్స్"
    ],
    services: ["Information Desk", "Wheelchair Assistance", "Drop Off"],
    accessible: true,
  },
  {
    id: "loc_parking",
    name: "Car Parking Lot (Area A)",
    type: "infrastructure",
    category: "campus_infrastructure",
    floorId: "G",
    block: "P",
    nodeId: "n-G-parking-a",
    aliases: [
      "parking", "car parking", "parking lot", "vehicle parking",
      "पार्किंग", "कार पार्किंग", "वाहन पार्किंग",
      "பார்க்கிங்", "கார் பார்க்கிங்",
      "పార్కింగ్", "కార్ పార్కింగ్"
    ],
    services: ["Visitor Parking", "Doctor Parking", "Valet Service"],
    accessible: true,
  },
  {
    id: "loc_accessible_parking",
    name: "Wheelchair Accessible Parking",
    type: "infrastructure",
    category: "campus_infrastructure",
    floorId: "G",
    block: "P",
    nodeId: "n-G-parking-disabled",
    aliases: [
      "accessible parking", "handicapped parking", "disabled parking", "wheelchair parking",
      "दिव्यांग पार्किंग", "व्हीलचेयर पार्किंग",
      "மாற்றுத்திறனாளி பார்க்கிங்",
      "దివ్యాంగుల పార్కింగ్"
    ],
    services: ["Priority Ramp Access", "Wheelchair Transfer Point"],
    accessible: true,
  },
  {
    id: "loc_reception",
    name: "Main Reception & Help Desk",
    type: "service",
    category: "patient_facility",
    roomNumber: "G02",
    floorId: "G",
    block: "A",
    nodeId: "n-G-reception",
    aliases: [
      "reception", "help desk", "helpdesk", "information counter", "registration",
      "रिसेप्शन", "सहायता केंद्र", "पूछताछ",
      "வரவேற்பறை", "உதவி மையம்",
      "రిసెప్షన్", "సహాయ కేంద్రం"
    ],
    services: ["Visitor Pass", "Patient Inquiry", "Appointment Registration"],
    accessible: true,
  },
  {
    id: "loc_doctor_arun",
    name: "Dr. Arun Kumar (Cardiology)",
    type: "doctor",
    category: "doctor_office",
    specialty: "cardiology",
    roomNumber: "201",
    floorId: "F2",
    block: "A",
    nodeId: "r-F2-cardio-201",
    aliases: [
      "dr arun kumar", "dr. arun kumar", "dr arun", "arun kumar",
      "डॉक्टर अरुण कुमार", "डॉक्टर अरुण",
      "டாக்டர் அருண் குமார்",
      "డాక్టర్ అరుణ్ కుమార్"
    ],
    services: ["Cardiology Consultation", "ECG Review"],
    specialists: ["cardiologist"],
    accessible: true,
  },
  {
    id: "loc_doctor_ananya",
    name: "Dr. Ananya Mehta (Neurology)",
    type: "doctor",
    category: "doctor_office",
    specialty: "neurology",
    roomNumber: "204",
    floorId: "F2",
    block: "A",
    nodeId: "r-F2-neurology-204",
    aliases: [
      "dr ananya mehta", "dr. ananya mehta", "dr mehta", "ananya mehta",
      "डॉक्टर अनन्या मेहता", "डॉक्टर मेहता",
      "டாக்டர் அனன்யா மேத்தா",
      "డాక్టర్ అనన్య మెహతా"
    ],
    services: ["Neuro OPD", "Brain & Spine Consultation"],
    specialists: ["neurologist"],
    accessible: true,
  },
];

export class LocationResolver {
  /** Clean and normalize user query across English, Hindi, Tamil, and Telugu */
  public static normalize(raw: string): string {
    let q = raw.toLowerCase().trim();
    const fillers = [
      /take me to the/gi, /take me to/gi, /go to/gi, /navigate to/gi, /where can i find/gi, /where is the/gi, /where is/gi,
      /show me the way to/gi, /i need to go to/gi, /how do i reach/gi, /where can i get/gi, /where can i see/gi, /how to reach/gi, /how to go to/gi,
      /कहाँ है/gi, /मुझे/gi, /ले चलिए/gi, /ले चलो/gi, /जाना है/gi, /रास्ता दिखाएं/gi, /विभाग/gi, /कैसे जाना है/gi, /कहाँ मिलेगा/gi,
      /என்னை/gi, /அழைத்துச் செல்லுங்கள்/gi, /எங்கே/gi, /செல்ல வேண்டும்/gi, /வழி காட்டும்/gi, /எப்படி செல்வது/gi, /எங்கே கிடைக்கும்/gi,
      /నన్ను/gi, /తీసుకెళ్లండి/gi, /ఎక్కడ/gi, /వెళ్లాలి/gi, /దారి చూపించు/gi, /ఎలా వెళ్లాలి/gi, /ఎక్కడ ఉంది/gi,
    ];
    for (const pattern of fillers) {
      q = q.replace(pattern, " ");
    }
    return q.replace(/[^\w\s\d\u0900-\u097F\u0B80-\u0BFF\u0C00-\u0C7F]/gi, " ").replace(/\s+/g, " ").trim();
  }

  /** Centralized Semantic Hospital Location Resolver */
  public static resolve(rawQuery: string, _lang: AppLanguage = "en"): ResolveResult {
    const query = this.normalize(rawQuery);
    const rawLower = rawQuery.toLowerCase().trim();

    if (!query && !rawLower) {
      return { bestMatch: null, candidates: [], confidence: 0, isAmbiguous: false };
    }

    const scored: { item: SemanticLocation; score: number }[] = SEMANTIC_LOCATIONS.map((loc) => {
      let score = 0;
      const name = loc.name.toLowerCase();
      const room = loc.roomNumber?.toLowerCase();
      const specialty = loc.specialty?.toLowerCase();

      // 1. Exact Match on Room Number (e.g. "204" or "room 204")
      if (room && (rawLower.includes(room) || query === room)) {
        score += 100;
      }

      // 2. Exact Match on Name or ID
      if (name === query || loc.id === query) {
        score += 95;
      } else if (name.includes(query)) {
        score += 75;
      }

      // 3. Alias Match (EN, HI, TA, TE)
      for (const alias of loc.aliases) {
        const a = alias.toLowerCase();
        if (a === query || rawLower.includes(a)) {
          score += 90;
          break;
        } else if (a.includes(query) || query.includes(a)) {
          score += 65;
          break;
        }
      }

      // 4. Services Match (e.g. "blood test" -> Lab, "mri" -> Radiology, "surgery" -> OT)
      for (const s of loc.services) {
        const serviceName = s.toLowerCase();
        if (rawLower.includes(serviceName) || query.includes(serviceName)) {
          score += 85;
          break;
        }
      }

      // 5. Specialists & Medical Terms Match
      if (loc.specialists) {
        for (const sp of loc.specialists) {
          const s = sp.toLowerCase();
          if (rawLower.includes(s) || query.includes(s)) {
            score += 85;
            break;
          }
        }
      }

      // 6. Specialty match
      if (specialty && (query.includes(specialty) || rawLower.includes(specialty))) {
        score += 80;
      }

      return { item: loc, score };
    });

    const matches = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score);

    if (matches.length === 0) {
      return { bestMatch: null, candidates: [], confidence: 0, isAmbiguous: false };
    }

    const top = matches[0]!;
    const candidates = matches.slice(0, 5).map((m) => m.item);
    const isAmbiguous = matches.length > 1 && matches[1]!.score >= top.score * 0.85;

    return {
      bestMatch: top.item,
      candidates,
      confidence: top.score,
      isAmbiguous,
    };
  }
}
