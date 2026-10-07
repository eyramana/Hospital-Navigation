import type { GraphNode, RouteResult, RouteStep, AppLanguage } from "./types";
import { FLOORS, PX_TO_M } from "./floors";

export type NavigationStatus =
  | "IDLE"
  | "CALCULATING"
  | "READY"
  | "NAVIGATING"
  | "PAUSED"
  | "FLOOR_TRANSITION"
  | "RECALCULATING"
  | "ARRIVED"
  | "ERROR";

export type StepManeuver =
  | "start"
  | "straight"
  | "turn-left"
  | "turn-right"
  | "stairs"
  | "lift"
  | "arrive";

export interface EnhancedRouteStep extends RouteStep {
  id: string; // Unique deterministic ID e.g. "step-sess1-0"
  startDistanceMeters: number;
  endDistanceMeters: number;
  distanceMeters: number;
  fromNodeId?: string;
  toNodeId?: string;
  maneuver: StepManeuver;
  isFloorTransition: boolean;
  targetFloorId: string;
}

export interface RouteSegment {
  index: number;
  fromNode: GraphNode;
  toNode: GraphNode;
  lengthMeters: number;
  cumulativeStartMeters: number;
  cumulativeEndMeters: number;
  floorId: string;
  isVertical: boolean;
  stepIndex: number;
}

export interface SynchronizedRoute {
  route: RouteResult;
  totalDistanceMeters: number;
  steps: EnhancedRouteStep[];
  segments: RouteSegment[];
  floors: string[];
}

export interface NavigationSnapshot {
  sessionId: string;
  status: NavigationStatus;
  hasArrived: boolean;
  distanceTravelledMeters: number;
  distanceRemainingMeters: number;
  progressPercent: number; // 0 to 100
  progressRatio: number; // 0.0 to 1.0
  activeStepIndex: number;
  activeSegmentIndex: number;
  currentFloorId: string;
  isVerticalTransition: boolean;
  activeStep: EnhancedRouteStep | null;
}

/** Threshold in meters to consider destination reached */
export const ARRIVAL_TOLERANCE_METERS = 0.5;

/**
 * Creates synchronized segments and enhanced steps with exact distance ranges.
 * Every step has a startDistanceMeters and endDistanceMeters, so the avatar's
 * physical position strictly determines which instruction is active.
 */
export function buildSynchronizedRoute(
  route: RouteResult,
  sessionId: string,
): SynchronizedRoute {
  const nodes = route.nodes;
  const edges = route.edges;
  const segments: RouteSegment[] = [];

  let cumulativeDistance = 0;

  // 1. Build segments from consecutive nodes and edges
  for (let i = 0; i < edges.length; i++) {
    const a = nodes[i]!;
    const b = nodes[i + 1]!;
    const e = edges[i]!;

    const isVertical = e.type === "vertical" || a.floorId !== b.floorId;
    let segLenMeters = 0;

    if (isVertical) {
      // Vertical transition (stairs ~6m, lift ~5m per floor)
      const floorDiff = Math.abs(a.level - b.level) || 1;
      segLenMeters = e.stairs ? floorDiff * 6.5 : floorDiff * 4.5;
    } else {
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      segLenMeters = Math.hypot(dx, dy) * PX_TO_M;
    }

    // Guard against zero-length segments
    segLenMeters = Math.max(0.1, segLenMeters);

    segments.push({
      index: i,
      fromNode: a,
      toNode: b,
      lengthMeters: segLenMeters,
      cumulativeStartMeters: cumulativeDistance,
      cumulativeEndMeters: cumulativeDistance + segLenMeters,
      floorId: a.floorId,
      isVertical,
      stepIndex: 0, // Will be mapped below
    });

    cumulativeDistance += segLenMeters;
  }

  const totalDistanceMeters = Math.max(1, Math.round(cumulativeDistance));

  // 2. Enhance raw RouteSteps with explicit distance intervals
  const rawSteps = route.steps;
  const enhancedSteps: EnhancedRouteStep[] = [];

  if (rawSteps.length === 0) {
    return {
      route,
      totalDistanceMeters,
      steps: [],
      segments,
      floors: route.floors,
    };
  }

  // Calculate distance weight for each step
  // Map segments to steps based on edge count and maneuvers
  // We compute exact interval bounds for each step along [0, totalDistanceMeters]
  let currentStartM = 0;
  const numSteps = rawSteps.length;

  for (let sIdx = 0; sIdx < numSteps; sIdx++) {
    const raw = rawSteps[sIdx]!;
    let stepLenM = raw.distanceMeters ?? 0;

    const isFirst = sIdx === 0;
    const isLast = sIdx === numSteps - 1;
    const isVertical = raw.icon === "stairs" || raw.icon === "lift";

    let maneuver: StepManeuver = "straight";
    if (isFirst) maneuver = "start";
    else if (isLast) maneuver = "arrive";
    else if (raw.icon === "left" || raw.icon === "left-dest") maneuver = "turn-left";
    else if (raw.icon === "right" || raw.icon === "right-dest") maneuver = "turn-right";
    else if (raw.icon === "stairs") maneuver = "stairs";
    else if (raw.icon === "lift") maneuver = "lift";

    // Allocate step distance proportionally or from explicit distance
    if (isFirst) {
      stepLenM = 0.5; // Start marker is immediate
    } else if (isLast) {
      stepLenM = 0.5; // Arrival marker at destination
    } else if (isVertical) {
      stepLenM = Math.max(4, stepLenM || 6);
    } else if (stepLenM <= 0) {
      // Estimate based on remaining distance and steps
      const remainingSteps = Math.max(1, numSteps - sIdx);
      const remainingDist = Math.max(0, totalDistanceMeters - currentStartM);
      stepLenM = Math.max(2, Math.round(remainingDist / remainingSteps));
    }

    const stepEndM = Math.min(totalDistanceMeters, currentStartM + stepLenM);

    enhancedSteps.push({
      ...raw,
      id: `step-${sessionId}-${sIdx}`,
      startDistanceMeters: currentStartM,
      endDistanceMeters: isLast ? totalDistanceMeters : stepEndM,
      distanceMeters: Math.max(0.1, stepEndM - currentStartM),
      maneuver,
      isFloorTransition: isVertical,
      targetFloorId: raw.floorId,
    });

    currentStartM = stepEndM;
  }

  // Ensure last step reaches exact total
  if (enhancedSteps.length > 0) {
    const lastStep = enhancedSteps[enhancedSteps.length - 1]!;
    lastStep.endDistanceMeters = totalDistanceMeters;
  }

  // Map each segment to the corresponding stepIndex
  for (const seg of segments) {
    const midPoint = (seg.cumulativeStartMeters + seg.cumulativeEndMeters) / 2;
    let mappedIdx = 0;
    for (let sIdx = 0; sIdx < enhancedSteps.length; sIdx++) {
      const step = enhancedSteps[sIdx]!;
      if (midPoint >= step.startDistanceMeters && midPoint <= step.endDistanceMeters) {
        mappedIdx = sIdx;
        break;
      }
    }
    seg.stepIndex = mappedIdx;
  }

  return {
    route: {
      ...route,
      distance: totalDistanceMeters,
      steps: enhancedSteps,
    },
    totalDistanceMeters,
    steps: enhancedSteps,
    segments,
    floors: route.floors,
  };
}

/**
 * Derives the active step index based on true distance travelled.
 * This guarantees the instruction advances ONLY when the avatar physically reaches the waypoint.
 */
export function getActiveStepIndexForDistance(
  distanceTravelled: number,
  steps: EnhancedRouteStep[],
  hasArrived: boolean,
): number {
  if (steps.length === 0) return 0;
  if (hasArrived) return steps.length - 1;

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]!;
    // If before the end of this step, this is the current active instruction
    if (distanceTravelled < step.endDistanceMeters) {
      return i;
    }
  }

  return steps.length - 1;
}

/**
 * Derives the active segment index based on true distance travelled.
 */
export function getActiveSegmentIndexForDistance(
  distanceTravelled: number,
  segments: RouteSegment[],
): number {
  if (segments.length === 0) return 0;

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i]!;
    if (distanceTravelled >= seg.cumulativeStartMeters && distanceTravelled <= seg.cumulativeEndMeters) {
      return i;
    }
  }

  return segments.length - 1;
}
