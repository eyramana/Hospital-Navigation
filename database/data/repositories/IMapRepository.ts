import { NavNode, NavEdge, GraphData } from '../../../shared/types/navigation';

export interface IMapRepository {
  getGraph(): Promise<GraphData>;
  getNodes(): Promise<Record<string, NavNode>>;
  getEdges(): Promise<NavEdge[]>;
  getNodeById(id: string): Promise<NavNode | null>;
  getNodesByFloor(floor: string): Promise<NavNode[]>;
}
