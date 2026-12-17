import bcrypt from "bcryptjs"
import {db} from "../db.js"
import jwt from "jsonwebtoken"
import { randomBytes } from "node:crypto"


export { register } from "./auth2.js"

const production = process.env.NODE_ENV === "production" || Boolean(process.env.RAILWAY_ENVIRONMENT_ID)
if (production && !process.env.JWT_SECRET) {
    throw new Error("Set JWT_SECRET before starting the production server.")
}
const tokenSecret = process.env.JWT_SECRET || randomBytes(32).toString("hex")
const cookieOptions = { httpOnly: true, sameSite: "lax", secure: production }

export const requireUser = (req, res, next) => {
    const token = req.cookies.access_token
    if (!token) return res.status(401).json("Please log in to manage posts.")

    try {
        const { id } = jwt.verify(token, tokenSecret, { algorithms: ["HS256"] })
        if (!Number.isInteger(id)) return res.status(401).json("Please log in again.")
        req.userId = id
    } catch {
        return res.status(401).json("Please log in again.")
    }

    next()
}

export const login = (req, res) => {
    const q = "SELECT * FROM `user` WHERE username = ?"

    db.query(q, [req.body.username], (err, data) => {
        if(err) {
            console.error("Could not look up the user", err.code)
            return res.status(500).json("Could not log in. Please try again.")
        }
        if(data.length === 0) return res.status(404).json("User not found")

        const isPasswordCorrect = bcrypt.compareSync(req.body.password, data[0].password)

        if(!isPasswordCorrect) return res.status(400).json("Wrong username or password!")

        const token = jwt.sign({id: data[0].id}, tokenSecret)
        const {password, ...other} = data[0]

        res.cookie("access_token", token, cookieOptions).status(200).json(other)
    })

}

export const logout = (_req, res) => {
   
    res.clearCookie("access_token", cookieOptions).status(200).json("User has been logged out.")
       
}
