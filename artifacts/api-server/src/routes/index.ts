import { Router, type IRouter } from "express";
import healthRouter from "./health";
import customersRouter from "./customers";
import agentsRouter from "./agents";
import ordersRouter from "./orders";
import paymentsRouter from "./payments";
import walletsRouter from "./wallets";
import notificationsRouter from "./notifications";
import statsRouter from "./stats";

const router: IRouter = Router();

router.use(healthRouter);
router.use(customersRouter);
router.use(agentsRouter);
router.use(ordersRouter);
router.use(paymentsRouter);
router.use(walletsRouter);
router.use(notificationsRouter);
router.use(statsRouter);

export default router;
