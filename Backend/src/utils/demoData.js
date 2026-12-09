import { GymPlan } from "../models/gymPlan.models.js"
import { Membership } from "../models/membership.models.js"
import { User } from "../models/user.models.js"

const demoUsers = (password) => [
    {
        fullname: "Demo Gym Owner",
        username: "demo_owner",
        email: "owner.demo@example.com",
        password,
        phoneNumber: 5550101000,
        role: "owner"
    },
    {
        fullname: "Demo Member One",
        username: "demo_member_one",
        email: "member1.demo@example.com",
        password,
        phoneNumber: 5550101001
    },
    {
        fullname: "Demo Member Two",
        username: "demo_member_two",
        email: "member2.demo@example.com",
        password,
        phoneNumber: 5550101002
    }
]

const demoPlans = [
    {
        name: "Demo Monthly",
        durationInMonths: 1,
        price: 39,
        description: "A flexible one-month gym membership.",
        features: ["Gym floor access", "Locker access"]
    },
    {
        name: "Demo Quarterly",
        durationInMonths: 3,
        price: 99,
        description: "Three months of training at a discounted rate.",
        features: ["Gym floor access", "Locker access", "Two guest passes"]
    },
    {
        name: "Demo Annual",
        durationInMonths: 12,
        price: 349,
        description: "A full year of training and member benefits.",
        features: ["Gym floor access", "Locker access", "Group classes"]
    }
]

const addMonths = (date, months) => {
    const result = new Date(date)
    result.setMonth(result.getMonth() + months)
    return result
}

export const seedDemoData = async () => {
    const demoAccountPassword = process.env.DEMO_ACCOUNT_PASSWORD
    if (!demoAccountPassword || demoAccountPassword.length < 12) {
        throw new Error("DEMO_ACCOUNT_PASSWORD must be configured with at least 12 characters")
    }

    const result = {
        usersCreated: 0,
        plansCreated: 0,
        membershipsCreated: 0
    }

    const users = []
    for (const userData of demoUsers(demoAccountPassword)) {
        const existingUser = await User.findOne({ email: userData.email })
        if (existingUser) {
            users.push(existingUser)
        } else {
            users.push(await User.create(userData))
            result.usersCreated += 1
        }
    }

    const plans = []
    for (const planData of demoPlans) {
        const existingPlan = await GymPlan.findOne({ name: planData.name })
        if (existingPlan) {
            plans.push(existingPlan)
        } else {
            plans.push(await GymPlan.create(planData))
            result.plansCreated += 1
        }
    }

    const [activeMember, pendingMember] = users.slice(1)
    const activePlan = plans[0]
    const pendingPlan = plans[1]
    const startDate = new Date()
    const memberships = [
        {
            user: activeMember,
            plan: activePlan,
            startDate,
            endDate: addMonths(startDate, activePlan.durationInMonths),
            status: "active",
            paymentStatus: "paid",
            paymentReference: "DEMO-PAID-001",
            paymentMethod: "online"
        },
        {
            user: pendingMember,
            plan: pendingPlan,
            startDate,
            endDate: startDate,
            status: "pending",
            paymentStatus: "pending",
            paymentMethod: "cash"
        }
    ]

    for (const membershipData of memberships) {
        const existingMembership = await Membership.findOne({
            user: membershipData.user._id,
            plan: membershipData.plan._id
        })

        if (!existingMembership) {
            await Membership.create(membershipData)
            result.membershipsCreated += 1
        }
    }

    return result
}

export const deleteAllAppData = async () => {
    const [memberships, plans, users] = await Promise.all([
        Membership.deleteMany({}),
        GymPlan.deleteMany({}),
        User.deleteMany({})
    ])

    return {
        membershipsDeleted: memberships.deletedCount,
        plansDeleted: plans.deletedCount,
        usersDeleted: users.deletedCount
    }
}
