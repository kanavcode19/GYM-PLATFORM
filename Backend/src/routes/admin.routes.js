import { Router } from "express"
import {
    deleteAllAppDataRoute,
    seedDemoDataRoute
} from "../controllers/demoData.controllers.js"
import { verifyDemoDataSecret } from "../middlewares/demoDataSecret.middleware.js"

const router = Router()

router.post("/demo-data/seed", verifyDemoDataSecret, seedDemoDataRoute)
router.delete("/data", verifyDemoDataSecret, deleteAllAppDataRoute)

export default router
