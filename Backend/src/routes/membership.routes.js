import { Router } from "express"
import { createMembership,
            getMyMembership,
            getMembershipStatus,
            cancelMembership,
            getMembershipHistory,
            markPaymentAsPaid,
            getPendingPayments,
            getOwnerStats

} from "../controllers/membership.controllers.js"
import { verifyJWT } from "../middlewares/auth.middlewear.js"
import { verifyOwner } from "../middlewares/owner.middleware.js"
const router = Router()

router.route("/").post(
    verifyJWT,
    createMembership
)

router.route("/my-membership").get(
    verifyJWT,
    getMyMembership
)
router.route("/status").get(
    verifyJWT,
    getMembershipStatus
)

router.route("/cancel").patch(
    verifyJWT,
    cancelMembership
)

router.route("/history").get(
    verifyJWT,
    getMembershipHistory
)
router.route("/:membershipId/payment").patch(
    verifyJWT,
    verifyOwner,
    markPaymentAsPaid
)

router.route("/pending-payments").get(
    verifyJWT,
    verifyOwner,
    getPendingPayments
)
router.route("/owner-stats").get(
    verifyJWT,
    verifyOwner,
    getOwnerStats
);

export default router