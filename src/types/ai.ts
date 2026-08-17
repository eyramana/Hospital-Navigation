/**
 * Hospinav AI & Natural Language Understanding Types
 */

export type IntentType = 'navigate' | 'search_doctor' | 'search_department' | 'find_facility' | 'emergency' | 'unknown';

export interface AccessibilityPreferences {
  wheelchairRequired: boolean;
  avoidStairs: boolean;
}

export interface ParsedIntent {
  intent: IntentType;
  rawPrompt: string;
  targetDoctor?: string;
  targetDepartment?: string;
  targetRoomCode?: string;
  targetFacilityCategory?: string;
  accessibility: AccessibilityPreferences;
  confidence: number;
  explanation: string;
}
