import { NavigationGraph } from './graph';
import { RouteConstraintEvaluator } from './routeConstraints';
import { NavNode, NavEdge, RouteOptions, NavigationResult } from '../types/navigation';

export class DijkstraEngine {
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
        error: 'Invalid start or target node reference.'
      };
    }

    const distances: Map<string, number> = new Map();
    const previousNode: Map<string, string> = new Map();
    const previousEdge: Map<string, NavEdge> = new Map();
    const unvisited: Set<string> = new Set(Object.keys(graph.getAllNodes()));

    Object.keys(graph.getAllNodes()).forEach(id => distances.set(id, Infinity));
    distances.set(startNodeId, 0);

    while (unvisited.size > 0) {
      let currentId: string | null = null;
      let minDistance = Infinity;

      for (const nodeId of unvisited) {
        const d = distances.get(nodeId) ?? Infinity;
        if (d < minDistance) {
          minDistance = d;
          currentId = nodeId;
        }
      }

      if (currentId === null || minDistance === Infinity) break;
      if (currentId === targetNodeId) break;

      unvisited.delete(currentId);

      const neighbors = graph.getNeighbors(currentId);
      for (const neighborItem of neighbors) {
        const neighborId = neighborItem.nodeId;
        const edge = neighborItem.edge;

        if (!unvisited.has(neighborId)) continue;
        if (!RouteConstraintEvaluator.isEdgeTraversable(edge, options)) continue;

        const weight = RouteConstraintEvaluator.calculateEdgeWeight(edge, options);
        const alt = distances.get(currentId)! + weight;

        if (alt < distances.get(neighborId)!) {
          distances.set(neighborId, alt);
          previousNode.set(neighborId, currentId);
          previousEdge.set(neighborId, edge);
        }
      }
    }

    if (distances.get(targetNodeId) === Infinity) {
      return {
        found: false,
        path: [],
        edges: [],
        totalDistance: 0,
        estimatedTimeMinutes: 0,
        steps: [],
        transitions: [],
        accessible: false,
        error: 'Target unreachable.'
      };
    }

    // Reconstruct path
    const pathNodes: NavNode[] = [];
    const pathEdges: NavEdge[] = [];
    let curr: string | undefined = targetNodeId;

    while (curr) {
      pathNodes.unshift(graph.getNode(curr)!);
      const prevEdge = previousEdge.get(curr);
      if (prevEdge) pathEdges.unshift(prevEdge);
      curr = previousNode.get(curr);
    }

    const totalDistance = pathEdges.reduce((sum, e) => sum + e.distance, 0);
    const isAccessible = pathEdges.every(e => e.accessible && !e.hasStairs);

    return {
      found: true,
      path: pathNodes,
      edges: pathEdges,
      totalDistance: Number(totalDistance.toFixed(1)),
      estimatedTimeMinutes: Math.ceil(totalDistance / 60.0),
      steps: [],
      transitions: [],
      accessible: isAccessible
    };
  }
}
