import { UserRole } from '../types/domain';

export type Permission =
  | 'view_map'
  | 'search_directory'
  | 'calculate_route'
  | 'view_appointments'
  | 'manage_route_closures'
  | 'edit_hospital_data'
  | 'edit_map_graph';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  Patient: ['view_map', 'search_directory', 'calculate_route', 'view_appointments'],
  Visitor: ['view_map', 'search_directory', 'calculate_route'],
  Doctor: ['view_map', 'search_directory', 'calculate_route', 'view_appointments'],
  Nurse: ['view_map', 'search_directory', 'calculate_route', 'view_appointments', 'manage_route_closures'],
  Administrator: ['view_map', 'search_directory', 'calculate_route', 'view_appointments', 'manage_route_closures', 'edit_hospital_data', 'edit_map_graph']
};

export class RBACEvaluator {
  public static hasPermission(role: UserRole, permission: Permission): boolean {
    const permissions = ROLE_PERMISSIONS[role] || [];
    return permissions.includes(permission);
  }

  public static canManageClosures(role: UserRole): boolean {
    return RBACEvaluator.hasPermission(role, 'manage_route_closures');
  }

  public static canEditGraph(role: UserRole): boolean {
    return RBACEvaluator.hasPermission(role, 'edit_map_graph');
  }
}
