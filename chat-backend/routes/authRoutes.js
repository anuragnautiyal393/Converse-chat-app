import {Router} from 'express';
import authController from '../controllers/authControllers.js'
import {requireAuth} from '../middleware/authMiddleware.js';
import { getMe, updateProfile } from '../controllers/authControllers.js';

const router=Router();

router.route('/register').post(authController.signup_post);
router.route('/login').post(authController.login_post);
router.route('/me').get(requireAuth,getMe)
router.route('/profile').put(requireAuth,updateProfile)

export default router;