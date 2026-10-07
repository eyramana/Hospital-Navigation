import { IDoctorRepository } from '../../database/data/repositories/IDoctorRepository';
import { IRoomRepository } from '../../database/data/repositories/IRoomRepository';
import { IHospitalRepository } from '../../database/data/repositories/IHospitalRepository';
import { Doctor, Room, Department, Facility } from '../types/domain';

export interface DirectorySearchResult {
  doctors: Doctor[];
  rooms: Room[];
  departments: Department[];
  facilities: Facility[];
}

export class DirectoryService {
  private doctorRepo: IDoctorRepository;
  private roomRepo: IRoomRepository;
  private hospitalRepo: IHospitalRepository;

  constructor(
    doctorRepo: IDoctorRepository,
    roomRepo: IRoomRepository,
    hospitalRepo: IHospitalRepository
  ) {
    this.doctorRepo = doctorRepo;
    this.roomRepo = roomRepo;
    this.hospitalRepo = hospitalRepo;
  }

  public async searchAll(query: string): Promise<DirectorySearchResult> {
    const q = query.toLowerCase().trim();
    if (!q) {
      return {
        doctors: await this.doctorRepo.getAll(),
        rooms: await this.roomRepo.getAll(),
        departments: await this.hospitalRepo.getDepartments(),
        facilities: await this.hospitalRepo.getFacilities()
      };
    }

    const doctors = await this.doctorRepo.searchByNameOrSpecialty(q);
    const rooms = await this.roomRepo.search(q);
    const allDepts = await this.hospitalRepo.getDepartments();
    const departments = allDepts.filter(
      (d: Department) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
    );
    const allFacs = await this.hospitalRepo.getFacilities();
    const facilities = allFacs.filter(
      (f: Facility) => f.name.toLowerCase().includes(q) || f.category.toLowerCase().includes(q)
    );

    return { doctors, rooms, departments, facilities };
  }

  public async findDoctorRoomNode(doctorQuery: string): Promise<{ doctor: Doctor; room: Room } | null> {
    const doctors = await this.doctorRepo.searchByNameOrSpecialty(doctorQuery);
    if (doctors.length === 0) return null;

    const doctor = doctors[0];
    if (!doctor) return null;
    const room = await this.roomRepo.getById(doctor.roomId);
    if (!room) return null;

    return { doctor, room };
  }
}
