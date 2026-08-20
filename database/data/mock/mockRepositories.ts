import { IHospitalRepository } from '../repositories/IHospitalRepository';
import { IMapRepository } from '../repositories/IMapRepository';
import { IDoctorRepository } from '../repositories/IDoctorRepository';
import { IRoomRepository } from '../repositories/IRoomRepository';
import { IRouteClosureRepository } from '../repositories/IRouteClosureRepository';

import { MOCK_HOSPITAL, MOCK_DEPARTMENTS, MOCK_DOCTORS, MOCK_ROOMS, MOCK_FACILITIES } from './hospitalData';
import { MOCK_GRAPH } from './mockGraph';
import { Hospital, Department, Doctor, Room, Facility, RouteClosure } from '../../../shared/types/domain';
import { NavNode, NavEdge, GraphData } from '../../../shared/types/navigation';

export class MockHospitalRepository implements IHospitalRepository {
  async getHospitalInfo(): Promise<Hospital> {
    return MOCK_HOSPITAL;
  }

  async getDepartments(): Promise<Department[]> {
    return MOCK_DEPARTMENTS;
  }

  async getDepartmentById(id: string): Promise<Department | null> {
    return MOCK_DEPARTMENTS.find(d => d.id === id || d.code === id) || null;
  }

  async getFacilities(floorId?: string): Promise<Facility[]> {
    if (!floorId) return MOCK_FACILITIES;
    return MOCK_FACILITIES.filter(f => f.floorId === floorId);
  }
}

export class MockMapRepository implements IMapRepository {
  async getGraph(): Promise<GraphData> {
    return MOCK_GRAPH;
  }

  async getNodes(): Promise<Record<string, NavNode>> {
    return MOCK_GRAPH.nodes;
  }

  async getEdges(): Promise<NavEdge[]> {
    return MOCK_GRAPH.edges;
  }

  async getNodeById(id: string): Promise<NavNode | null> {
    return MOCK_GRAPH.nodes[id] || null;
  }

  async getNodesByFloor(floor: string): Promise<NavNode[]> {
    return Object.values(MOCK_GRAPH.nodes).filter(n => n.floor === floor);
  }
}

export class MockDoctorRepository implements IDoctorRepository {
  async getAll(): Promise<Doctor[]> {
    return MOCK_DOCTORS;
  }

  async getById(id: string): Promise<Doctor | null> {
    return MOCK_DOCTORS.find(d => d.id === id) || null;
  }

  async searchByNameOrSpecialty(query: string): Promise<Doctor[]> {
    const q = query.toLowerCase().trim();
    if (!q) return MOCK_DOCTORS;
    return MOCK_DOCTORS.filter(
      d => d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q)
    );
  }

  async getByDepartment(departmentId: string): Promise<Doctor[]> {
    return MOCK_DOCTORS.filter(d => d.departmentId === departmentId);
  }
}

export class MockRoomRepository implements IRoomRepository {
  async getAll(): Promise<Room[]> {
    return MOCK_ROOMS;
  }

  async getById(id: string): Promise<Room | null> {
    return MOCK_ROOMS.find(r => r.id === id) || null;
  }

  async getByCode(code: string): Promise<Room | null> {
    const cleanCode = code.toLowerCase().trim();
    return MOCK_ROOMS.find(r => r.code.toLowerCase() === cleanCode || r.name.toLowerCase().includes(cleanCode)) || null;
  }

  async getByFloor(floorId: string): Promise<Room[]> {
    return MOCK_ROOMS.filter(r => r.floorId === floorId);
  }

  async search(query: string): Promise<Room[]> {
    const q = query.toLowerCase().trim();
    if (!q) return MOCK_ROOMS;
    return MOCK_ROOMS.filter(
      r => r.name.toLowerCase().includes(q) || r.code.toLowerCase().includes(q)
    );
  }
}

export class MockRouteClosureRepository implements IRouteClosureRepository {
  private closures: RouteClosure[] = [];

  async getActiveClosures(): Promise<RouteClosure[]> {
    return this.closures;
  }

  async addClosure(closure: Omit<RouteClosure, 'id' | 'createdAt'>): Promise<RouteClosure> {
    const newClosure: RouteClosure = {
      ...closure,
      id: `closure-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString()
    };
    this.closures.push(newClosure);
    return newClosure;
  }

  async removeClosure(closureId: string): Promise<void> {
    this.closures = this.closures.filter(c => c.id !== closureId);
  }

  async isEdgeClosed(edgeId: string): Promise<boolean> {
    return this.closures.some(c => c.edgeId === edgeId);
  }
}
