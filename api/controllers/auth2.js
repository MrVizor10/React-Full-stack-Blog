import bcrypt from "bcryptjs"
import {db} from "../db.js"

export const register = (req, res) => {
    
    const { username, email, password } = req.body ?? {}
    if ([username, email, password].some(value => typeof value !== "string" || !value)) {
        return res.status(400).json("Username, email, and password are required.")
    }

    const findUser = "SELECT 1 FROM `user` WHERE email = ? OR username = ? LIMIT 1"
    db.execute(findUser, [email, username], (err, users) => {
        if (err) {
            console.error("Could not check for an existing user", err.code)
            return res.status(500).json("Could not register. Please try again.")
        }
        if (users.length) return res.status(409).json("User already exists!")

        const hash = bcrypt.hashSync(password, 10)
        const insertUser = "INSERT INTO `user` (username, email, password) VALUES (?, ?, ?)"
        db.execute(insertUser, [username, email, hash], (err) => {
            if (err) {
                console.error("Could not create the user", err.code)
                return res.status(500).json("Could not register. Please try again.")
            }
            return res.status(200).json("User has been created.")
        })
    })

}

export const login = (req, res) => {
    
}

export const logout = (req, res) => {
    
}
