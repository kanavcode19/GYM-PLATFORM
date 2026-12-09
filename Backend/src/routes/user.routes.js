import { Router } from "express";
import { registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    updateAccountDetails,
    changePassword,
    getAllMembers,
    forgotPassword,
    resetPassword
} from "../controllers/user.controllers.js";

import { verifyOwner } from "../middlewares/owner.middleware.js";
import {upload} from "../middlewares/multer.middleware.js"
import {verifyJWT} from "../middlewares/auth.middlewear.js"
const router = Router()

router.route("/register").post(
    upload.fields([
        {
            name:"avatar",
            maxCount:1
        }
]),registerUser)

router.route("/login").post(loginUser)

router.route("/logout").post(verifyJWT,logoutUser)
router.route("/current-user").get(verifyJWT,getCurrentUser)
router.route("/update-account").patch(verifyJWT,updateAccountDetails)
router.route("/change-password").patch(verifyJWT,changePassword)


router.route("/all-members").get(
  verifyJWT,
  verifyOwner,
  getAllMembers
);
router.route("/forgot-password").post(forgotPassword);

router.route("/reset-password/:token").post(resetPassword);

export default router