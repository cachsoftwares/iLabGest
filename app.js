/* modules import */
import express from 'express'
import dotenv from 'dotenv'
import handlebars from 'express-handlebars'
import path from 'path'
import {fileURLToPath} from 'url'
import bodyParser from 'body-parser'
import session from 'express-session'
import passport from 'passport'
import flash from 'connect-flash'
// import flash from 'connect-flash'

/* app config */
const app = express()

/* dotenv config */
dotenv.config()

/* handlebars config */
const hdb = handlebars.create({
    helpers: {
        eq: function(a, b) {
            return a === b
        },
        json: function(value) {
            return JSON.stringify(value)
        }
    },
    defaultLayout: 'main',
    extname: '.hbs'
})

app.engine('hbs', hdb.engine)
app.set('view engine', 'hbs')

/* filename & dirname */
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/* static files */
app.use(express.static(path.join(__dirname, 'public')))
app.use('/vendor/html5-qrcode', express.static(path.join(__dirname, 'node_modules', 'html5-qrcode')))

/* mongodb connect */
import mongoConnect from './helpers/database.help.js'
mongoConnect()

/* body-parser config */
app.use(bodyParser.urlencoded({extended: true}))
app.use(bodyParser.json())

/* session config */
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: true,
    saveUninitialized: true
}))

/* passport config */
import auth from './helpers/auth.help.js'
auth(passport)

app.use(passport.initialize())
app.use(passport.session())

/* flash config */
app.use(flash())

/* middlewares config */
app.use((req, res, next) => {
    res.locals.info_msg = req.flash('info_msg')
    res.locals.success_msg = req.flash('success_msg')
    res.locals.error_msg = req.flash('error_msg')
    res.locals.error = req.flash('error')
    res.locals.user = req.user || null
    next()
})

/* controllers import */
import * as appControllers from './controllers/app/app.controller.js'

/* helpers import */
import * as is from './helpers/mvc.help.js'

/* internal routes */
app.get('/', is.authed, appControllers.home)
app.get('/about', appControllers.about)

/* external routes */
import userRoutes from './routes/user/user.route.js'
import adminEmployeeRoutes from './routes/admin/employee.route.js'
import employeeLaboratoryRoutes from './routes/employee/laboratory.route.js'
import employeeEquipamentRoutes from './routes/employee/equipament.route.js'
import employeeInventoryRoutes from './routes/employee/inventory.route.js'
import employeeReportsRoutes from './routes/employee/reports.route.js'

app.use('/user', userRoutes)
app.use('/admin/employees', adminEmployeeRoutes)
app.use('/employee/laboratory', employeeLaboratoryRoutes)
app.use('/employee/equipament', employeeEquipamentRoutes)
app.use('/employee/inventory', employeeInventoryRoutes)
app.use('/employee/reports', employeeReportsRoutes)

/* app listen */
const PORT = 3025 || process.env.PORT
app.listen(PORT, () => console.log(`Server Fly - http://localhost:${PORT}`))