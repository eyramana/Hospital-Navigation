/**
 * Hospinav Navigation Types
 * Pure data models for graph nodes, edges, pathfinding options, and navigation results.
 */

export type NodeType = 'room' | 'corridor' | 'lift' | 'stairs' | 'ramp' | 'entrance' | 'exit' | 'facility';

export interface NavNodeMetadata {
  label?: string;
  roomCode?: string;
  accessible: boolean;
  liftGroupId?: string;  // Identifier linking elevators across floors (e.g. 'LIFT-MAIN')
  stairGroupId?: string; // Identifier linking stairwells across floors (e.g. 'STAIR-NORTH')
  facilityCategory?: string;
}

export interface NavNode {
  id: string;              // e.g. 'G-main-reception', '1-c40.0', 'G-main-elevator-lift'
  floor: string;           // Floor code: 'G', '1', '2'
  name: string;            // Display name
  type: NodeType;
  x: number;               // Map coordinate X
  z: number;               // Map coordinate Z (spatial depth/y)
  metadata?: NavNodeMetadata;
}

export interface NavEdge {
  id: string;              // e.g. 'E-G-01'
  source: string;          // Node ID
  target: string;          // Node ID
  distance: number;        // Physical distance metric
  accessible: boolean;     // True if wheelchair accessible
  hasStairs: boolean;
  hasLift: boolean;
  hasRamp: boolean;
  status: 'open' | 'closed' | 'restricted';
  costMultiplier: number;  // Cost modifier (default 1.0)
}

export interface GraphData {
  nodes: Record<string, NavNode>;
  edges: NavEdge[];
}

export interface RouteOptions {
  wheelchairRequired?: boolean;
  avoidStairs?: boolean;
  closedEdgeIds?: string[];
  emergencyMode?: boolean;
}

export interface FloorTransition {
  fromFloor: string;
  toFloor: string;
  nodeId: string;
  nodeName: string;
  type: 'lift' | 'stairs' | 'ramp';
}

export interface RoutePathStep {
  stepIndex: number;
  node: NavNode;
  instruction: string;
  floor: string;
  distanceToNext: number;
  isFloorTransition?: boolean;
  transitionType?: 'lift' | 'stairs' | 'ramp';
}

export interface NavigationResult {
  found: boolean;
  path: NavNode[];
  edges: NavEdge[];
  totalDistance: number;
  estimatedTimeMinutes: number;
  steps: RoutePathStep[];
  transitions: FloorTransition[];
  accessible: boolean;
  error?: string;
}
