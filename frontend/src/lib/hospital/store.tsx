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
import { locationService, type DeviceLocation, type LocationStatus } from "./locationService";
import {
  buildSynchronizedRoute,
  getActiveStepIndexForDistance,
  getActiveSegmentIndexForDistance,
  ARRIVAL_TOLERANCE_METERS,
  type NavigationStatus,
  type EnhancedRouteStep,
  type SynchronizedRoute,
} from "./navigationEngine";
import { SpeechManager, SpeechPriority } from "./speechManager";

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
  synchronizedRoute: SynchronizedRoute | null;
  navigationSessionId: string;
  navigationStatus: NavigationStatus;
  distanceRemaining: number;
  distanceTravelled: number;
  activeStepIndex: number;
  activeStep: EnhancedRouteStep | null;
  avatar3DCoords: [number, number, number];
  updateNavigationProgress: (progressRatio: number, currentCoords3D?: [number, number, number]) => void;

  recalculating: boolean;
  routeError: string | null;
  navigating: boolean;
  startNavigation: (destinationId: string, preference?: RoutePreference) => void;
  stopNavigation: () => void;

  simIndex: number;
  setSimIndex: (idx: number) => void;
  simRunning: boolean;
  setSimRunning: (running: boolean) => void;
  toggleSimulation: () => void;
  playbackSpeed: number;
  setPlaybackSpeed: (speed: number) => void;
  navProgressDistance: number;
  setNavProgressDistance: (d: number) => void;
  hasArrived: boolean;
  setHasArrived: (arrived: boolean) => void;
  restartRoute: () => void;

  // Real device location state & methods
  deviceLocation: DeviceLocation | null;
  locationStatus: LocationStatus;
  locationError: string | null;
  isLocationStale: boolean;
  requestDeviceLocation: () => void;
  stopDeviceLocation: () => void;
  isLiveMode: boolean;
  setIsLiveMode: (live: boolean) => void;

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

let globalSessionCounter = 0;
const createSessionId = () => `nav-${Date.now()}-${++globalSessionCounter}`;

export function HospinavProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [currentNodeId, setCurrentNode] = useState("n-G-main-entrance");
  const [destinationId, setDestination] = useState<string | null>(null);
  const [preference, setPreference] = useState<RoutePreference>("fastest");
  const [activeFloorId, setActiveFloorId] = useState("G");
  const [selectedSpaceId, selectSpace] = useState<string | null>(null);
  const [closures, setClosures] = useState<Record<string, Status>>({});
  const [resources, setResources] = useState<ResourceStat[]>(RESOURCE_STATS);

  // Authoritative Navigation Engine State
  const [navigationSessionId, setNavigationSessionId] = useState<string>(() => createSessionId());
  const [navigationStatus, setNavigationStatus] = useState<NavigationStatus>("IDLE");
  const [navigating, setNavigating] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [simIndex, setSimIndex] = useState(0);
  const [simRunning, setSimRunning] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1.0);
  const [distanceTravelled, setDistanceTravelled] = useState<number>(0);
  const [distanceRemaining, setDistanceRemaining] = useState<number>(0);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [navProgressDistance, setNavProgressDistance] = useState<number>(0);
  const [avatar3DCoords, setAvatar3DCoords] = useState<[number, number, number]>([0, 0, 0]);
  const [hasArrived, setHasArrived] = useState<boolean>(false);
  const [isLiveMode, setIsLiveMode] = useState(false);

  const activeStepIndexRef = useRef<number>(0);
  const activeSegmentIndexRef = useRef<number>(0);

  // Device Geolocation state
  const [deviceLocation, setDeviceLocation] = useState<DeviceLocation | null>(null);
  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = locationService.subscribe((loc, status, err) => {
      setDeviceLocation(loc);
      setLocationStatus(status);
      setLocationError(err);
    });
    return unsub;
  }, []);

  const requestDeviceLocation = useCallback(() => {
    locationService.requestLocation();
  }, []);

  const stopDeviceLocation = useCallback(() => {
    locationService.stopWatching();
    setIsLiveMode(false);
  }, []);

  const isLocationStale = deviceLocation
    ? Date.now() - deviceLocation.timestamp > 15000
    : false;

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

  const rawRoute = useMemo(() => {
    if (!destinationId) return null;
    return computeRoute(currentNodeId, destinationId, { preference, blocked: blockedSet });
  }, [currentNodeId, destinationId, preference, blockedSet]);

  const synchronizedRoute = useMemo(() => {
    if (!rawRoute) return null;
    return buildSynchronizedRoute(rawRoute, navigationSessionId);
  }, [rawRoute, navigationSessionId]);

  const route = synchronizedRoute ? synchronizedRoute.route : null;
  const activeStep = synchronizedRoute ? synchronizedRoute.steps[activeStepIndex] ?? null : null;

  const routeError = destinationId && !route ? "No available route with the selected preferences." : null;

  // Single authoritative update handler called by 3D animation loop
  const updateNavigationProgress = useCallback(
    (progressRatio: number, coords3D?: [number, number, number]) => {
      if (coords3D) {
        setAvatar3DCoords(coords3D);
      }
      if (!synchronizedRoute || !navigating) return;

      const totalDist = synchronizedRoute.totalDistanceMeters;
      const clampedRatio = Math.max(0, Math.min(1, progressRatio));
      const travelled = Math.min(totalDist, Math.round(clampedRatio * totalDist));
      const remaining = Math.max(0, totalDist - travelled);

      setDistanceTravelled(travelled);
      setNavProgressDistance(travelled);

      // Check arrival condition
      if ((clampedRatio >= 0.992 || travelled >= totalDist - ARRIVAL_TOLERANCE_METERS) && !hasArrived) {
        setHasArrived(true);
        setDistanceRemaining(0);
        setSimRunning(false);
        setNavigationStatus("ARRIVED");
        const lastIdx = synchronizedRoute.steps.length - 1;
        activeStepIndexRef.current = lastIdx;
        setActiveStepIndex(lastIdx);
        setSimIndex(lastIdx);

        // Announce arrival exactly ONCE with high priority
        if (voiceEnabled) {
          const destNode = destinationId ? NODES.get(destinationId) : null;
          const destName = destNode?.name ?? "Destination";
          const t = getTranslation(accessibility.language);
          const arrivalMsg = `${t.arrivedAtDestination} ${destName}`;
          SpeechManager.speak({
            id: `arrival-${navigationSessionId}`,
            text: arrivalMsg,
            lang: accessibility.language,
            priority: SpeechPriority.ARRIVAL,
            sessionId: navigationSessionId,
          });
          toast.success(arrivalMsg);
        }
        return;
      }

      if (!hasArrived) {
        setDistanceRemaining(remaining);
        const stepIdx = getActiveStepIndexForDistance(travelled, synchronizedRoute.steps, false);
        const segIdx = getActiveSegmentIndexForDistance(travelled, synchronizedRoute.segments);

        if (segIdx !== activeSegmentIndexRef.current) {
          activeSegmentIndexRef.current = segIdx;
          const currentSeg = synchronizedRoute.segments[segIdx];
          if (currentSeg && currentSeg.floorId && currentSeg.floorId !== activeFloorId) {
            setActiveFloorId(currentSeg.floorId);
          }
        }

        if (stepIdx !== activeStepIndexRef.current) {
          activeStepIndexRef.current = stepIdx;
          setActiveStepIndex(stepIdx);
          setSimIndex(stepIdx);

          // Speak newly activated step ONCE (will not repeat on distance changes)
          if (voiceEnabled) {
            const step = synchronizedRoute.steps[stepIdx];
            if (step) {
              const spokenMsg = formatStepSpeech(step.text, accessibility.language);
              SpeechManager.speak({
                id: step.id,
                text: spokenMsg,
                lang: accessibility.language,
                priority: step.isFloorTransition ? SpeechPriority.FLOOR_TRANSITION : SpeechPriority.WALK_INSTRUCTION,
                sessionId: navigationSessionId,
              });
            }
          }
        }
      }
    },
    [
      synchronizedRoute,
      navigating,
      hasArrived,
      voiceEnabled,
      destinationId,
      accessibility.language,
      navigationSessionId,
      activeFloorId,
    ],
  );

  // Detect blocked route -> recalculation feedback
  useEffect(() => {
    const prev = prevRouteRef.current;
    if (prev && route && navigating) {
      const prevKey = prev.nodes.map((n) => n.id).join(">");
      const nextKey = route.nodes.map((n) => n.id).join(">");
      if (prevKey !== nextKey) {
        setRecalculating(true);
        setSimIndex(0);
        setNavProgressDistance(0);
        setDistanceTravelled(0);
        setDistanceRemaining(route.distance);
        setHasArrived(false);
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

  const startNavigation = useCallback(
    (destId: string, pref?: RoutePreference) => {
      const newSessionId = createSessionId();
      setNavigationSessionId(newSessionId);
      SpeechManager.setSession(newSessionId);

      if (pref) setPreference(pref);
      setDestination(destId);
      setNavigating(true);
      setNavigationStatus("NAVIGATING");
      setSimIndex(0);
      setActiveStepIndex(0);
      activeStepIndexRef.current = 0;
      activeSegmentIndexRef.current = 0;
      setNavProgressDistance(0);
      setDistanceTravelled(0);
      setAvatar3DCoords([0, 0, 0]);
      setHasArrived(false);
      lastSpokenIndexRef.current = -1;
      setSimRunning(true);
      const startNode = NODES.get(currentNodeId);
      setActiveFloorId(startNode?.floorId ?? "G");

      // Calculate initial remaining distance
      const initialRoute = computeRoute(currentNodeId, destId, { preference: pref ?? preference, blocked: blockedSet });
      if (initialRoute) {
        setDistanceRemaining(initialRoute.distance);
        if (voiceEnabled && initialRoute.steps.length > 0) {
          const firstStep = initialRoute.steps[0]!;
          const spoken = formatStepSpeech(firstStep.text, accessibility.language);
          SpeechManager.speak({
            id: `step-${newSessionId}-0`,
            text: spoken,
            lang: accessibility.language,
            priority: SpeechPriority.WALK_INSTRUCTION,
            sessionId: newSessionId,
          });
        }
      }
    },
    [currentNodeId, preference, blockedSet, voiceEnabled, accessibility.language],
  );

  const restartRoute = useCallback(() => {
    const newSessionId = createSessionId();
    setNavigationSessionId(newSessionId);
    SpeechManager.setSession(newSessionId);

    setNavProgressDistance(0);
    setDistanceTravelled(0);
    setAvatar3DCoords([0, 0, 0]);
    setSimIndex(0);
    setActiveStepIndex(0);
    activeStepIndexRef.current = 0;
    activeSegmentIndexRef.current = 0;
    setHasArrived(false);
    lastSpokenIndexRef.current = -1;
    setSimRunning(true);
    setNavigationStatus("NAVIGATING");
    const startNode = NODES.get(currentNodeId);
    setActiveFloorId(startNode?.floorId ?? "G");

    if (route) {
      setDistanceRemaining(route.distance);
      if (voiceEnabled && route.steps.length > 0) {
        const firstStep = route.steps[0]!;
        const spoken = formatStepSpeech(firstStep.text, accessibility.language);
        SpeechManager.speak({
          id: `step-${newSessionId}-0`,
          text: spoken,
          lang: accessibility.language,
          priority: SpeechPriority.WALK_INSTRUCTION,
          sessionId: newSessionId,
        });
      }
    }
  }, [currentNodeId, route, voiceEnabled, accessibility.language]);

  const stopNavigation = useCallback(() => {
    const newSessionId = createSessionId();
    setNavigationSessionId(newSessionId);
    SpeechManager.cancel("Navigation stopped");

    setNavigating(false);
    setNavigationStatus("IDLE");
    setDestination(null);
    setSimIndex(0);
    setActiveStepIndex(0);
    activeStepIndexRef.current = 0;
    activeSegmentIndexRef.current = 0;
    setNavProgressDistance(0);
    setDistanceTravelled(0);
    setDistanceRemaining(0);
    setAvatar3DCoords([0, 0, 0]);
    setHasArrived(false);
    lastSpokenIndexRef.current = -1;
    setSimRunning(false);
  }, []);

  const triggerQuickAction = useCallback(
    (targetType: QuickActionTarget) => {
      const result = findNearestQuickTarget(currentNodeId, targetType, { preference, blocked: blockedSet });
      if (result) {
        if (result.node.id === currentNodeId) {
          stopNavigation();
          toast.info(`You are already at ${result.node.name}.`);
          return;
        }
        startNavigation(result.node.id);
        toast.info(`Routing to nearest ${targetType.toUpperCase()}`, {
          description: `${result.node.name} (${result.route.distance} m)`,
        });
      } else {
        toast.error(`No accessible ${targetType} found.`);
      }
    },
    [currentNodeId, preference, blockedSet, startNavigation, stopNavigation],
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
    synchronizedRoute,
    navigationSessionId,
    navigationStatus,
    distanceRemaining,
    distanceTravelled,
    activeStepIndex,
    activeStep,
    avatar3DCoords,
    updateNavigationProgress,
    recalculating,
    routeError,
    navigating,
    startNavigation,
    stopNavigation,
    simIndex,
    setSimIndex,
    simRunning,
    setSimRunning,
    toggleSimulation: () => setSimRunning((s) => !s),
    playbackSpeed,
    setPlaybackSpeed,
    navProgressDistance,
    setNavProgressDistance,
    hasArrived,
    setHasArrived,
    restartRoute,
    deviceLocation,
    locationStatus,
    locationError,
    isLocationStale,
    requestDeviceLocation,
    stopDeviceLocation,
    isLiveMode,
    setIsLiveMode,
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

