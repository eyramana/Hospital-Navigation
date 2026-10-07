import { IMapRepository } from '../../database/data/repositories/IMapRepository';
import { IRouteClosureRepository } from '../../database/data/repositories/IRouteClosureRepository';
import { NavigationGraph } from '../navigation/graph';
import { AStarEngine } from '../navigation/astar';
import { NavigationResult, RouteOptions } from '../types/navigation';
import { RouteClosure } from '../types/domain';

export class NavigationService {
  private mapRepo: IMapRepository;
  private closureRepo: IRouteClosureRepository;
  private graph: NavigationGraph | null = null;

  constructor(mapRepo: IMapRepository, closureRepo: IRouteClosureRepository) {
    this.mapRepo = mapRepo;
    this.closureRepo = closureRepo;
  }

  private async ensureGraphLoaded(): Promise<NavigationGraph> {
    if (!this.graph) {
      const graphData = await this.mapRepo.getGraph();
      this.graph = new NavigationGraph(graphData);
    }
    return this.graph;
  }

  public async calculateRoute(
    fromNodeId: string,
    toNodeId: string,
    options?: RouteOptions
  ): Promise<NavigationResult> {
    const graph = await this.ensureGraphLoaded();

    // Fetch active closures from repository
    const activeClosures = await this.closureRepo.getActiveClosures();
    const closedEdgeIds = activeClosures.map((c: RouteClosure) => c.edgeId);

    const mergedOptions: RouteOptions = {
      ...options,
      closedEdgeIds: [
        ...(options?.closedEdgeIds || []),
        ...closedEdgeIds
      ]
    };

    return AStarEngine.findPath(graph, fromNodeId, toNodeId, mergedOptions);
  }

  public async invalidateGraphCache(): Promise<void> {
    this.graph = null;
  }
}
