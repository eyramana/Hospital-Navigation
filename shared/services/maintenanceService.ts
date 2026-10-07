import { IRouteClosureRepository } from '../../database/data/repositories/IRouteClosureRepository';
import { RouteClosure } from '../types/domain';

export class MaintenanceService {
  private closureRepo: IRouteClosureRepository;

  constructor(closureRepo: IRouteClosureRepository) {
    this.closureRepo = closureRepo;
  }

  public async getActiveRouteClosures(): Promise<RouteClosure[]> {
    return this.closureRepo.getActiveClosures();
  }

  public async blockCorridorOrLift(
    edgeId: string,
    sourceNodeId: string,
    targetNodeId: string,
    reason: string,
    closedBy: string
  ): Promise<RouteClosure> {
    return this.closureRepo.addClosure({
      edgeId,
      sourceNodeId,
      targetNodeId,
      reason,
      closedBy
    });
  }

  public async unblockCorridorOrLift(closureId: string): Promise<void> {
    return this.closureRepo.removeClosure(closureId);
  }
}
