import express from 'express'
import { requireAuth } from '../middleware/authMiddleware.js'
import {getUsers} from '../controllers/userControllers.js'

const router=express.Router()

router.use(requireAuth)

router.get('/',getUsers)

export default router