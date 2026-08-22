import { RouteClosure } from '../../../shared/types/domain';

export interface IRouteClosureRepository {
  getActiveClosures(): Promise<RouteClosure[]>;
  addClosure(closure: Omit<RouteClosure, 'id' | 'createdAt'>): Promise<RouteClosure>;
  removeClosure(closureId: string): Promise<void>;
  isEdgeClosed(edgeId: string): Promise<boolean>;
}
