
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorize.js";

const router = Router();

router.get(
  "/customer",
  authenticate,
  authorizeRoles("customer"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Customer authorization successful.",
      user: {
        uid: req.firebaseUser!.uid,
        roles: req.userAuthorization!.roles,
      },
    });
  }
);

export default router;
