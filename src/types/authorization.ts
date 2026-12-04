
export const USER_ROLES = [
  "customer",
  "provider_owner",
  "provider_staff",
  "delivery_partner",
  "admin",
  "super_admin",
] as const;

export type UserRole = (typeof USER_ROLES)[number];

export type AccountStatus =
  | "active"
  | "suspended"
  | "disabled";

export interface UserRoleDocument {
  roles: UserRole[];
  status: AccountStatus;
  createdAt?: FirebaseFirestore.Timestamp;
  updatedAt?: FirebaseFirestore.Timestamp;
}
