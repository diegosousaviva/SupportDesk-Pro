import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getPharmacyPopularStatus } from "../services/pharmacyPopularService.js";

const router = Router();
router.use(authMiddleware);

router.get("/status", async (_req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    res.json({ success: true, result: await getPharmacyPopularStatus() });
  } catch (error) {
    console.error("Não foi possível verificar o Farmácia Popular.", error);
    res.status(500).json({ success: false, message: "Não foi possível realizar a verificação. Tente novamente." });
  }
});

export default router;
