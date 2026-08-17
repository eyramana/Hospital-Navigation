import { NavNode, NavEdge, GraphData } from '../types/navigation';

export interface AdjacencyItem {
  nodeId: string;
  edge: NavEdge;
}

export class NavigationGraph {
  private nodes: Record<string, NavNode> = {};
  private edges: NavEdge[] = [];
  private adjacencyList: Map<string, AdjacencyItem[]> = new Map();

  constructor(graphData: GraphData) {
    this.setGraph(graphData);
  }

  public setGraph(graphData: GraphData): void {
    this.nodes = { ...graphData.nodes };
    this.edges = [...graphData.edges];
    this.buildAdjacencyList();
  }

  private buildAdjacencyList(): void {
    this.adjacencyList.clear();
    Object.keys(this.nodes).forEach(id => this.adjacencyList.set(id, []));

    this.edges.forEach(edge => {
      if (!this.adjacencyList.has(edge.source)) {
        this.adjacencyList.set(edge.source, []);
      }
      if (!this.adjacencyList.has(edge.target)) {
        this.adjacencyList.set(edge.target, []);
      }

      // Bi-directional graph connection for hallways and elevators
      this.adjacencyList.get(edge.source)!.push({ nodeId: edge.target, edge });
      this.adjacencyList.get(edge.target)!.push({ nodeId: edge.source, edge });
    });
  }

  public getNode(id: string): NavNode | null {
    return this.nodes[id] || null;
  }

  public getAllNodes(): Record<string, NavNode> {
    return this.nodes;
  }

  public getNeighbors(nodeId: string): AdjacencyItem[] {
    return this.adjacencyList.get(nodeId) || [];
  }

  public getEdgeBetween(sourceId: string, targetId: string): NavEdge | null {
    const neighbors = this.getNeighbors(sourceId);
    const item = neighbors.find(n => n.nodeId === targetId);
    return item ? item.edge : null;
  }
}
