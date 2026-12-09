import {asyncHandler} from "../utils/asyncHandler.js";
import {ApiError} from "../utils/ApiError.js"
import {User} from "../models/user.models.js"
import {uploadOnCloudinary} from "../utils/cloudinary.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import crypto from "node:crypto";
import nodemailer from "nodemailer";

//separate function for generating accessToken and RefreshToken
const generatingAccessAndRefreshToken = async(userId)=>{
    try {
        const user = await User.findById(userId)

        const accessToken = user.generateAccessToken()
        const refreshToken = user.generateRefreshToken()

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave:false })
        
        return {accessToken,refreshToken};

    } catch (error) {
        throw new ApiError(400,"Something went wrong while generating access and refresh Token")
    }
}

const registerUser = asyncHandler(async(req,res)=>{
    const {fullname,email,username,password,phoneNumber} = req.body
    
    if(
        [fullname,email,username,password].some((field)=>
        field?.trim()==="")
    ){
        throw new ApiError(400,"All fields are Required!")
    }
    // Check email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailRegex.test(email)) {
        throw new ApiError(400, "Invalid email format")
    }

    // Check password strength
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/

    if (!passwordRegex.test(password)) {
        throw new ApiError(
            400,
            "Password must be at least 8 characters and contain uppercase, lowercase, number and special character"
        )
    }
    //for existed users
    const existedUser = await User.findOne({
        $or:[{username},{email}]
    })
    if(existedUser){
        throw new ApiError(409,"User with This username and email Already exits.")
    }
    const avatarLocalPath = req.files?.avatar?.[0]?.path;

    let avatar;
    if (avatarLocalPath) {
        avatar = await uploadOnCloudinary(avatarLocalPath);

        if (!avatar) {
            throw new ApiError(400, "Avatar upload failed.");
        }
    }

    const user = await User.create({
        fullname,
        avatar: avatar?.url || "",
        email,
        password,
        username: username.toLowerCase(),
        phoneNumber
    });
    const createdUser = await User.findById(user._id).select(
        "-password -refreshToken"
    )
    if(!createdUser){
        throw new ApiError(500,"something went wrong while registering the user")
    }

    return res
    .status(201)
    .json(
        new ApiResponse(201,createdUser,"User Registered Successfully!")
    )
})


const loginUser = asyncHandler(async(req,res) =>{
    const {email,username,password} = req.body

    if ((!username && !email) || !password) {
        throw new ApiError(400, "Username/email and password are required!")
    }

    let user

    if (username) {
        user = await User.findOne({ username })
    } else {
        user = await User.findOne({ email })
    }
    if(!user){
        throw new ApiError(404,"User does not exits!")
    }

    //password checking...

    const isPasswordValid = await user.isPasswordCorrect(password)
    if(!isPasswordValid){
        throw new ApiError(401,"Invalid user Password")
    }

    const {accessToken,refreshToken} = await generatingAccessAndRefreshToken(user._id)
    //we r sending these in cookies
    const loggedInUser = await User.findById(user._id)
    .select("-password -refreshToken")

    //cookies-> why we doing this for not editable form frontend only form backend...
    const options = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax"
    };
    return res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(
            200,{
                user:loggedInUser,accessToken,refreshToken
            },
            "User Logged in successfully"
        )
    )

})

const logoutUser = asyncHandler(async (req, res) => {

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: { //$unset removes a field from the MongoDB document.
                refreshToken: 1
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
        .status(200)
        .clearCookie("accessToken", options)
        .clearCookie("refreshToken", options)
        .json(
            new ApiResponse(
                200,
                {},
                "User logged out successfully"
            )
        )
})

const getCurrentUser = asyncHandler(async (req, res) => {

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                req.user,
                "Current user fetched successfully"
            )
        )
})

const updateAccountDetails = asyncHandler(async(req,res)=>{
    const {fullname,email,phoneNumber} = req.body

    if (!fullname && !email && !phoneNumber) {
        throw new ApiError(400, "At least one field is required")
    }
    const user = await User.findByIdAndUpdate(
        req.user._id,
        {
            $set:{
                ...(fullname && { fullname }),
                ...(email && { email }),
                ...(phoneNumber && { phoneNumber })
            }
        },
        {
            new: true
        }
    ).select("-password -refreshToken")

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res
    .status(200)
    .       json(
            new ApiResponse(
                200,
                user,
                "Account details updated successfully"
            )
        )
    
})

const changePassword = asyncHandler(async (req, res) => {

    const { oldPassword, newPassword } = req.body

    if (!oldPassword || !newPassword) {
        throw new ApiError(
            400,
            "Old password and new password are required"
        )
    }

    const user = await User.findById(req.user._id)

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    const isPasswordCorrect =
        await user.isPasswordCorrect(oldPassword)

    if (!isPasswordCorrect) {
        throw new ApiError(400, "Old password is incorrect")
    }

    user.password = newPassword

    await user.save()

    return res
        .status(200)
        .json(
            new ApiResponse(
                200,
                {},
                "Password changed successfully"
            )
        )
})


const getAllMembers = asyncHandler(async (req, res) => {
  const members = await User.find({ role: "user" })
    .select("-password -refreshToken -resetPasswordToken -resetPasswordExpires")
    .sort({ createdAt: -1 })
    .lean();

  const { Membership } = await import("../models/membership.models.js");

  const membersWithMemberships = await Promise.all(
    members.map(async (member) => {
      const memberships = await Membership.find({
        user: member._id,
      })
        .populate("plan", "name price durationInMonths")
        .sort({ createdAt: -1 })
        .lean();

      const activeMembership = memberships.find(
        (membership) =>
          membership.status === "active" &&
          membership.paymentStatus === "paid" &&
          new Date(membership.endDate) >= new Date()
      );

      const latestMembership = memberships[0];

      return {
        ...member,
        membership: activeMembership || latestMembership || null,
        membershipStatus: activeMembership
          ? "Active"
          : latestMembership?.status === "pending"
          ? "Pending"
          : latestMembership?.status === "cancelled"
          ? "Cancelled"
          : latestMembership?.status === "expired" ||
            (latestMembership &&
              new Date(latestMembership.endDate) < new Date())
          ? "Expired"
          : "No plan yet",
      };
    })
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      membersWithMemberships,
      "Members and membership details fetched successfully"
    )
  );
});



// FORGOT PASSWORD
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;

    if (!email) {
        throw new ApiError(400, "Email is required");
    }

    const user = await User.findOne({
        email: email.trim().toLowerCase()
    });

    // Same response whether account exists or not
    const message = "If an account exists with this email, a reset link will be sent.";

    if (!user) {
        return res.status(200).json(
            new ApiResponse(200, {}, message)
        );
    }

    // Generate secure token
    const resetToken = crypto.randomBytes(32).toString("hex");

    // Store hashed token in database
    user.resetPasswordToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");

    // Link expires in 15 minutes
    user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    const resetURL = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    try {
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from: `"BALAJI Gym Platform" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: "Reset Your Password - BALAJI Gym",
            text: `You requested a password reset. Open this link within 15 minutes: ${resetURL}`,
            html: `
                <h2>BALAJI Gym Platform</h2>
                <p>You requested a password reset.</p>
                <p>This link expires in 15 minutes.</p>
                <a href="${resetURL}">Reset My Password</a>
                <p>If you did not request this, ignore this email.</p>
            `
        });
    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save({ validateBeforeSave: false });

        throw new ApiError(500, "Unable to send reset email. Please try again.");
    }

    return res.status(200).json(
        new ApiResponse(200, {}, message)
    );
});


// RESET PASSWORD
const resetPassword = asyncHandler(async (req, res) => {
    const { token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword) {
        throw new ApiError(400, "New password is required");
    }

    // Hash the received token
    const hashedToken = crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");

    // Find user with valid, unexpired token
    const user = await User.findOne({
        resetPasswordToken: hashedToken,
        resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
        throw new ApiError(400, "Invalid or expired reset link");
    }

    // Validate password
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!passwordRegex.test(newPassword)) {
        throw new ApiError(
            400,
            "Password must contain 8 characters, uppercase, lowercase, number and special character"
        );
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    // Invalidate existing refresh token
    user.refreshToken = undefined;

    await user.save();

    return res.status(200).json(
        new ApiResponse(200, {}, "Password reset successfully")
    );
});

export {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    updateAccountDetails,
    changePassword,
    getAllMembers,
    forgotPassword,
    resetPassword
}