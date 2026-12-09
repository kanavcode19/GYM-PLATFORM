import express from "express"
import cookieParser from "cookie-parser"
import cors from "cors"
const app = express()


app.use((req, res, next) => {
    const requestUrl = req.originalUrl.replace(
        /([?&]password=)[^&]*/i,
        "$1[REDACTED]"
    )
    console.log("🔥 REQUEST RECEIVED:", req.method, requestUrl)
    next()
}) 

app.use(
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true,
    })
);

app.use(express.json({limit:"15kb"})) //data is come from body,file etc
app.use(express.urlencoded({extended:true,limit:"15kb"})) //if data come from url
app.use(express.static("public")) //any data in froms of img
app.use(cookieParser()) //to refresh the token in browser

// router import
import userRouter from "./routes/user.routes.js"
import gymPlanRouter from "./routes/gymPlan.routes.js"
import membershipRouter from "./routes/membership.routes.js"
import adminRouter from "./routes/admin.routes.js"
//router declaration
app.use("/api/v1/users",userRouter)
app.use("/api/v1/gym-plans",gymPlanRouter)
app.use("/api/v1/memberships", membershipRouter)
app.use("/api/v1/admin", adminRouter)

// error handling middleware
app.use((err, req, res, next) => {
    console.log("🔥 ERROR MIDDLEWARE REACHED")
    console.log("ERROR:", err)

    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Something went wrong!",
        errors: err.errors || []
    })
})


export {app}