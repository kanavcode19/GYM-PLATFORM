import mongoose, { Schema } from "mongoose"

const gymPlanSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    durationInMonths: {
        type: Number,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    description: {
        type: String,
        required: true,
        trim: true
    },

    features: {
        type: [String]
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
})

export const GymPlan = mongoose.model("GymPlan", gymPlanSchema)