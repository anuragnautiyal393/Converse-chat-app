import express from 'express'
import {requireAuth} from '../middleware/authMiddleware.js'
import {
    getConversations,
    createOrOpenConversation,
    getMessages,
    sendMessage,
    markMessagesAsRead,
} from '../controllers/messageController.js'
import { handleAttachmentUpload } from '../middleware/uploadMiddleware.js'


const router=express.Router()

router.use(requireAuth)

router.get('/conversations',getConversations)
router.post('/conversations',createOrOpenConversation)

router.get('/:conversationId',getMessages)
router.patch('/:conversationId/read',markMessagesAsRead)
router.post('/:conversationId',handleAttachmentUpload,sendMessage)

export default router
