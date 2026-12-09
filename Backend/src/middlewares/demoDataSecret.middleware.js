import { timingSafeEqual } from "node:crypto"

export const verifyDemoDataSecret = (req, res, next) => {
    const configuredSecret = process.env.DEMO_DATA_ROUTE_SECRET

    if (!configuredSecret || configuredSecret.length < 32) {
        return res.status(503).json({
            success: false,
            message: "Demo data routes are not configured"
        })
    }

    const suppliedSecret = req.query.password
    if (typeof suppliedSecret !== "string" || !suppliedSecret) {
        return res.status(401).json({
            success: false,
            message: "A valid admin password query parameter is required"
        })
    }

    const expected = Buffer.from(configuredSecret)
    const supplied = Buffer.from(suppliedSecret)
    if (expected.length !== supplied.length || !timingSafeEqual(expected, supplied)) {
        return res.status(401).json({
            success: false,
            message: "A valid admin password query parameter is required"
        })
    }

    next()
}
