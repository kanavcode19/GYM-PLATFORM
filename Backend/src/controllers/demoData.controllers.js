import { asyncHandler } from "../utils/asyncHandler.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { deleteAllAppData, seedDemoData } from "../utils/demoData.js"

const seedDemoDataRoute = asyncHandler(async (req, res) => {
    const result = await seedDemoData()

    return res
        .status(200)
        .json(new ApiResponse(200, result, "Demo data seeded successfully"))
})

const deleteAllAppDataRoute = asyncHandler(async (req, res) => {
    if (req.body?.confirmation !== "DELETE_ALL_APP_DATA") {
        throw new ApiError(
            400,
            'Send confirmation: "DELETE_ALL_APP_DATA" to delete all application data'
        )
    }

    const result = await deleteAllAppData()

    return res
        .status(200)
        .json(new ApiResponse(200, result, "All application data deleted"))
})

export { seedDemoDataRoute, deleteAllAppDataRoute }
