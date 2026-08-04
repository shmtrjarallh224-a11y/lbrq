import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import customersRouter from "./customers";
import agentsRouter from "./agents";
import ordersRouter from "./orders";
import paymentsRouter from "./payments";
import walletsRouter from "./wallets";
import notificationsRouter from "./notifications";
import statsRouter from "./stats";
import { requireSession } from "./auth";

const router: IRouter = Router();

// Public
router.use(healthRouter);
router.use(authRouter);

// Protected — require active session
router.use(requireSession, customersRouter);
router.use(requireSession, agentsRouter);
router.use(requireSession, ordersRouter);
router.use(requireSession, paymentsRouter);
router.use(requireSession, walletsRouter);
router.use(requireSession, notificationsRouter);
router.use(requireSession, statsRouter);

export default router;
