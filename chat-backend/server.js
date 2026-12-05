
import 'dotenv/config'
import express, { json } from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dns from 'node:dns'
import { createServer } from 'node:http'

import router from './routes/authRoutes.js'
import messageRouter from './routes/messageRoutes.js'
import userRouter from './routes/userRoutes.js'
import initializeSocket from './config/socket.js'

const PORT = process.env.PORT || 5000
const app = express()
const httpServer = createServer(app)

app.use(json())
app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
)

if (
  process.platform === 'win32' &&
  dns.getServers().includes('127.0.0.1')
) {
  dns.setServers(['1.1.1.1', '8.8.8.8'])
}

app.use('/api/auth', router)
app.use('/api/users', userRouter)
app.use('/api/messages', messageRouter)

// Initialize Socket.IO separately
initializeSocket(httpServer, app)

const dbURI = process.env.MONGO_URI

mongoose
  .connect(dbURI)
  .then(() => {
    httpServer.listen(PORT, () => {
      console.log('Server running on port', PORT)
    })
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err)
  })
