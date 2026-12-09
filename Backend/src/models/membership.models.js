import mongoose, { Schema } from "mongoose"

const membershipSchema = new Schema({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    plan: {
        type: Schema.Types.ObjectId,
        ref: "GymPlan",
        required: true
    },

    startDate: {
        type: Date,
        required: true
    },

    endDate: {
        type: Date,
        required: true
    },

    status: {
    type: String,
    enum: ["pending", "active", "expired", "cancelled"],
    default: "pending",
    },

    paymentStatus: {
    type: String,
    enum: ["pending", "paid", "failed"],
    default: "pending"
    },

    paymentReference: {
    type: String,
    trim: true
    },
    
    paymentMethod: {
        type: String,
        enum: ["online", "cash"],
        required: true
    },
    role: {
        type: String,
        enum: ["user", "owner"],
        default: "user"
    }
}, {
    timestamps: true
})

export const Membership = mongoose.model("Membership", membershipSchema)