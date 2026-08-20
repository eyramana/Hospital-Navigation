import { Hospital, Department, Facility } from '../../../shared/types/domain';

export interface IHospitalRepository {
  getHospitalInfo(): Promise<Hospital>;
  getDepartments(): Promise<Department[]>;
  getDepartmentById(id: string): Promise<Department | null>;
  getFacilities(floorId?: string): Promise<Facility[]>;
}
