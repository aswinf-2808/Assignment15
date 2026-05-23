const express = require('express')
const router = express.Router()

const jwt = require('jsonwebtoken')

const User = require('../models/User')

const {
    checkUser,
    requireAuth,
    authorize
} = require('../middleware/auth')

const createToken = (id) => {

    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: '1d' }
    )
}

// ================= HOME =================
router.get('/', checkUser, (req, res) => {
    res.render('home')
})

// ================= SIGNUP =================
router.get('/signup', (req, res) => {
    res.render('signup')
})

router.post('/signup', async (req, res) => {

    const { name, email, password, role } = req.body

    try {

        const user = await User.create({
            name,
            email,
            password,
            role
        })

        const token = createToken(user._id)

        res.cookie('jwt', token, {
            httpOnly: true
        })

        res.json({
            message: "Signup Success"
        })

    } catch (err) {

        res.json({
            message: "Signup Failed"
        })
    }
})

// ================= LOGIN =================
router.get('/login', (req, res) => {
    res.render('login')
})

router.post('/login', async (req, res) => {

    const { email, password } = req.body

    try {

        const user = await User.findOne({ email })

        if (!user) {
            return res.json({ message: "Email Not Found" })
        }

        const auth = await user.matchPassword(password)

        if (!auth) {
            return res.json({ message: "Wrong Password" })
        }

        const token = createToken(user._id)

        res.cookie('jwt', token, {
            httpOnly: true
        })

        res.json({
            message: "Login Success"
        })

    } catch (err) {
        res.json({ message: "Login Failed" })
    }
})

// ================= LOGOUT =================
router.get('/logout', (req, res) => {
    res.cookie('jwt', '', { maxAge: 1 })
    res.redirect('/login')
})

// ================= VIEW STUDENTS (TEACHER) =================
router.get(
    '/students',
    checkUser,
    requireAuth,
    authorize('teacher'),

    async (req, res) => {

        try {

            const response = await fetch('http://localhost:3000/students')
            const result = await response.json()

            // 🔥 FIX: ensure array format
            const students = Array.isArray(result) ? result : []

            res.render('students', { students })

        } catch (err) {

            console.log("Students fetch error:", err)

            res.render('students', { students: [] })
        }
    }
)

// ================= ADD STUDENT PAGE (STUDENT ONLY) =================
router.get(
    '/addstudent',
    checkUser,
    requireAuth,
    authorize('student'),

    (req, res) => {
        res.render('addstudent')
    }
)

// ================= ADD STUDENT POST =================
router.post(
    '/addstudent',
    checkUser,
    requireAuth,
    authorize('student'),

    async (req, res) => {

        const { name, rollno, course } = req.body

        const studentData = {
            name,
            rollno,
            course,
            age: 20,
            city: "Chennai",
            email: `${name}@gmail.com`
        }

        try {

            await fetch('http://localhost:3000/students/add', {

                method: 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(studentData)
            })

            res.redirect('/')

        } catch (err) {
            console.log("Add student error:", err)
        }
    }
)

module.exports = router