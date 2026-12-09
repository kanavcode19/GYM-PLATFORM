
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { Membership } from "../models/membership.models.js";
import { GymPlan } from "../models/gymPlan.models.js";
import { User } from "../models/user.models.js";

const createMembership = asyncHandler(async (req, res) => {
  const { planId, paymentMethod } = req.body;

  if (!planId || !paymentMethod) {
    throw new ApiError(400, "Plan ID and payment method are required");
  }

  if (!["online", "cash"].includes(paymentMethod)) {
    throw new ApiError(400, "Invalid payment method");
  }

  const existingMembership = await Membership.findOne({
    user: req.user._id,
    status: { $in: ["active", "pending"] },
  });

  if (existingMembership) {
    throw new ApiError(
      400,
      "You already have an active membership or pending request"
    );
  }

  const gymPlan = await GymPlan.findById(planId);

  if (!gymPlan || !gymPlan.isActive) {
    throw new ApiError(404, "Gym plan not found or inactive");
  }

  // Dates are placeholders until the owner approves the request.
  const membership = await Membership.create({
    user: req.user._id,
    plan: planId,
    startDate: new Date(),
    endDate: new Date(),
    paymentMethod,
    status: "pending",
    paymentStatus: "pending",
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        membership,
        "Membership request submitted. Waiting for owner approval."
      )
    );
});

const getMyMembership = asyncHandler(async (req, res) => {
  const memberships = await Membership.find({
    user: req.user._id,
  })
    .populate("plan")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, memberships, "Memberships fetched successfully"));
});

const getMembershipStatus = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({
    user: req.user._id,
    status: "active",
  }).populate("plan");

  if (!membership) {
    throw new ApiError(404, "No active membership found");
  }

  if (new Date() > membership.endDate) {
    membership.status = "expired";
    await membership.save();

    throw new ApiError(404, "Your membership has expired");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, membership, "Membership status fetched successfully"));
});

const cancelMembership = asyncHandler(async (req, res) => {
  const membership = await Membership.findOne({
    user: req.user._id,
    status: "active",
  });

  if (!membership) {
    throw new ApiError(404, "No active membership found");
  }

  membership.status = "cancelled";
  await membership.save();

  return res
    .status(200)
    .json(new ApiResponse(200, membership, "Membership cancelled successfully"));
});

const getMembershipHistory = asyncHandler(async (req, res) => {
  const memberships = await Membership.find({
    user: req.user._id,
  })
    .populate("plan")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, memberships, "Membership history fetched successfully"));
});

const markPaymentAsPaid = asyncHandler(async (req, res) => {
  const { membershipId } = req.params;

  const membership = await Membership.findById(membershipId);

  if (!membership) {
    throw new ApiError(404, "Membership not found");
  }

  if (
    membership.status !== "pending" ||
    membership.paymentStatus !== "pending"
  ) {
    throw new ApiError(400, "This request is not pending approval");
  }

  const gymPlan = await GymPlan.findById(membership.plan);

  if (!gymPlan || !gymPlan.isActive) {
    throw new ApiError(404, "Gym plan not found or inactive");
  }

  // Start the membership period only after owner approval.
  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + gymPlan.durationInMonths);

  membership.startDate = startDate;
  membership.endDate = endDate;
  membership.paymentStatus = "paid";
  membership.status = "active";

  await membership.save();

  return res
    .status(200)
    .json(new ApiResponse(200, membership, "Payment approved and membership activated"));
});

const getPendingPayments = asyncHandler(async (req, res) => {
  const memberships = await Membership.find({
    status: "pending",
    paymentStatus: "pending",
  })
    .populate("user", "fullname username email phoneNumber")
    .populate("plan", "name price durationInMonths")
    .sort({ createdAt: -1 });

  return res
    .status(200)
    .json(new ApiResponse(200, memberships, "Pending requests fetched successfully"));
});

const getOwnerStats = asyncHandler(async (req, res) => {
  const totalMembers = await User.countDocuments({
    role: "user",
  });

  const activeMemberships = await Membership.countDocuments({
    status: "active",
    endDate: { $gte: new Date() },
  });

  const pendingRequests = await Membership.countDocuments({
    status: "pending",
    paymentStatus: "pending",
  });

  const expiredMemberships = await Membership.countDocuments({
    $or: [
      { status: "expired" },
      { status: "active", endDate: { $lt: new Date() } },
    ],
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        totalMembers,
        activeMemberships,
        pendingRequests,
        expiredMemberships,
      },
      "Owner statistics fetched successfully"
    )
  );
});


export {
  createMembership,
  getMyMembership,
  getMembershipStatus,
  cancelMembership,
  getMembershipHistory,
  markPaymentAsPaid,
  getPendingPayments,
  getOwnerStats
};
