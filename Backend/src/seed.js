import mongoose from "mongoose"
import connectDB from "./db/index.js"
import { seedDemoData } from "./utils/demoData.js"

await connectDB()

try {
    const result = await seedDemoData()
    console.log("Demo data is ready:", result)
    console.log("Owner: owner.demo@example.com")
    console.log("Members: member1.demo@example.com, member2.demo@example.com")
} catch (error) {
    console.error("Failed to seed demo data:", error)
    process.exitCode = 1
} finally {
    await mongoose.disconnect()
}
