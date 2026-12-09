import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const verifyOwner = asyncHandler(async (req, res, next) => {

    if (req.user.role !== "owner") {
        throw new ApiError(403, "Only owner can perform this action")
    }

    next()
})

export { verifyOwner }