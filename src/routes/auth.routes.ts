
import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";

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

export default router;
