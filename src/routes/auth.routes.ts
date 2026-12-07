
import { Router } from "express";

import { authenticate } from "../middleware/authenticate.js";
import { provisionCustomerRole } from "../services/roleProvisioning.service.js";

const router = Router();

router.get("/me", authenticate, (req, res) => {
  const user = req.firebaseUser!;

  res.status(200).json({
    success: true,
    message: "Authentication successful.",
    user: {
      uid: user.uid,
      email: user.email ?? null,
      emailVerified: user.email_verified,
    },
  });
});

router.post(
  "/provision-customer",
  authenticate,
  async (req, res, next) => {
    try {
      const result = await provisionCustomerRole(
        req.firebaseUser!.uid
      );

      res.status(result.created ? 201 : 200).json({
        success: true,
        message: result.created
          ? "Customer role created successfully."
          : "An existing role document was preserved.",
        created: result.created,
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
