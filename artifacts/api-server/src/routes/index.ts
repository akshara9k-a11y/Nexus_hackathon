import { Router, type IRouter } from "express";
import healthRouter from "./health";
import asaanRouter from "./asaan";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/asaan", asaanRouter);

export default router;
