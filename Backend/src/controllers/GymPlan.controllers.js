import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import {GymPlan} from "../models/gymPlan.models.js"

const createGymPlan = asyncHandler(async(req,res)=>{
    const {
        name,
        durationInMonths,
        price,
        description,
        features,

    } =req.body

    if (!name || !durationInMonths || !price || !description) {
        throw new ApiError(
            400,
            "Name, duration, price and description are required"
        )
    }

    const gymPlan = await GymPlan.create({
        name,
        durationInMonths,
        price,
        description,
        features
    })
    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            gymPlan,
            "Gym plan created successfully"
        )
    )

})

const getAllGymPlans = asyncHandler(async (req, res) => {

    const gymPlans = await GymPlan.find({
        isActive: true
    })

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                gymPlans,
                "Gym plans fetched successfully"
            )
        )
})

const getGymPlanById = asyncHandler(async (req, res) => {

    const { id } = req.params

    const gymPlan = await GymPlan.findById(id)

    if (!gymPlan) {
        throw new ApiError(404, "Gym plan not found")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                gymPlan,
                "Gym plan fetched successfully"
            )
        )
})

const updateGymPlan = asyncHandler(async (req, res) => {

    const { id } = req.params

    const {
        name,
        durationInMonths,
        price,
        description,
        features
    } = req.body

    const gymPlan = await GymPlan.findByIdAndUpdate(
        id,
        {
            $set: {
                ...(name && { name }),
                ...(durationInMonths && { durationInMonths }),
                ...(price && { price }),
                ...(description && { description }),
                ...(features && { features })
            }
        },
        {
            new: true
        }
    )

    if (!gymPlan) {
        throw new ApiError(404, "Gym plan not found")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                gymPlan,
                "Gym plan updated successfully"
            )
        )
})


const deactivateGymPlan = asyncHandler(async(req,res)=>{
    const { id } = req.params

    const gymPlan = await GymPlan.findByIdAndUpdate(
        id,
        {
            $set:{
                isActive:false
            }
        },
        {
            new : true
        }
    )
    if (!gymPlan) {
        throw new ApiError(404, "Gym plan not found")
    }

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                gymPlan,
                "Gym plan deactivated successfully"
            )
        )
})
export {
    createGymPlan,
    getAllGymPlans,
    getGymPlanById,
    updateGymPlan,
    deactivateGymPlan,
    
}