import type { Role } from "./types";

export type Permission =
  | "view_map"
  | "view_directory"
  | "view_doctors"
  | "view_my_visits"
  | "view_doctor_schedule"
  | "view_patients"
  | "access_scan"
  | "access_assistant"
  | "access_admin"
  | "manage_closures"
  | "manage_resources";

/**
 * Centralized Authoritative Role-Permission Matrix
 */
export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  patient: [
    "view_map",
    "view_directory",
    "view_doctors",
    "view_my_visits",
    "access_scan",
    "access_assistant",
  ],
  visitor: [
    "view_map",
    "view_directory",
    "view_doctors",
    "access_scan",
    "access_assistant",
  ],
  doctor: [
    "view_map",
    "view_directory",
    "view_doctors",
    "view_doctor_schedule",
    "view_patients",
    "access_scan",
    "access_assistant",
  ],
  nurse: [
    "view_map",
    "view_directory",
    "view_doctors",
    "view_doctor_schedule",
    "view_patients",
    "access_scan",
    "access_assistant",
  ],
  admin: [
    "view_map",
    "view_directory",
    "view_doctors",
    "view_doctor_schedule",
    "view_patients",
    "access_scan",
    "access_assistant",
    "access_admin",
    "manage_closures",
    "manage_resources",
  ],
};

export function hasPermission(role: Role | undefined | null, permission: Permission): boolean {
  if (!role) {
    // Unauthenticated guest permissions
    const publicPermissions: Permission[] = ["view_map", "view_directory", "view_doctors", "access_scan", "access_assistant"];
    return publicPermissions.includes(permission);
  }
  const permissions = ROLE_PERMISSIONS[role] ?? [];
  return permissions.includes(permission);
}
