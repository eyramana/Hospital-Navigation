import { Room } from '../../../shared/types/domain';

export interface IRoomRepository {
  getAll(): Promise<Room[]>;
  getById(id: string): Promise<Room | null>;
  getByCode(code: string): Promise<Room | null>;
  getByFloor(floorId: string): Promise<Room[]>;
  search(query: string): Promise<Room[]>;
}
