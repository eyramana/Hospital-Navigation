import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { APPOINTMENTS, DEMO_USERS, DEPARTMENTS, RESOURCE_STATS, searchHospital } from "./data";
import { FLOORS } from "./floors";
import { NODES, computeRoute, findNearestQuickTarget } from "./graph";
import type {
  AppUser,
  ResourceStat,
  RouteResult,
  RoutePreference,
  Status,
  MapLayerToggles,
  QuickActionTarget,
  AccessibilitySettings,
  AppLanguage,
} from "./types";
import { VoiceService } from "./voiceService";
import { formatStepSpeech, getTranslation } from "./i18n";
import { validateHospitalQR, type QRValidationResult, type HospitalCheckpoint, CHECKPOINTS_MAP } from "./qrRegistry";

interface HospinavState {
  user: AppUser | null;
  login: (email: string) => boolean;
  logout: () => void;

  currentNodeId: string;
  setCurrentNode: (id: string) => void;
  currentCheckpoint: HospitalCheckpoint | null;

  destinationId: string | null;
  setDestination: (id: string | null) => void;

  processScannedQR: (rawText: string, mode?: "position" | "destination") => QRValidationResult;

  preference: RoutePreference;
  setPreference: (p: RoutePreference) => void;

  route: RouteResult | null;
  recalculating: boolean;
  routeError: string | null;
  navigating: boolean;
  startNavigation: (destinationId: string, preference?: RoutePreference) => void;
  stopNavigation: () => void;

  simIndex: number;
  simRunning: boolean;
  toggleSimulation: () => void;

  activeFloorId: string;
  setActiveFloorId: (id: string) => void;

  selectedSpaceId: string | null;
  selectSpace: (id: string | null) => void;

  closures: Record<string, Status>;
  setClosure: (id: string, status: Status) => void;
  blockedSet: Set<string>;

  resources: ResourceStat[];
  updateResource: (id: string, value: number) => void;

  appointments: typeof APPOINTMENTS;

  // Enhancements
  layers: MapLayerToggles;
  toggleLayer: (key: keyof MapLayerToggles) => void;

  voiceEnabled: boolean;
  setVoiceEnabled: (enabled: boolean) => void;
  speakText: (text: string) => void;

  accessibility: AccessibilitySettings;
  updateAccessibility: (settings: Partial<AccessibilitySettings>) => void;

  isListening: boolean;
  startVoiceInput: () => void;
  stopVoiceInput: () => void;

  favorites: string[];
  toggleFavorite: (spaceId: string) => void;

  recentSearches: string[];
  addRecentSearch: (item: string) => void;

  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;

  triggerQuickAction: (target: QuickActionTarget) => void;
}

const Ctx = createContext<HospinavState | null>(null);

export function HospinavProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [currentNodeId, setCurrentNode] = useState("n-G-main-entrance");
  const [destinationId, setDestination] = useState<string | null>(null);
  const [preference, setPreference] = useState<RoutePreference>("fastest");
  const [activeFloorId, setActiveFloorId] = useState("G");
  const [selectedSpaceId, selectSpace] = useState<string | null>(null);
  const [closures, setClosures] = useState<Record<string, Status>>({});
  const [resources, setResources] = useState<ResourceStat[]>(RESOURCE_STATS);
  const [navigating, setNavigating] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [simRunning, setSimRunning] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(["cardiology", "emergency-dept", "pharmacy"]);
  const [recentSearches, setRecentSearches] = useState<string[]>(["Cardiology", "Pharmacy", "Emergency"]);
  const [isListening, setIsListening] = useState(false);

  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    voiceNavigation: false,
    avoidStairs: false,
    wheelchairAccessible: false,
    highContrast: false,
    largeText: false,
    audioInstructions: true,
    language: "en",
  });

  const [layers, setLayers] = useState<MapLayerToggles>({
    departments: true,
    facilities: true,
    emergency: true,
    services: true,
    corridorNodes: false,
  });

  const prevRouteRef = useRef<RouteResult | null>(null);
  const lastSpokenIndexRef = useRef<number>(-1);

  const speakText = useCallback(
    (text: string) => {
      VoiceService.speak(text, accessibility.language);
    },
    [accessibility.language],
  );

  const updateAccessibility = useCallback((settings: Partial<AccessibilitySettings>) => {
    setAccessibility((prev) => {
      const next = { ...prev, ...settings };
      if (settings.wheelchairAccessible || settings.avoidStairs) {
        setPreference(settings.wheelchairAccessible ? "wheelchair" : "avoid-stairs");
      }
      if (settings.voiceNavigation !== undefined) {
        setVoiceEnabled(settings.voiceNavigation);
      }
      return next;
    });
  }, []);


  useEffect(() => {
    const raw = typeof window !== "undefined" ? window.localStorage.getItem("hospinav-user") : null;
    if (raw) {
      try {
        setUser(JSON.parse(raw) as AppUser);
      } catch {
        /* ignore */
      }
    }
  }, []);

  const login = useCallback((email: string) => {
    const found = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) return false;
    setUser(found);
    window.localStorage.setItem("hospinav-user", JSON.stringify(found));
    return true;
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    window.localStorage.removeItem("hospinav-user");
  }, []);

  const toggleLayer = useCallback((key: keyof MapLayerToggles) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const toggleFavorite = useCallback((spaceId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(spaceId);
      const next = exists ? prev.filter((id) => id !== spaceId) : [...prev, spaceId];
      toast.success(exists ? "Removed from favorites" : "Added to favorites");
      return next;
    });
  }, []);

  const addRecentSearch = useCallback((item: string) => {
    setRecentSearches((prev) => Array.from(new Set([item, ...prev])).slice(0, 6));
  }, []);

  const blockedSet = useMemo(
    () => new Set(Object.entries(closures).filter(([, s]) => s !== "open").map(([id]) => id)),
    [closures],
  );

  const route = useMemo(() => {
    if (!destinationId) return null;
    return computeRoute(currentNodeId, destinationId, { preference, blocked: blockedSet });
  }, [currentNodeId, destinationId, preference, blockedSet]);

  const routeError = destinationId && !route ? "No available route with the selected preferences." : null;

  // Voice guidance auto-speak step during simulation or step navigation
  useEffect(() => {
    if (!voiceEnabled || !route) return;

    // Check if arrived at final node
    if (simIndex >= route.nodes.length - 1) {
      if (lastSpokenIndexRef.current !== simIndex) {
        lastSpokenIndexRef.current = simIndex;
        VoiceService.stopSpeech();
        const destName = destinationId ? (NODES.get(destinationId)?.name ?? "Destination") : "Destination";
        const t = getTranslation(accessibility.language);
        const arrivalMsg = t.arrivedAtDestination + destName;
        VoiceService.speak(arrivalMsg, accessibility.language);
        toast.success(arrivalMsg);
      }
      return;
    }

    // Determine current step corresponding to simIndex
    const currentStepIndex = Math.min(
      Math.floor((simIndex / Math.max(1, route.nodes.length - 1)) * route.steps.length),
      route.steps.length - 1,
    );

    if (currentStepIndex !== lastSpokenIndexRef.current) {
      lastSpokenIndexRef.current = currentStepIndex;
      const step = route.steps[currentStepIndex];
      if (step) {
        VoiceService.stopSpeech();
        const spokenMsg = formatStepSpeech(step.text, accessibility.language);
        VoiceService.speak(spokenMsg, accessibility.language);
      }
    }
  }, [voiceEnabled, route, simIndex, destinationId, accessibility.language]);

  // Detect blocked route -> recalculation feedback
  useEffect(() => {
    const prev = prevRouteRef.current;
    if (prev && route && navigating) {
      const prevKey = prev.nodes.map((n) => n.id).join(">");
      const nextKey = route.nodes.map((n) => n.id).join(">");
      if (prevKey !== nextKey) {
        setRecalculating(true);
        setSimIndex(0);
        const t = setTimeout(() => {
          setRecalculating(false);
          toast.success("Alternative route found", {
            description: `${route.distance} m · ${route.minutes} min`,
          });
        }, 1200);
        prevRouteRef.current = route;
        return () => clearTimeout(t);
      }
    }
    prevRouteRef.current = route;
    return;
  }, [route, navigating]);

  // Synchronized Realistic Walking Simulation Timer
  useEffect(() => {
    if (!simRunning || !route) return;

    // Realistic walking pace (~2600ms per 3D corridor node)
    const intervalMs = 2600;

    const timer = setInterval(() => {
      // Do not race ahead if speech is currently speaking the active step instruction!
      if (VoiceService.isSpeaking()) return;

      setSimIndex((i) => {
        if (i >= route.nodes.length - 1) {
          setSimRunning(false);
          return i;
        }
        return i + 1;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [simRunning, route]);

  // follow the simulated walker across floors
  useEffect(() => {
    if (!route) return;
    const node = route.nodes[Math.min(simIndex, route.nodes.length - 1)];
    if (node && node.floorId !== activeFloorId && simRunning) setActiveFloorId(node.floorId);
  }, [simIndex, route, simRunning, activeFloorId]);

  const startNavigation = useCallback(
    (destId: string, pref?: RoutePreference) => {
      if (pref) setPreference(pref);
      setDestination(destId);
      setNavigating(true);
      setSimIndex(0);
      lastSpokenIndexRef.current = -1;
      setSimRunning(false);
      const node = NODES.get(destId);
      if (node) setActiveFloorId(node.floorId);
    },
    [],
  );

  const stopNavigation = useCallback(() => {
    VoiceService.stopSpeech();
    setNavigating(false);
    setDestination(null);
    setSimIndex(0);
    lastSpokenIndexRef.current = -1;
    setSimRunning(false);
  }, []);

  const triggerQuickAction = useCallback(
    (targetType: QuickActionTarget) => {
      const result = findNearestQuickTarget(currentNodeId, targetType, { preference, blocked: blockedSet });
      if (result) {
        startNavigation(result.node.id);
        toast.info(`Routing to nearest ${targetType.toUpperCase()}`, {
          description: `${result.node.name} (${result.route.distance} m)`,
        });
      } else {
        toast.error(`No accessible ${targetType} found.`);
      }
    },
    [currentNodeId, preference, blockedSet, startNavigation],
  );

  const startVoiceInput = useCallback(() => {
    if (!VoiceService.isSupportedSTT()) {
      const t = getTranslation(accessibility.language);
      toast.error(t.speechNotSupported);
      speakText(t.speechNotSupported);
      return;
    }
    setIsListening(true);
    VoiceService.startListening(
      accessibility.language,
      (transcript) => {
        setIsListening(false);
        const parsed = VoiceService.parseIntent(transcript);
        const t = getTranslation(accessibility.language);

        if (parsed.intent === "where_am_i") {
          const currentNode = NODES.get(currentNodeId);
          const currentName = currentNode?.name ?? "Main Entrance";
          const floorName = currentNode?.floorId === "G" ? "Ground Floor" : `Floor ${currentNode?.floorId}`;
          const msg = t.navWhereAmIResponse.replace("{name}", currentName).replace("{floor}", floorName);
          speakText(msg);
          toast.info(msg);
        } else if (parsed.intent === "how_far" && route) {
          const destName = destinationId ? (NODES.get(destinationId)?.name ?? "Destination") : "Destination";
          const msg = t.navDistance
            .replace("{dest}", destName)
            .replace("{dist}", String(route.distance))
            .replace("{min}", String(route.minutes));
          speakText(msg);
          toast.info(msg);
        } else if (parsed.intent === "repeat" && route) {
          const step = route.steps[Math.min(simIndex, route.steps.length - 1)];
          if (step) speakText(formatStepSpeech(step.text, accessibility.language));
        } else if (parsed.intent === "stop_navigation") {
          stopNavigation();
          speakText(t.navStopped);
          toast.info(t.navStopped);
        } else if (parsed.intent === "pause_navigation") {
          VoiceService.pauseSpeech();
          speakText(t.navPaused);
          toast.info(t.navPaused);
        } else if (parsed.intent === "resume_navigation") {
          VoiceService.resumeSpeech();
          speakText(t.navResumed);
          toast.info(t.navResumed);
        } else if (parsed.intent === "quick_target" && parsed.target) {
          triggerQuickAction(parsed.target);
        } else if (parsed.intent === "set_preference" && parsed.preference) {
          setPreference(parsed.preference);
          toast.info(`Preference set to ${parsed.preference}`);
        } else if (parsed.intent === "navigate" && parsed.destination) {
          const matched = VoiceService.resolveHospitalLocation(parsed.destination, accessibility.language);
          if (matched) {
            startNavigation(matched.nodeId);
            const msg = t.navStarting.replace("{dest}", matched.name);
            toast.success(msg);
            speakText(msg);
          } else {
            const msg = t.navNotFound.replace("{dest}", parsed.destination);
            toast.error(msg);
            speakText(msg);
          }
        }
      },
      (err) => {
        setIsListening(false);
        toast.error(`Speech recognition error: ${err}`);
      },
      () => {
        setIsListening(false);
      },
    );
  }, [accessibility.language, currentNodeId, destinationId, route, simIndex, speakText, stopNavigation, triggerQuickAction, startNavigation]);

  const stopVoiceInput = useCallback(() => {
    VoiceService.stopListening();
    setIsListening(false);
  }, []);

  const setClosure = useCallback((id: string, status: Status) => {
    setClosures((prev) => ({ ...prev, [id]: status }));
  }, []);

  const updateResource = useCallback((id: string, value: number) => {
    setResources((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              value,
              level:
                r.capacity
                  ? value / r.capacity < 0.2
                    ? "HIGH"
                    : value / r.capacity < 0.6
                      ? "MEDIUM"
                      : "LOW"
                  : value > 10
                    ? "HIGH"
                    : value > 5
                      ? "MEDIUM"
                      : "LOW",
            }
          : r,
      ),
    );
  }, []);

  const currentCheckpoint = useMemo(() => {
    return Object.values(CHECKPOINTS_MAP).find((cp) => cp.nodeId === currentNodeId) ?? null;
  }, [currentNodeId]);

  const processScannedQR = useCallback(
    (rawText: string, mode: "position" | "destination" = "position"): QRValidationResult => {
      const result = validateHospitalQR(rawText);
      if (!result.valid) {
        toast.error(result.errorMessage);
        return result;
      }

      const { checkpoint, node } = result;

      if (mode === "destination") {
        startNavigation(node.id);
        toast.success(`Destination set: ${checkpoint.name}`, {
          description: `Floor ${checkpoint.floor} · ${checkpoint.department}`,
        });
      } else {
        // Set position mode
        setCurrentNode(node.id);
        setActiveFloorId(checkpoint.floor);

        // Multilingual voice speech announcement
        const t = getTranslation(accessibility.language);
        const announcedMsg = t.scannedPositionAnnounce.replace("{name}", checkpoint.name);
        speakText(announcedMsg);

        toast.success(`Current Location updated: 📍 ${checkpoint.name}`, {
          description: `Floor ${checkpoint.floor} · ${checkpoint.department}`,
        });
      }

      return result;
    },
    [accessibility.language, speakText, startNavigation],
  );

  const value: HospinavState = {
    user,
    login,
    logout,
    currentNodeId,
    setCurrentNode,
    currentCheckpoint,
    destinationId,
    setDestination,
    processScannedQR,
    preference,
    setPreference,
    route,
    recalculating,
    routeError,
    navigating,
    startNavigation,
    stopNavigation,
    simIndex,
    simRunning,
    toggleSimulation: () => setSimRunning((s) => !s),
    activeFloorId,
    setActiveFloorId,
    selectedSpaceId,
    selectSpace,
    closures,
    setClosure,
    blockedSet,
    resources,
    updateResource,
    appointments: APPOINTMENTS,
    layers,
    toggleLayer,
    voiceEnabled,
    setVoiceEnabled,
    speakText,
    accessibility,
    updateAccessibility,
    isListening,
    startVoiceInput,
    stopVoiceInput,
    favorites,
    toggleFavorite,
    recentSearches,
    addRecentSearch,
    compareOpen,
    setCompareOpen,
    triggerQuickAction,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useHospinav() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useHospinav must be used inside HospinavProvider");
  return ctx;
}

export const departmentBySpace = (floorId: string, spaceId: string) =>
  DEPARTMENTS.find((d) => d.spaceId === spaceId && d.floorId === floorId);

export const floorOf = (id: string) => FLOORS.find((f) => f.id === id);

