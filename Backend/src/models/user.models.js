import mongoose,{Schema} from "mongoose"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"

const userSchema = new Schema({
        fullname:{
            type:String,
            required:true,
            trim:true,
            index:true
        },
        username:{
            type:String,
            required:true,
            unique:true,
            trim:true,
            index:true
        },
        email:{
            type:String,
            required:true,
            unique:true,
            trim:true,
        },
        password:{
            type:String,
            required:true,
        },
        phoneNumber:{
            type:Number,
            required:true
        },
        role: {
            type: String,
            enum: ["user", "owner"],
            default: "user"
        },
        avatar:{
            type:String,
        },
        refreshToken:{
            type:String
        },
        resetPasswordToken: { //temporary secret token used for password reset.
            type: String
        },
        resetPasswordExpires: { //tells us when that token becomes invalid.
            type: Date
        }


},{timestamps:true})

//password Middleware
userSchema.pre("save", async function (){
    if(!this.isModified("password")) return ;
    this.password = await bcrypt.hash(this.password,10)
})
//now checking during login our pass and db pass are same/not
userSchema.methods.isPasswordCorrect = async function (password) {
            return await bcrypt.compare(password,this.password)
}
userSchema.methods.generateAccessToken = function(){
    return jwt.sign(
        {
            _id:this._id,
            email:this.email,
            username:this.username
        },
        process.env.ACCESS_TOKEN_SECRET,{
            expiresIn:process.env.ACCESS_TOKEN_EXPIRE
        }
    )
}

userSchema.methods.generateRefreshToken = function(){
    return jwt.sign(
        {
            _id:this._id,
        },
        process.env.REFRESH_TOKEN_SECRET,{
            expiresIn:process.env.REFRESH_TOKEN_EXPIRE
        }
    )
}
export const User = mongoose.model("User",userSchema)