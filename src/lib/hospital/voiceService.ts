import type { AppLanguage, QuickActionTarget, RoutePreference } from "./types";
import { searchHospital } from "./data";
import { LocationResolver } from "./locationResolver";

const LANG_BCP47: Record<AppLanguage, string> = {
  en: "en-IN",
  hi: "hi-IN",
  ta: "ta-IN",
  te: "te-IN",
};

/** Multilingual Spoken Alias Resolution Map */
const MULTILINGUAL_ALIASES: Record<string, string> = {
  // English aliases
  cardio: "Cardiology",
  cardiology: "Cardiology",
  "cardiology department": "Cardiology",
  neuro: "Neurology",
  neurology: "Neurology",
  ortho: "Orthopedics",
  orthopedics: "Orthopedics",
  peds: "Pediatrics",
  pediatrics: "Pediatrics",
  radio: "Radiology",
  radiology: "Radiology",
  xray: "Radiology",
  "x-ray": "Radiology",
  mri: "Radiology",
  ct: "Radiology",
  pathology: "Central Pathology Lab",
  lab: "Central Pathology Lab",
  laboratory: "Central Pathology Lab",
  reception: "Main Reception & Registration",
  helpdesk: "Main Reception & Registration",
  pharmacy: "Pharmacy",
  medical: "Pharmacy",
  chemist: "Pharmacy",
  washroom: "Restroom / Washroom",
  toilet: "Restroom / Washroom",
  restroom: "Restroom / Washroom",
  entrance: "Main Entrance",
  "main entrance": "Main Entrance",
  parking: "Car Parking Lot (Area A)",
  "car parking": "Car Parking Lot (Area A)",
  "accessible parking": "Wheelchair Accessible Parking",
  emergency: "Emergency Department",
  casualty: "Emergency Department",
  "dr. kumar": "Dr. Arun Kumar",
  "dr. arun kumar": "Dr. Arun Kumar",
  "dr kumar": "Dr. Arun Kumar",
  "kumar": "Dr. Arun Kumar",
  "dr. mehta": "Dr. Ananya Mehta",
  "dr. sharma": "Dr. Rajesh Sharma",
  "dr. reddy": "Dr. Priya Reddy",

  // Hindi aliases
  "कार्डियोलॉजी": "Cardiology",
  "कार्डियो": "Cardiology",
  "न्यूरोलॉजी": "Neurology",
  "ऑर्थोपेडिक्स": "Orthopedics",
  "बाल रोग": "Pediatrics",
  "रेडियोलॉजी": "Radiology",
  "एक्सरे": "Radiology",
  "लैब": "Central Pathology Lab",
  "मेडिकल": "Pharmacy",
  "दवाखाना": "Pharmacy",
  "शौचालय": "Restroom / Washroom",
  "मुख्य प्रवेश": "Main Entrance",
  "प्रवेश": "Main Entrance",
  "पार्किंग": "Car Parking Lot (Area A)",
  "दिव्यांग पार्किंग": "Wheelchair Accessible Parking",
  "आपातकालीन": "Emergency Department",
  "डॉक्टर कुमार": "Dr. Arun Kumar",

  // Tamil aliases
  "கார்டியாலஜி": "Cardiology",
  "நியூரோலஜி": "Neurology",
  "ஆர்த்தோபெடிக்ஸ்": "Orthopedics",
  "குழந்தைகள் நலன்": "Pediatrics",
  "ரேடியோலஜி": "Radiology",
  "லேப்": "Central Pathology Lab",
  "மருந்தகம்": "Pharmacy",
  "கழிப்பறை": "Restroom / Washroom",
  "நுழைவாயில்": "Main Entrance",
  "பார்க்கிங்": "Car Parking Lot (Area A)",
  "அவசர சிகிச்சை": "Emergency Department",
  "டாக்டர் குமார்": "Dr. Arun Kumar",

  // Telugu aliases
  "కార్డియాలజీ": "Cardiology",
  "న్యూరాలజీ": "Neurology",
  "ఆర్థోపెడిక్స్": "Orthopedics",
  "పిల్లల వైద్యం": "Pediatrics",
  "రేడియాలజీ": "Radiology",
  "ల్యాబ్": "Central Pathology Lab",
  "ఫార్మసీ": "Pharmacy",
  "శౌచాలయం": "Restroom / Washroom",
  "ప్రవేశం": "Main Entrance",
  "పార్కింగ్": "Car Parking Lot (Area A)",
  "అత్యవసర విభాగం": "Emergency Department",
  "డాక్టర్ కుమార్": "Dr. Arun Kumar",
};

export class VoiceService {
  private static synth: SpeechSynthesis | null = typeof window !== "undefined" ? window.speechSynthesis : null;
  private static activeUtterance: SpeechSynthesisUtterance | null = null;
  private static recognition: any = null;

  public static speak(
    text: string,
    lang: AppLanguage = "en",
    onEnd?: () => void,
    rate = 0.95,
  ): void {
    if (!this.synth) {
      onEnd?.();
      return;
    }
    try {
      this.stopSpeech();

      const utterance = new SpeechSynthesisUtterance(text);
      const targetBcp47 = LANG_BCP47[lang] ?? "en-IN";
      utterance.lang = targetBcp47;
      utterance.rate = rate;
      utterance.pitch = 1.0;

      // Try finding exact matching voice for requested language
      const voices = this.synth.getVoices() || [];
      const matchedVoice = voices.find(
        (v) => v.lang.startsWith(targetBcp47.split("-")[0]!) || v.lang.toLowerCase().includes(lang),
      );
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onend = () => {
        this.activeUtterance = null;
        onEnd?.();
      };
      utterance.onerror = (e) => {
        console.warn("Speech error caught safely:", e);
        this.activeUtterance = null;
        onEnd?.();
      };

      this.activeUtterance = utterance;
      this.synth.speak(utterance);
    } catch (e) {
      console.warn("SpeechSynthesis error caught safely:", e);
      onEnd?.();
    }
  }

  public static isSpeaking(): boolean {
    return !!(this.synth && (this.synth.speaking || this.activeUtterance !== null));
  }

  public static stopSpeech(): void {
    if (this.synth) {
      this.synth.cancel();
      this.activeUtterance = null;
    }
  }

  public static pauseSpeech(): void {
    if (this.synth && this.synth.speaking) {
      this.synth.pause();
    }
  }

  public static resumeSpeech(): void {
    if (this.synth && this.synth.paused) {
      this.synth.resume();
    }
  }

  public static isSupportedSTT(): boolean {
    if (typeof window === "undefined") return false;
    return !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
  }

  public static startListening(
    lang: AppLanguage,
    onResult: (transcript: string) => void,
    onError?: (error: string) => void,
    onEnd?: () => void,
  ): void {
    if (!this.isSupportedSTT()) {
      onError?.("STT_NOT_SUPPORTED");
      return;
    }

    const SpeechRecognitionClass = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new SpeechRecognitionClass();
    this.recognition.continuous = false;
    this.recognition.interimResults = false;
    this.recognition.lang = LANG_BCP47[lang];

    this.recognition.onresult = (event: any) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      onResult(transcript);
    };

    this.recognition.onerror = (event: any) => {
      onError?.(event.error || "SPEECH_ERROR");
    };

    this.recognition.onend = () => {
      onEnd?.();
    };

    this.recognition.start();
  }

  public static stopListening(): void {
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (_) {
        // ignore
      }
      this.recognition = null;
    }
  }

  /** Normalize natural speech transcripts by stripping multilingual filler words */
  public static normalizeSpeech(raw: string): string {
    let text = raw.toLowerCase().trim();
    // Strip common speech phrases
    const fillers = [
      /take me to/gi, /go to/gi, /navigate to/gi, /find/gi, /where is/gi, /show me the way to/gi, /i need to go to/gi, /department of/gi,
      /मुझे/gi, /ले चलिए/gi, /ले चलो/gi, /जाना है/gi, /कहाँ है/gi, /रास्ता दिखाएं/gi, /विभाग/gi,
      /என்னை/gi, /அழைத்துச் செல்லுங்கள்/gi, /எங்கே/gi, /செல்ல வேண்டும்/gi, /வழி காட்டும்/gi,
      /నన్ను/gi, /తీసుకెళ్లండి/gi, /ఎక్కడ/gi, /వెళ్లాలి/gi, /దారి చూపించు/gi,
    ];
    for (const pattern of fillers) {
      text = text.replace(pattern, " ");
    }
    return text.replace(/\s+/g, " ").trim();
  }

  /** Resolve destination string using unified LocationResolver engine */
  public static resolveHospitalLocation(rawQuery: string, lang: AppLanguage = "en") {
    const result = LocationResolver.resolve(rawQuery, lang);
    if (result.bestMatch) {
      return {
        id: result.bestMatch.id,
        name: result.bestMatch.name,
        floorId: result.bestMatch.floorId,
        block: result.bestMatch.block,
        nodeId: result.bestMatch.nodeId,
        title: result.bestMatch.name,
        roomNumber: result.bestMatch.roomNumber,
        isAmbiguous: result.isAmbiguous,
        candidates: result.candidates,
      };
    }
    return null;
  }

  /** Structured Intent Parser for Multilingual Voice Commands */
  public static parseIntent(transcript: string): {
    intent: "navigate" | "quick_target" | "where_am_i" | "how_far" | "repeat" | "stop_navigation" | "pause_navigation" | "resume_navigation" | "start_navigation" | "set_preference" | "unknown";
    destination?: string;
    target?: QuickActionTarget;
    preference?: RoutePreference;
  } {
    const text = transcript.toLowerCase().trim();
    if (!text) return { intent: "unknown" };

    // Where am I
    if (text.includes("where am i") || text.includes("कहाँ हूँ") || text.includes("எங்கே இருக்கிறேன்") || text.includes("ఎక్కడ ఉన్నాను") || text.includes("my location")) {
      return { intent: "where_am_i" };
    }

    // How far / Distance query
    if (text.includes("how far") || text.includes("how long") || text.includes("कितनी दूर") || text.includes("எவ்வளவு தூரம்") || text.includes("ఎంత దూరం")) {
      return { intent: "how_far" };
    }

    // Repeat instruction
    if (text.includes("repeat") || text.includes("फिर से") || text.includes("மீண்டும்") || text.includes("మళ్లీ") || text.includes("again")) {
      return { intent: "repeat" };
    }

    // Stop navigation
    if (text.includes("stop") || text.includes("cancel") || text.includes("रोकें") || text.includes("நிறுத்து") || text.includes("ఆపు")) {
      return { intent: "stop_navigation" };
    }

    // Pause / Resume navigation
    if (text.includes("pause") || text.includes("विराम")) {
      return { intent: "pause_navigation" };
    }
    if (text.includes("resume") || text.includes("चालू")) {
      return { intent: "resume_navigation" };
    }

    // Quick targets
    if (text.includes("pharmacy") || text.includes("मेडिकल") || text.includes("மருந்தகம்") || text.includes("ఫార్మసీ")) {
      return { intent: "quick_target", target: "pharmacy" };
    }
    if (text.includes("washroom") || text.includes("toilet") || text.includes("शौचालय") || text.includes("கழிப்பறை") || text.includes("శౌచాలయం")) {
      return { intent: "quick_target", target: "washroom" };
    }
    if (text.includes("exit") || text.includes("निकास") || text.includes("வெளியேறும்") || text.includes("నిష్క్రమణ")) {
      return { intent: "quick_target", target: "exit" };
    }
    if (text.includes("parking") || text.includes("पार्किंग") || text.includes("பார்க்கிங்") || text.includes("పార్కింగ్")) {
      return { intent: "quick_target", target: text.includes("accessible") || text.includes("दिव्यांग") || text.includes("மாற்றுத்திறனாளி") ? "accessibleParking" : "parking" };
    }
    if (text.includes("entrance") || text.includes("प्रवेश") || text.includes("நுழைவாயில்") || text.includes("ప్రవేశం")) {
      return { intent: "quick_target", target: "entrance" };
    }
    if (text.includes("emergency") || text.includes("आपातकालीन") || text.includes("அவசர") || text.includes("అత్యవసర")) {
      return { intent: "quick_target", target: "emergency" };
    }
    if (text.includes("help desk") || text.includes("helpdesk") || text.includes("सहायता") || text.includes("உதவி")) {
      return { intent: "quick_target", target: "helpdesk" };
    }

    // Route Preferences
    if (text.includes("wheelchair") || text.includes("व्हीलचेयर") || text.includes("சக்கர நாற்காலி") || text.includes("వీల్‌చైర్")) {
      return { intent: "set_preference", preference: "wheelchair" };
    }
    if (text.includes("stairs") || text.includes("सीढ़ी") || text.includes("படிகள்") || text.includes("మెట్లు")) {
      return { intent: "set_preference", preference: "avoid-stairs" };
    }

    // Default Navigation intent
    return {
      intent: "navigate",
      destination: text,
    };
  }
}
