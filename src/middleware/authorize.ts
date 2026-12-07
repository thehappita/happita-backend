
import type { Request, Response, NextFunction } from "express";
import { firestore } from "../config/firebase.js";

import {
  USER_ROLES,
  type UserRole,
  type AccountStatus,
} from "../types/authorization.js";

declare global {
  namespace Express {
    interface Request {
      userAuthorization?: {
        roles: UserRole[];
        status: AccountStatus;
      };
    }
  }
}

function isUserRole(value: unknown): value is UserRole {
  return (
    typeof value === "string" &&
    USER_ROLES.some((role) => role === value)
  );
}

function isAccountStatus(
  value: unknown
): value is AccountStatus {
  return (
    value === "active" ||
    value === "suspended" ||
    value === "disabled"
  );
}

export function authorizeRoles(
  ...allowedRoles: UserRole[]
) {
  if (allowedRoles.length === 0) {
    throw new Error(
      "authorizeRoles requires at least one allowed role."
    );
  }

  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const firebaseUser = req.firebaseUser;

    if (!firebaseUser) {
      res.status(401).json({
        success: false,
        message: "Authentication is required.",
      });
      return;
    }

    try {
      const roleSnapshot = await firestore
        .collection("userRoles")
        .doc(firebaseUser.uid)
        .get();

      if (!roleSnapshot.exists) {
        res.status(403).json({
          success: false,
          message: "User roles have not been configured.",
        });
        return;
      }

      const roleData = roleSnapshot.data();

      if (
        !roleData ||
        !Array.isArray(roleData.roles) ||
        roleData.roles.length === 0 ||
        !roleData.roles.every(isUserRole) ||
        !isAccountStatus(roleData.status)
      ) {
        res.status(403).json({
          success: false,
          message: "Invalid user authorization data.",
        });
        return;
      }

      const roles: UserRole[] = roleData.roles;
      const status: AccountStatus = roleData.status;

      if (status !== "active") {
        res.status(403).json({
          success: false,
          message: "Your account is not active.",
        });
        return;
      }

      if (!allowedRoles.some((role) => roles.includes(role))) {
        res.status(403).json({
          success: false,
          message: "You do not have permission to access this resource.",
        });
        return;
      }

      req.userAuthorization = {
        roles,
        status,
      };

      next();
    } catch (error) {
      console.error("Role authorization failed:", error);

      res.status(500).json({
        success: false,
        message: "Unable to verify user permissions.",
      });
    }
  };
}
