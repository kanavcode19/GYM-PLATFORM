import { Router } from "express";
import { createGymPlan,
    getAllGymPlans,
    getGymPlanById,
    updateGymPlan,
    deactivateGymPlan,

} from "../controllers/GymPlan.controllers.js";



const router = Router()

router.route("/").post(createGymPlan)
router.route("/").get(getAllGymPlans)
router.route("/:id").get(getGymPlanById)
router.route("/:id").patch(updateGymPlan)
router.route("/:id").delete(deactivateGymPlan)


export default router