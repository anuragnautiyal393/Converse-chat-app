
import mongoose from 'mongoose'
import User from '../models/User.js'
import Conversation from '../models/Conversation.js'
import Message from '../models/Message.js'
import cloudinary from '../config/cloudinary.js'

function formatConversation(conversation, currentUserId) {
  const data = conversation.toObject()

  // Find the other person in this conversation.
  const participant = data.participants.find(
    (person) => String(person._id) !== String(currentUserId)
  )

  return {
    ...data,
    participant: participant || null,
   lastMessage: data.lastMessage
  ? {
      ...data.lastMessage,
      text:
        data.lastMessage.content ||
        (data.lastMessage.attachments?.length
          ? `📎 ${data.lastMessage.attachments[0].fileName}`
          : ''),
    }
  : null,
  }
}


// GET /api/messages/conversations

export async function getConversations(req, res) {
  try {
    const conversations = await Conversation.find({
      participants: req.user.id,
    })
      .populate('participants', 'name email lastSeen')
      .populate('lastMessage')
      .sort({ updatedAt: -1 })

    const formattedConversations = conversations.map(
      (conversation) => formatConversation(conversation, req.user.id)
    )

    return res.status(200).json({
      conversations: formattedConversations,
    })
  } catch (error) {
    console.error('Get conversations error:', error)
    return res.status(500).json({
      message: 'Failed to fetch conversations',
    })
  }
}


// POST /api/messages/conversations
export async function createOrOpenConversation(req, res) {
  try {
    const { recipientId } = req.body

    if (
      !recipientId ||
      !mongoose.Types.ObjectId.isValid(recipientId)
    ) {
      return res.status(400).json({
        message: 'A valid recipientId is required',
      })
    }

    if (recipientId === String(req.user.id)) {
      return res.status(400).json({
        message: 'You cannot start a conversation with yourself',
      })
    }

    const recipient = await User.findById(recipientId)

    if (!recipient) {
      return res.status(404).json({
        message: 'Recipient not found',
      })
    }

    let conversation = await Conversation.findOne({
      participants: {
        $all: [req.user.id, recipientId],
      },
      $expr: {
        $eq: [{ $size: '$participants' }, 2],
      },
    })

    if (!conversation) {
      conversation = await Conversation.create({
        participants: [req.user.id, recipientId],
      })
    }

    await conversation.populate('participants', 'name email lastSeen')
    await conversation.populate('lastMessage')

    return res.status(200).json({
      data: { conversation: formatConversation(conversation, req.user.id),},
    })
  } catch (error) {
    console.error('Create conversation error:', error)
    return res.status(500).json({
      message: 'Failed to create conversation',
    })
  }
}

// GET /api/messages/:conversationId
export async function getMessages(req, res) {
  try {
    const { conversationId } = req.params

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: 'Invalid conversation ID',
      })
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user.id,
    })

    if (!conversation) {
      return res.status(404).json({
        message: 'Conversation not found',
      })
    }

    const messages = await Message.find({
      conversation: conversationId,
    })
      .populate('sender', 'name email')
      .sort({ createdAt: 1 })

    await conversation.populate('participants', 'name email lastSeen')
    const participant = conversation.participants.find(
      (person) => String(person._id) !== String(req.user.id)
    )

    return res.status(200).json({
      data: { messages, participant },
    })
  } catch (error) {
    console.error('Get messages error:', error)
    return res.status(500).json({
      message: 'Failed to fetch messages',
    })
  }
}

export async function markMessagesAsRead(req,res){
  try{
    const {conversationId}=req.params
    const userId=req.user.id

    if(!mongoose.Types.ObjectId.isValid(conversationId)){
      return res.status(400).json({
        message:'Invalid conversation ID',
      })
    }

    const conversation=await Conversation.findOne({
      _id:conversationId,
      participants:userId,
    })

    if(!conversation){
      return res.status(404).json({
        message:'Conversation not found',
      })
    }

    const result=await Message.updateMany(
      {
        conversation:conversationId,
        sender:{$ne:userId},
        readBy:{$ne:userId},
      },
      {
        $addToSet:{readBy:userId},
      }
    )
    if(result.modifiedCount>0){
      const io=req.app.get('io')

      io?.to(`conversation:${conversationId}`)
        .emit('messages-read',{
          conversationId,
          readerId: String(userId),
        })
    }
    return res.status(200).json({
      message:'Messages marked as read',
      modifiedCount:result.modifiedCount,
    })
  } catch(error){
    console.error('Mark messages as read error:',error)

    return res.status(500).json({
      message:'Failed to mark messages as read',
    })
  }
}

function uploadToCloudinary(file){
  return new Promise((resolve,reject)=>{
    const stream=cloudinary.uploader.upload_stream(
      {
        resource_type:'auto',
        folder:'converse/attachments',
      },
      (error,result)=>{
        if(error) return reject(error)
          resolve(result)
      }
    )
    stream.end(file.buffer)
  })
}

// POST /api/messages/:conversationId
export async function sendMessage(req, res) {
  let uploadedAsset=null
  try {
    const { conversationId } = req.params
    const content =
      typeof req.body.content === 'string'
        ? req.body.content.trim()
        : ''

    if (!mongoose.Types.ObjectId.isValid(conversationId)) {
      return res.status(400).json({
        message: 'Invalid conversation ID',
      })
    }

if (content.length > 5000) {
    return res.status(400).json({
        message: 'Message cannot exceed 5000 characters',
    })
}

if (!content && !req.file) {
    return res.status(400).json({
        message: 'Message must contain text or an attachment',
    })
}

    if(!content && !req.file){
      return res.status(400).json({
        message:'Message must contain text or an attachment',
      })
    }

    const conversation = await Conversation.findOne({
      _id: conversationId,
      participants: req.user.id,
    })

    if (!conversation) {
      return res.status(404).json({
        message: 'Conversation not found',
      })
    }

    const attachments=[]

    if(req.file){
      uploadedAsset=await uploadToCloudinary(req.file)

      attachments.push({
        url:uploadedAsset.secure_url,
        publicId:uploadedAsset.public_id,
        fileName:req.file.originalname,
        fileType:req.file.mimetype,
        fileSize:req.file.size,
      })
    }

    const message = await Message.create({
      conversation: conversationId,
      sender: req.user.id,
      content,
      attachments,
    })

    conversation.lastMessage = message._id
    await conversation.save()

    
await message.populate('sender', 'name email')

// Emit the saved message to everyone in this conversation's room.
const io = req.app.get('io')
io?.to(`conversation:${conversationId}`).except(`user:${req.user.id}`).emit('new-message', {
  message,
})

return res.status(201).json({
  data: { message },
})

  } catch (error) {
    console.error('Send message error:', error)

    //Clean up the uploaded file if message creation fails
    if(uploadedAsset){
      try{
        await cloudinary.uploader.destroy(
          uploadedAsset.public_id,
          {
            resource_type:uploadedAsset.resource_type,
          }
        )
      } catch(cleanupError){
        console.error('Cloudinary cleanup error:', cleanupError)
      }
    }

    return res.status(500).json({
      message: 'Failed to send message',
    })
  }
}
