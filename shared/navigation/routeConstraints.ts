import { NavEdge, RouteOptions } from '../types/navigation';

export class RouteConstraintEvaluator {
  public static isEdgeTraversable(edge: NavEdge, options?: RouteOptions): boolean {
    if (!edge) return false;

    // Check status & closed corridors
    if (edge.status === 'closed') return false;
    if (options?.closedEdgeIds && options.closedEdgeIds.includes(edge.id)) {
      return false;
    }

    // Check Wheelchair requirements
    if (options?.wheelchairRequired) {
      if (!edge.accessible || edge.hasStairs) {
        return false;
      }
    }

    // Check Stair avoidance
    if (options?.avoidStairs && edge.hasStairs) {
      return false;
    }

    return true;
  }

  public static calculateEdgeWeight(edge: NavEdge, options?: RouteOptions): number {
    let baseCost = edge.distance * (edge.costMultiplier || 1.0);

    // Apply soft penalties for stairs if stairs are allowed but not preferred
    if (edge.hasStairs && !options?.avoidStairs) {
      baseCost *= 1.8; // Stair effort penalty
    }

    // Prefer ramps / lifts when available
    if (edge.hasRamp && options?.wheelchairRequired) {
      baseCost *= 0.9;
    }

    return baseCost;
  }
}
