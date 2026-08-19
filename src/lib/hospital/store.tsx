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
import { APPOINTMENTS, DEMO_USERS, DEPARTMENTS, RESOURCE_STATS } from "./data";
import { FLOORS } from "./floors";
import { NODES, computeRoute } from "./graph";
import type { AppUser, ResourceStat, RouteResult, RoutePreference, Status } from "./types";

interface HospinavState {
  user: AppUser | null;
  login: (email: string) => boolean;
  logout: () => void;

  currentNodeId: string;
  setCurrentNode: (id: string) => void;

  destinationId: string | null;
  setDestination: (id: string | null) => void;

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
  const prevRouteRef = useRef<RouteResult | null>(null);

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

  const blockedSet = useMemo(
    () => new Set(Object.entries(closures).filter(([, s]) => s !== "open").map(([id]) => id)),
    [closures],
  );

  const route = useMemo(() => {
    if (!destinationId) return null;
    return computeRoute(currentNodeId, destinationId, { preference, blocked: blockedSet });
  }, [currentNodeId, destinationId, preference, blockedSet]);

  const routeError = destinationId && !route ? "No available route with the selected preferences." : null;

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

  useEffect(() => {
    if (!simRunning || !route) return;
    const timer = setInterval(() => {
      setSimIndex((i) => {
        if (i >= route.nodes.length - 1) {
          setSimRunning(false);
          return i;
        }
        return i + 1;
      });
    }, 900);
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
      setSimRunning(false);
      const node = NODES.get(destId);
      if (node) setActiveFloorId(node.floorId);
    },
    [],
  );

  const stopNavigation = useCallback(() => {
    setNavigating(false);
    setDestination(null);
    setSimIndex(0);
    setSimRunning(false);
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

  const value: HospinavState = {
    user,
    login,
    logout,
    currentNodeId,
    setCurrentNode,
    destinationId,
    setDestination,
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
