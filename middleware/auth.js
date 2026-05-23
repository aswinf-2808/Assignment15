const jwt = require('jsonwebtoken')
const User = require('../models/User')

const checkUser = async (req, res, next) => {

    const token = req.cookies.jwt

    if (token) {

        jwt.verify(token, process.env.JWT_SECRET, async (err, decodedToken) => {

            if (err) {

                res.locals.user = null
                next()

            } else {

                const user = await User.findById(decodedToken.id)

                res.locals.user = user

                next()
            }

        })

    } else {

        res.locals.user = null
        next()
    }
}

const requireAuth = (req, res, next) => {

    const token = req.cookies.jwt

    if (token) {

        jwt.verify(token, process.env.JWT_SECRET, (err) => {

            if (err) {

                res.redirect('/login')

            } else {

                next()
            }

        })

    } else {

        res.redirect('/login')
    }
}

const authorize = (...roles) => {

    return (req, res, next) => {

        if (!res.locals.user || !roles.includes(res.locals.user.role)) {

            return res.send("Access Denied")
        }

        next()
    }
}

module.exports = {
    checkUser,
    requireAuth,
    authorize
}