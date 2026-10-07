import type { AppLanguage } from "./types";

export interface Translations {
  appName: string;
  tagline: string;
  searchPlaceholder: string;
  voiceNavTitle: string;
  voiceNavDesc: string;
  startNav: string;
  stopNav: string;
  pauseNav: string;
  resumeNav: string;
  repeatInstruction: string;
  currentLocation: string;
  destination: string;
  nextStep: string;
  navigating: string;
  minutes: string;
  meters: string;
  steps: string;
  floors: string;
  stepFree: string;
  compareRoutes: string;
  fastestRoute: string;
  shortestRoute: string;
  wheelchairRoute: string;
  avoidStairs: string;
  preferLifts: string;
  elderlyFriendly: string;
  quickActions: string;
  nearestPharmacy: string;
  nearestWashroom: string;
  nearestExit: string;
  nearestHelpDesk: string;
  mainEntrance: string;
  carParking: string;
  accessibleParking: string;
  emergencyDept: string;
  accessibilitySettings: string;
  voiceNavToggle: string;
  highContrast: string;
  largeText: string;
  audioAnnouncements: string;
  languageSelect: string;
  speechNotSupported: string;
  listening: string;
  processing: string;
  speechResultPrefix: string;
  whereAmI: string;
  approachingTurn: string;
  arrivedAtDestination: string;
  takeLiftToFloor: string;
  takeStairsToFloor: string;
  
  // Voice Audio Responses
  navStarting: string;
  navStopped: string;
  navPaused: string;
  navResumed: string;
  navNotFound: string;
  navDistance: string;
  navWhereAmIResponse: string;
  scannedPositionAnnounce: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  en: {
    appName: "HavNav",
    tagline: "Indoor Hospital Navigation Map",
    searchPlaceholder: "Search departments, doctors, rooms, parking...",
    voiceNavTitle: "Voice Navigation Mode",
    voiceNavDesc: "Hands-free audio guidance for visually impaired users",
    startNav: "Start Navigation",
    stopNav: "Stop Navigation",
    pauseNav: "Pause",
    resumeNav: "Resume",
    repeatInstruction: "Repeat Audio",
    currentLocation: "Current Location",
    destination: "Destination",
    nextStep: "Next Direction",
    navigating: "Navigating",
    minutes: "min",
    meters: "m",
    steps: "steps",
    floors: "floors",
    stepFree: "Step-free",
    compareRoutes: "Compare Routes",
    fastestRoute: "Fastest route ⚡",
    shortestRoute: "Shortest distance 🚶",
    wheelchairRoute: "Wheelchair accessible ♿",
    avoidStairs: "Avoid stairs 🚫",
    preferLifts: "Prefer lifts 🛗",
    elderlyFriendly: "Elderly friendly 👴",
    quickActions: "Quick Actions",
    nearestPharmacy: "Nearest Pharmacy",
    nearestWashroom: "Nearest Washroom",
    nearestExit: "Nearest Exit",
    nearestHelpDesk: "Nearest Help Desk",
    mainEntrance: "Main Entrance",
    carParking: "Car Parking",
    accessibleParking: "Accessible Parking",
    emergencyDept: "Emergency Dept",
    accessibilitySettings: "Accessibility Options",
    voiceNavToggle: "Voice Navigation Mode",
    highContrast: "High Contrast UI",
    largeText: "Large Text Size",
    audioAnnouncements: "Spoken Audio Guidance",
    languageSelect: "Select Language",
    speechNotSupported: "Voice recognition is not supported in this browser. Please use search.",
    listening: "Listening...",
    processing: "Processing command...",
    speechResultPrefix: "Action: ",
    whereAmI: "You are currently at: ",
    approachingTurn: "Approaching turn in 5 meters",
    arrivedAtDestination: "You have arrived at your destination: ",
    takeLiftToFloor: "Take Lift to ",
    takeStairsToFloor: "Take Stairs to ",
    navStarting: "Starting navigation to {dest}.",
    navStopped: "Navigation stopped.",
    navPaused: "Navigation paused.",
    navResumed: "Resuming navigation.",
    navNotFound: "I couldn't find {dest} in this hospital. Please try searching by department, specialty, or service.",
    navDistance: "{dest} is {dist} meters away. Estimated time is {min} minutes.",
    navWhereAmIResponse: "You are currently at {name} on {floor}.",
    scannedPositionAnnounce: "You are currently at {name}.",
  },

  hi: {
    appName: "हव-नव",
    tagline: "अस्पताल इनडोर नेविगेशन मानचित्र",
    searchPlaceholder: "विभाग, डॉक्टर, कमरा, पार्किंग खोजें...",
    voiceNavTitle: "वॉयस नेविगेशन मोड",
    voiceNavDesc: "दृष्टिबाधित उपयोगकर्ताओं के लिए ऑडियो मार्गदर्शन",
    startNav: "नेविगेशन शुरू करें",
    stopNav: "नेविगेशन रोकें",
    pauseNav: "रोकें",
    resumeNav: "पुनः आरंभ करें",
    repeatInstruction: "फिर से सुनें",
    currentLocation: "वर्तमान स्थान",
    destination: "गंतव्य",
    nextStep: "अगला कदम",
    navigating: "नेविगेट कर रहे हैं",
    minutes: "मिनट",
    meters: "मीटर",
    steps: "कदम",
    floors: "मंजिल",
    stepFree: "सीढ़ी-मुक्त (सुगम)",
    compareRoutes: "मार्गों की तुलना करें",
    fastestRoute: "सबसे तेज़ मार्ग ⚡",
    shortestRoute: "सबसे छोटा मार्ग 🚶",
    wheelchairRoute: "व्हीलचेयर सुगम ♿",
    avoidStairs: "सीढ़ियों से बचें 🚫",
    preferLifts: "लिफ्ट का उपयोग करें 🛗",
    elderlyFriendly: "बुजुर्गों के लिए अनुकूल 👴",
    quickActions: "त्वरित कार्य",
    nearestPharmacy: "निकटतम मेडिकल स्टोर",
    nearestWashroom: "निकटतम शौचालय",
    nearestExit: "निकटतम निकास",
    nearestHelpDesk: "सहायता केंद्र",
    mainEntrance: "मुख्य प्रवेश द्वार",
    carParking: "कार पार्किंग",
    accessibleParking: "दिव्यांग पार्किंग",
    emergencyDept: "आपातकालीन विभाग",
    accessibilitySettings: "सुगम विकल्प",
    voiceNavToggle: "वॉयस नेविगेशन मोड",
    highContrast: "उच्च कंट्रास्ट UI",
    largeText: "बड़ा फ़ॉन्ट आकार",
    audioAnnouncements: "बोलकर मार्गदर्शन दें",
    languageSelect: "भाषा चुनें",
    speechNotSupported: "इस ब्राउज़र में वॉयस रिकग्निशन समर्थित नहीं है। कृपया खोज का उपयोग करें।",
    listening: "सुन रहे हैं...",
    processing: "कमांड संसाधित कर रहे हैं...",
    speechResultPrefix: "कार्रवाई: ",
    whereAmI: "आप वर्तमान में यहाँ हैं: ",
    approachingTurn: "5 मीटर में मोड़ आने वाला है",
    arrivedAtDestination: "आप अपने गंतव्य पर पहुँच गए हैं: ",
    takeLiftToFloor: "लिफ्ट से मंजिल ",
    takeStairsToFloor: "सीढ़ियों से मंजिल ",
    navStarting: "{dest} के लिए नेविगेशन शुरू हो रहा है।",
    navStopped: "नेविगेशन रोक दिया गया है।",
    navPaused: "नेविगेशन रोक दिया गया है।",
    navResumed: "नेविगेशन फिर से शुरू हो रहा है।",
    navNotFound: "मुझे अस्पताल में {dest} नहीं मिला। कृपया विभाग, विशेषज्ञता या चिकित्सा सेवा से खोजें।",
    navDistance: "{dest} {dist} मीटर दूर है। अनुमानित समय {min} मिनट है।",
    navWhereAmIResponse: "आप वर्तमान में {floor} पर {name} के पास हैं।",
    scannedPositionAnnounce: "आप अभी {name} पर हैं।",
  },

  ta: {
    appName: "ஹாவ்நாவ்",
    tagline: "மருத்துவமனை உள்வழி வழிசெலுத்தல்",
    searchPlaceholder: "துறை, மருத்துவர், அறை, பார்க்கிங் தேடுக...",
    voiceNavTitle: "குரல் வழிசெலுத்தல் பயன்முறை",
    voiceNavDesc: "பார்வையற்றோருக்கான ஒலி வழிகாட்டுதல்",
    startNav: "வழிசெலுத்தலைத் தொடங்கு",
    stopNav: "வழிசெலுத்தலை நிறுத்து",
    pauseNav: "நிறுத்து",
    resumeNav: "தொடர்",
    repeatInstruction: "மீண்டும் கேள்",
    currentLocation: "தற்போதைய இடம்",
    destination: "சேருமிடம்",
    nextStep: "அடுத்த திசை",
    navigating: "செல்கிறது",
    minutes: "நிமிடம்",
    meters: "மீட்டர்",
    steps: "அடிகள்",
    floors: "தளங்கள்",
    stepFree: "படி-இல்லாத பாதை",
    compareRoutes: "பாதைகளை ஒப்பிடு",
    fastestRoute: "வேகமான பாதை ⚡",
    shortestRoute: "குறைந்த தூரம் 🚶",
    wheelchairRoute: "சக்கர நாற்காலி பாதை ♿",
    avoidStairs: "படிகளைத் தவிர் 🚫",
    preferLifts: "மின் தூக்கியைப் பயன்படுத்து 🛗",
    elderlyFriendly: "முதியோருக்கான பாதை 👴",
    quickActions: "விரைவுச் செயல்கள்",
    nearestPharmacy: "அருகிலுள்ள மருதகம்",
    nearestWashroom: "அருகிலுள்ள கழிப்பறை",
    nearestExit: "அருகிலுள்ள வெளியேறும் வழி",
    nearestHelpDesk: "உதவி மையம்",
    mainEntrance: "முதன்மை நுழைவாயில்",
    carParking: "கார் பார்க்கிங்",
    accessibleParking: "மாற்றுத்திறனாளி பார்க்கிங்",
    emergencyDept: "அவசர சிகிச்சைப் பிரிவு",
    accessibilitySettings: "அணுகல் அமைப்புகள்",
    voiceNavToggle: "குரல் வழிகாட்டுதல்",
    highContrast: "உயர் மாறுபாடு UI",
    largeText: "பெரிய எழுத்து அளவு",
    audioAnnouncements: "ஒலி அறிவிப்புகள்",
    languageSelect: "மொழியைத் தேர்ந்தெடு",
    speechNotSupported: "இந்த உலாவியில் குரல் தேடல் ஆதரிக்கப்படவில்லை. தேடலைப் பயன்படுத்தவும்.",
    listening: "கேட்கிறது...",
    processing: "செயலாக்கப்படுகிறது...",
    speechResultPrefix: "செயல்: ",
    whereAmI: "நீங்கள் தற்போது இங்கே உள்ளீர்கள்: ",
    approachingTurn: "5 மீட்டரில் திருப்பம் வருகிறது",
    arrivedAtDestination: "நீங்கள் இலக்கை அடைந்துவிட்டீர்கள்: ",
    takeLiftToFloor: "மின் தூக்கி மூலம் தளம் ",
    takeStairsToFloor: "படிகள் மூலம் தளம் ",
    navStarting: "{dest}க்கான வழிசெலுத்தல் தொடங்குகிறது.",
    navStopped: "வழிசெலுத்தல் நிறுத்தப்பட்டது.",
    navPaused: "வழிசெலுத்தல் இடைநிறுத்தப்பட்டது.",
    navResumed: "வழிசெலுத்தல் தொடர்கிறது.",
    navNotFound: "மருத்துவமனையில் {dest} கிடைக்கவில்லை. துறை பெயர் அல்லது மருத்துவ சேவை மூலம் முயற்சிக்கவும்.",
    navDistance: "{dest} {dist} மீட்டர் தொலைவில் உள்ளது. நேரம் {min} நிமிடங்கள்.",
    navWhereAmIResponse: "நீங்கள் தற்போது {floor}இல் {name} அருகில் உள்ளீர்கள்.",
    scannedPositionAnnounce: "நீங்கள் தற்போது {name}இல் இருக்கிறீர்கள்.",
  },

  te: {
    appName: "హావ్‌నావ్",
    tagline: "ఆసుపత్రి ఇండోర్ నావిగేషన్ మ్యాప్",
    searchPlaceholder: "విభాగం, డాక్టర్, గది, పార్కింగ్ వెతకండి...",
    voiceNavTitle: "వాయిస్ నావిగేషన్ మోడ్",
    voiceNavDesc: "దృష్టి లోపం ఉన్నవారి కోసం ఆడియో మార్గదర్శకం",
    startNav: "నావిగేషన్ ప్రారంభించు",
    stopNav: "నావిగేషన్ ఆపు",
    pauseNav: "ఆపు",
    resumeNav: "కొనసాగించు",
    repeatInstruction: "మళ్లీ వినండి",
    currentLocation: "ప్రస్తుత ప్రదేశం",
    destination: "గమ్యస్థానం",
    nextStep: "తరువాతి దిశ",
    navigating: "నావిగేట్ చేస్తోంది",
    minutes: "నిమిషాలు",
    meters: "మీటర్లు",
    steps: "అడుగులు",
    floors: "అస్తులు",
    stepFree: "మెట్లు లేని దారి",
    compareRoutes: "మార్గాలను పోల్చండి",
    fastestRoute: "వేగవంతమైన మార్గం ⚡",
    shortestRoute: "తక్కువ దూరం 🚶",
    wheelchairRoute: "వీల్‌చైర్ అందుబాటు ♿",
    avoidStairs: "మెట్లను నివారించండి 🚫",
    preferLifts: "లిఫ్ట్ ఉపయోగించండి 🛗",
    elderlyFriendly: "వృద్ధులకు అనుకూలం 👴",
    quickActions: "త్వరిత చర్యలు",
    nearestPharmacy: "సమీప ఫార్మసీ",
    nearestWashroom: "సమీప శౌచాలయం",
    nearestExit: "సమీప నిష్క్రమణ",
    nearestHelpDesk: "సహాయ కేంద్రం",
    mainEntrance: "ప్రధాన ప్రవేశ ద్వారం",
    carParking: "కార్ పార్కింగ్",
    accessibleParking: "దివ్యాంగుల పార్కింగ్",
    emergencyDept: "అత్యవసర విభాగం",
    accessibilitySettings: "సౌలభ్య ఎంపికలు",
    voiceNavToggle: "వాయిస్ నావిగేషన్",
    highContrast: "హై కాంట్రాస్ట్ UI",
    largeText: "పెద్ద అక్షరాల పరిమాణం",
    audioAnnouncements: "ఆడియో మార్గదర్శకం",
    languageSelect: "భాషను ఎంచుకోండి",
    speechNotSupported: "ఈ బ్రౌజర్‌లో వాయిస్ గుర్తింపు మద్దతు లేదు. దయచేసి శోధనను ఉపయోగించండి.",
    listening: "వింటోంది...",
    processing: "ప్రాసెస్ చేస్తోంది...",
    speechResultPrefix: "చర్య: ",
    whereAmI: "మీరు ప్రస్తుతం ఇక్కడ ఉన్నారు: ",
    approachingTurn: "5 మీటర్లలో మలుపు రాబోతోంది",
    arrivedAtDestination: "మీరు మీ గమ్యస్థానానికి చేరుకున్నారు: ",
    takeLiftToFloor: "లిఫ్ట్ ద్వారా అంతస్తు ",
    takeStairsToFloor: "మెట్ల ద్వారా అంతస్తు ",
    navStarting: "{dest}కి నావిగేషన్ ప్రారంభమవుతోంది.",
    navStopped: "నావిగేషన్ ఆపివేయబడింది.",
    navPaused: "నావిగేషన్ నిలిపివేయబడింది.",
    navResumed: "నావిగేషన్ కొనసాగుతోంది.",
    navNotFound: "ఆసుపత్రిలో {dest} కనుగొనబడలేదు. దయచేసి విభాగం పేరు లేదా వైద్య సేవ ద్వారా వెతకండి.",
    navDistance: "{dest} {dist} మీటర్ల దూరంలో ఉంది. సమయం {min} నిమిషాలు.",
    navWhereAmIResponse: "మీరు ప్రస్తుతం {floor}లో {name} దగ్గర ఉన్నారు.",
    scannedPositionAnnounce: "మీరు ప్రస్తుతం {name} వద్ద ఉన్నారు.",
  },
};

export function getTranslation(lang: AppLanguage): Translations {
  return TRANSLATIONS[lang] ?? TRANSLATIONS.en;
}

export function formatStepSpeech(text: string, lang: AppLanguage): string {
  if (!text) return "";
  if (lang === "en") return text;

  let translated = text;

  // Extract common numbers and names
  const distMatch = text.match(/walk straight for\s+(\d+)\s*m/i);
  const distM = distMatch ? distMatch[1] : null;

  const liftMatch = text.match(/take (lift\s*[a-z0-9]+) to (.*)/i);
  const stairsMatch = text.match(/take (stairs\s*[a-z0-9]+) to (.*)/i);
  const arriveMatch = text.match(/arrive at\s+(.*?)(?:\s*·\s*(.*))?$/i);
  const startMatch = text.match(/start at\s+(.*?)(?:\s*·\s*(.*))?$/i);

  if (lang === "hi") {
    if (distM) return `${distM} मीटर सीधे चलें`;
    if (/turn left/i.test(text)) return "बाएं मुड़ें";
    if (/turn right/i.test(text)) return "दाएं मुड़ें";
    if (liftMatch) return `${liftMatch[1]} से ${liftMatch[2]} पर जाएं`;
    if (stairsMatch) return `${stairsMatch[1]} से ${stairsMatch[2]} पर जाएं`;
    if (arriveMatch) return `आप ${arriveMatch[1]} पर पहुँच गए हैं`;
    if (startMatch) return `${startMatch[1]} से शुरू करें`;
  } else if (lang === "ta") {
    if (distM) return `${distM} மீட்டர் நேராக செல்லுங்கள்`;
    if (/turn left/i.test(text)) return "இடதுபுறம் திரும்புங்கள்";
    if (/turn right/i.test(text)) return "வலதுபுறம் திரும்புங்கள்";
    if (liftMatch) return `${liftMatch[1]} பயன்படுத்தி ${liftMatch[2]}க்கு செல்லுங்கள்`;
    if (stairsMatch) return `${stairsMatch[1]} பயன்படுத்தி ${stairsMatch[2]}க்கு செல்லுங்கள்`;
    if (arriveMatch) return `நீங்கள் ${arriveMatch[1]} ஐ அடைந்துவிட்டீர்கள்`;
    if (startMatch) return `${startMatch[1]} இருந்து தொடங்குங்கள்`;
  } else if (lang === "te") {
    if (distM) return `${distM} మీటర్లు నేరుగా వెళ్లండి`;
    if (/turn left/i.test(text)) return "ఎడమవైపుకు తిరగండి";
    if (/turn right/i.test(text)) return "కుడివైపుకు తిరగండి";
    if (liftMatch) return `${liftMatch[1]} ద్వారా ${liftMatch[2]}కి వెళ్లండి`;
    if (stairsMatch) return `${stairsMatch[1]} ద్వారా ${stairsMatch[2]}కి వెళ్లండి`;
    if (arriveMatch) return `మీరు ${arriveMatch[1]}కి చేరుకున్నారు`;
    if (startMatch) return `${startMatch[1]} నుండి ప్రారంభించండి`;
  }

  return translated;
}

