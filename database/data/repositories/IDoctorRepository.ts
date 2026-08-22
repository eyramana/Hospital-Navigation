import { Doctor } from '../../../shared/types/domain';

export interface IDoctorRepository {
  getAll(): Promise<Doctor[]>;
  getById(id: string): Promise<Doctor | null>;
  searchByNameOrSpecialty(query: string): Promise<Doctor[]>;
  getByDepartment(departmentId: string): Promise<Doctor[]>;
}
