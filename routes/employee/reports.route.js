import { Router } from 'express'
import { employee as isEmployee } from '../../helpers/mvc.help.js'
import * as reportsController from '../../controllers/employee/reports.controller.js'

const router = Router()

router.get('/read', isEmployee, reportsController.readReports)

export default router
