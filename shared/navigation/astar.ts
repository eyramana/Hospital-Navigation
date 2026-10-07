import { NavigationGraph } from './graph';
import { RouteConstraintEvaluator } from './routeConstraints';
import { NavNode, NavEdge, RouteOptions, NavigationResult, RoutePathStep, FloorTransition } from '../types/navigation';

export class AStarEngine {
  private static FLOOR_ELEVATION_COST: Record<string, number> = {
    G: 0,
    '1': 4.4,
    '2': 8.8
  };

  /**
   * Euclidean distance + Multi-Floor Penalty heuristic
   */
  private static heuristic(nodeA: NavNode, nodeB: NavNode): number {
    const dx = nodeA.x - nodeB.x;
    const dz = nodeA.z - nodeB.z;
    const horizontalDist = Math.sqrt(dx * dx + dz * dz);

    const floorA = AStarEngine.FLOOR_ELEVATION_COST[nodeA.floor] ?? 0;
    const floorB = AStarEngine.FLOOR_ELEVATION_COST[nodeB.floor] ?? 0;
    const floorDiff = Math.abs(floorA - floorB);

    // Vertical transition penalty (approx 25 meters equivalent time/effort per floor)
    const verticalPenalty = floorDiff > 0 ? floorDiff * 6.0 + 15.0 : 0;

    return horizontalDist + verticalPenalty;
  }

  public static findPath(
    graph: NavigationGraph,
    startNodeId: string,
    targetNodeId: string,
    options?: RouteOptions
  ): NavigationResult {
    const startNode = graph.getNode(startNodeId);
    const targetNode = graph.getNode(targetNodeId);

    if (!startNode || !targetNode) {
      return {
        found: false,
        path: [],
        edges: [],
        totalDistance: 0,
        estimatedTimeMinutes: 0,
        steps: [],
        transitions: [],
        accessible: false,
        error: `Invalid start (${startNodeId}) or target (${targetNodeId}) node reference.`
      };
    }

    if (startNodeId === targetNodeId) {
      return {
        found: true,
        path: [startNode],
        edges: [],
        totalDistance: 0,
        estimatedTimeMinutes: 0,
        steps: [{
          stepIndex: 1,
          node: startNode,
          instruction: `You are already at your destination: ${startNode.name}`,
          floor: startNode.floor,
          distanceToNext: 0
        }],
        transitions: [],
        accessible: true
      };
    }

    const openSet: Set<string> = new Set([startNodeId]);
    const cameFromNode: Map<string, string> = new Map();
    const cameFromEdge: Map<string, NavEdge> = new Map();

    const gScore: Map<string, number> = new Map();
    const fScore: Map<string, number> = new Map();

    gScore.set(startNodeId, 0);
    fScore.set(startNodeId, AStarEngine.heuristic(startNode, targetNode));

    while (openSet.size > 0) {
      // Pick node with lowest fScore
      let currentId = Array.from(openSet).reduce((minId, nodeKey) => {
        const currentF = fScore.get(nodeKey) ?? Infinity;
        const minF = fScore.get(minId) ?? Infinity;
        return currentF < minF ? nodeKey : minId;
      });

      if (currentId === targetNodeId) {
        return AStarEngine.reconstructPath(graph, cameFromNode, cameFromEdge, currentId, startNode, targetNode, options);
      }

      openSet.delete(currentId);
      const currentNode = graph.getNode(currentId)!;
      const neighbors = graph.getNeighbors(currentId);

      for (const neighborItem of neighbors) {
        const neighborId = neighborItem.nodeId;
        const edge = neighborItem.edge;

        // Check route constraints (Wheelchair, Closed Corridors, Stairs)
        if (!RouteConstraintEvaluator.isEdgeTraversable(edge, options)) {
          continue;
        }

        const edgeWeight = RouteConstraintEvaluator.calculateEdgeWeight(edge, options);
        const tentativeGScore = (gScore.get(currentId) ?? Infinity) + edgeWeight;

        if (tentativeGScore < (gScore.get(neighborId) ?? Infinity)) {
          cameFromNode.set(neighborId, currentId);
          cameFromEdge.set(neighborId, edge);
          gScore.set(neighborId, tentativeGScore);

          const neighborNode = graph.getNode(neighborId)!;
          const hScore = AStarEngine.heuristic(neighborNode, targetNode);
          fScore.set(neighborId, tentativeGScore + hScore);

          openSet.add(neighborId);
        }
      }
    }

    // No path found
    return {
      found: false,
      path: [],
      edges: [],
      totalDistance: 0,
      estimatedTimeMinutes: 0,
      steps: [],
      transitions: [],
      accessible: false,
      error: options?.wheelchairRequired
        ? 'No wheelchair-accessible route found to the destination.'
        : 'No valid path found. Destination may be blocked or disconnected.'
    };
  }

  private static reconstructPath(
    graph: NavigationGraph,
    cameFromNode: Map<string, string>,
    cameFromEdge: Map<string, NavEdge>,
    currentId: string,
    startNode: NavNode,
    targetNode: NavNode,
    options?: RouteOptions
  ): NavigationResult {
    const pathNodes: NavNode[] = [graph.getNode(currentId)!];
    const pathEdges: NavEdge[] = [];

    let curr = currentId;
    while (cameFromNode.has(curr)) {
      const prev = cameFromNode.get(curr)!;
      const edge = cameFromEdge.get(curr)!;
      pathEdges.unshift(edge);
      curr = prev;
      pathNodes.unshift(graph.getNode(curr)!);
    }

    // Calculate total physical distance
    const totalDistance = pathEdges.reduce((sum, e) => sum + e.distance, 0);

    // Estimate time: average walking speed 1.2 m/s = 72 m/min + 1 min per floor transition
    const transitions: FloorTransition[] = [];
    for (let i = 1; i < pathNodes.length; i++) {
      const prev = pathNodes[i - 1];
      const curr = pathNodes[i];
      if (!prev || !curr) continue;
      if (curr.floor !== prev.floor) {
        const edge = pathEdges[i - 1];
        transitions.push({
          fromFloor: prev.floor,
          toFloor: curr.floor,
          nodeId: curr.id,
          nodeName: curr.name,
          type: edge?.hasLift ? 'lift' : (edge?.hasStairs ? 'stairs' : 'ramp')
        });
      }
    }

    const estimatedTimeMinutes = Math.ceil(totalDistance / 60.0 + transitions.length * 1.5);

    // Build step-by-step instructions
    const steps: RoutePathStep[] = [];
    for (let i = 0; i < pathNodes.length; i++) {
      const node = pathNodes[i];
      if (!node) continue;
      const nextNode = i < pathNodes.length - 1 ? pathNodes[i + 1] : null;
      const edgeToNext = i < pathEdges.length ? pathEdges[i] : null;

      let instruction = '';
      let isFloorTransition = false;
      let transitionType: 'lift' | 'stairs' | 'ramp' | undefined = undefined;

      if (i === 0) {
        instruction = `Start at ${node.name} (${node.floor === 'G' ? 'Ground Floor' : 'Floor ' + node.floor})`;
      } else if (i === pathNodes.length - 1) {
        instruction = `Arrive at destination: ${node.name}`;
      } else if (nextNode && node.floor !== nextNode.floor) {
        isFloorTransition = true;
        transitionType = edgeToNext?.hasLift ? 'lift' : (edgeToNext?.hasStairs ? 'stairs' : 'ramp');
        instruction = `Take ${node.name} to Floor ${nextNode.floor}`;
      } else {
        instruction = `Proceed along corridor towards ${node.name}`;
      }

      steps.push({
        stepIndex: i + 1,
        node,
        instruction,
        floor: node.floor,
        distanceToNext: edgeToNext ? edgeToNext.distance : 0,
        isFloorTransition,
        ...(transitionType ? { transitionType } : {})
      });
    }

    const isFullyAccessible = pathEdges.every(e => e.accessible && !e.hasStairs);

    return {
      found: true,
      path: pathNodes,
      edges: pathEdges,
      totalDistance: Number(totalDistance.toFixed(1)),
      estimatedTimeMinutes,
      steps,
      transitions,
      accessible: isFullyAccessible
    };
  }
}
