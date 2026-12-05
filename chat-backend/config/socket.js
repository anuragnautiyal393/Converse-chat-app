import {Server} from 'socket.io'
import jwt from 'jsonwebtoken'
import Conversation from '../models/Conversation.js'
import User from '../models/User.js'

export default function initializeSocket(httpServer,app){
    const io=new Server(httpServer,{
        cors:{
            origin:'http://localhost:5173',
            methods:['GET','POST'],
            credentials:true,
        },
    })

    //Authenticate each socket using the existing jwt secret.
    io.use((socket,next)=>{
        const token=socket.handshake.auth?.token

        if(!token){
            return next(new Error('Authentication required'))
        }
        try{
            const decodedToken=jwt.verify(
                token,
                process.env.JWT_SECRET
            )

            const userId=
                decodedToken.id ||
                decodedToken._id ||
                decodedToken.userId

            if(!userId){
                return next(new Error('Invalid authentication token'))
            }

            socket.data.userId=String(userId)
            next()
        } catch{
            next(new Error('Invalid or expired token'))
        }
    })

    //Make Socket.IO accessible to backend controllers
    app.set('io',io)

    const onlineUsers=new Map()

    io.on('connection',(socket)=>{
        const userId=socket.data.userId

        console.log('socket connected:',socket.id)

        if(!onlineUsers.has(userId)){
            onlineUsers.set(userId,new Set())
        }

        onlineUsers.get(userId).add(socket.id)

        socket.join(`user:${userId}`)

        io.emit('online-users',Array.from(onlineUsers.keys()))

        socket.on('join-conversation',async (conversationId)=>{
            try{
                if(!conversationId) return

                //Verify that this user belongs to the conversation.
                const conversation=await Conversation.findOne({
                    _id:conversationId,
                    participants:socket.data.userId,
                }).select('_id')

                if(!conversation){
                    socket.emit('conversation-error',{
                        message:'Conversation not found or access denied',
                    })
                    return
                }

                socket.join(`conversation:${conversationId}`)

                console.log(`User ${socket.data.userId} joined conversation ${conversationId}`)
            } catch(error){
                console.error('Join conversation error:',error.message)
            }
        })

        socket.on('leave-conversation',(conversationId)=>{
            if(conversationId){
                socket.leave(`conversation:${conversationId}`)
            }
        })

       async function getAuthorizedRoom(conversationId){
        if(!conversationId) return null

        const conversation=await Conversation.findOne({
            _id:conversationId,
            participants:socket.data.userId,
        }).select('_id')

        return conversation ? `conversation:${conversationId}`:null
       }

       socket.on('typing', async(conversationId)=>{
            try{
                const room=await getAuthorizedRoom(conversationId)
                if(!room) return

                socket.to(room).emit('user-typing',{
                    conversationId:String(conversationId),
                    userId:socket.data.userId,
                })
            } catch(error){
                console.error('Typing event error:',error.message)
            }
       })

       socket.on('stop-typing',async(conversationId)=>{
            try{
                const room=await getAuthorizedRoom(conversationId)
                if(!room) return

                socket.to(room).emit('user-stop-typing',{
                    conversationId:String(conversationId),
                    userId:socket.data.userId,
                })
            } catch(error){
                console.error('Stop-typing event error:',error.message)
            }
       })

        socket.on('disconnect',async (reason)=>{
            console.log('socket disconnected:',socket.id,reason)

            const userSockets=onlineUsers.get(userId)

            if(!userSockets) return

            userSockets.delete(socket.id)

            if(userSockets.size===0){
                onlineUsers.delete(userId)

                const lastSeen= new Date()

                try{
                    await User.findByIdAndUpdate(userId,{lastSeen})

                    io.emit('online-users',Array.from(onlineUsers.keys()))

                    io.emit('user-offline',{
                        userId,
                        lastSeen,
                    })
                } catch(error){
                    console.error('Last-seen update error:',error.message)
                }
            }
        })
    })
    return io
}