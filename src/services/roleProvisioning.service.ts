
import {
  FieldValue,
} from "firebase-admin/firestore";

import { firestore } from "../config/firebase.js";

export async function provisionCustomerRole(
  uid: string
): Promise<{ created: boolean }> {
  const roleRef = firestore
    .collection("userRoles")
    .doc(uid);

  return firestore.runTransaction(async (transaction) => {
    const roleSnapshot = await transaction.get(roleRef);

    // Never overwrite an existing role document.
    if (roleSnapshot.exists) {
      return { created: false };
    }

    const serverTimestamp = FieldValue.serverTimestamp();

    transaction.create(roleRef, {
      roles: ["customer"],
      status: "active",
      createdAt: serverTimestamp,
      updatedAt: serverTimestamp,
    });

    return { created: true };
  });
}
