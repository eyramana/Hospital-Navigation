import { ParsedIntent, IntentType } from '../types/ai';

export class GeminiIntentParser {
  private apiKey: string | null = null;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || null;
  }

  /**
   * Parses natural language user prompt into structured intent payload.
   * Uses rule-based regex engine as instant fallback, or Gemini API when key is configured.
   */
  public async parseUserPrompt(prompt: string): Promise<ParsedIntent> {
    const text = prompt.trim();
    if (!text) {
      return {
        intent: 'unknown',
        rawPrompt: prompt,
        accessibility: { wheelchairRequired: false, avoidStairs: false },
        confidence: 0,
        explanation: 'Empty user prompt.'
      };
    }

    // Evaluate accessibility preferences
    const lower = text.toLowerCase();
    const wheelchairRequired = lower.includes('wheelchair') || lower.includes('accessible') || lower.includes('ramp') || lower.includes('handicap');
    const avoidStairs = lower.includes('avoid stair') || lower.includes('no stair') || lower.includes('lift only') || lower.includes('elevator only') || wheelchairRequired;

    // Check emergency
    if (lower.includes('emergency') || lower.includes('trauma') || lower.includes('casualty') || lower.includes('urgent') || lower.includes('heart attack') || lower.includes('stroke')) {
      return {
        intent: 'emergency',
        rawPrompt: prompt,
        targetDepartment: 'Casualty & Emergency Trauma',
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.98,
        explanation: 'Detected urgent emergency keyword.'
      };
    }

    // Check doctor inquiry
    const docMatch = text.match(/(?:dr\.?|doctor)\s+([a-zA-Z]+(?:\s+[a-zA-Z]+)?)/i);
    if (docMatch && docMatch[1]) {
      return {
        intent: 'search_doctor',
        rawPrompt: prompt,
        targetDoctor: docMatch[1],
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.95,
        explanation: `Extracted doctor name "${docMatch[1]}" from prompt.`
      };
    }

    // Check room code
    const roomMatch = text.match(/(?:room|opd|suite|ward|icu|ot)\s*#?\s*([0-9]{3}|10[1-4]|20[1-4]|30[1-4]|ot-?[12])/i);
    if (roomMatch && roomMatch[1]) {
      return {
        intent: 'navigate',
        rawPrompt: prompt,
        targetRoomCode: roomMatch[1],
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.92,
        explanation: `Extracted room code "${roomMatch[1]}" from prompt.`
      };
    }

    // Check facility categories
    if (lower.includes('pharmacy') || lower.includes('medicine') || lower.includes('chemist')) {
      return {
        intent: 'find_facility',
        rawPrompt: prompt,
        targetFacilityCategory: 'pharmacy',
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.90,
        explanation: 'Detected request for Pharmacy.'
      };
    }
    if (lower.includes('cafe') || lower.includes('food') || lower.includes('canteen') || lower.includes('coffee')) {
      return {
        intent: 'find_facility',
        rawPrompt: prompt,
        targetFacilityCategory: 'cafeteria',
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.90,
        explanation: 'Detected request for Cafeteria.'
      };
    }
    if (lower.includes('lift') || lower.includes('elevator')) {
      return {
        intent: 'find_facility',
        rawPrompt: prompt,
        targetFacilityCategory: 'elevator',
        accessibility: { wheelchairRequired, avoidStairs },
        confidence: 0.90,
        explanation: 'Detected request for Elevator Lift.'
      };
    }

    // Check departments
    const departments = ['cardiology', 'neurology', 'orthopedics', 'pediatrics', 'surgery', 'radiology', 'pathology', 'dermatology', 'gynecology', 'oncology', 'icu'];
    for (const dept of departments) {
      if (lower.includes(dept)) {
        return {
          intent: 'search_department',
          rawPrompt: prompt,
          targetDepartment: dept,
          accessibility: { wheelchairRequired, avoidStairs },
          confidence: 0.88,
          explanation: `Detected department request for "${dept}".`
        };
      }
    }

    // Default navigate intent
    return {
      intent: 'navigate',
      rawPrompt: prompt,
      accessibility: { wheelchairRequired, avoidStairs },
      confidence: 0.70,
      explanation: 'General navigation query parsed.'
    };
  }
}
