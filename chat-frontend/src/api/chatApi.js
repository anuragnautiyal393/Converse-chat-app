import api from './axiosClient'

/**
 * Conversation endpoints.
 *   GET  /chats                 -> { chats }     list of the current user's conversations
 *   POST /chats                 { userId }       -> { chat }   create/open a 1:1 conversation
 *   GET  /chats/:chatId/messages -> { messages }  message history (used later by Chat page)
 */

// export async function fetchConversations() {
//   const response = await api.get("/messages/conversations")

//   console.log(response.data)

//   return response.data.data
// }
export async function fetchConversations() {
  const { data } = await api.get("/messages/conversations")
  return data.conversations
}

export async function createOrOpenConversation(recipientId) {
  const { data } = await api.post(
    "/messages/conversations",
    { recipientId }
  )

  return data.data.conversation
}

export async function fetchMessages(conversationId) {
  const { data } = await api.get(
    `/messages/${conversationId}`
  )

  return data.data
}

export async function markMessagesAsRead(conversationId){
  const {data}=await api.patch(
    `/messages/${conversationId}/read`
  )

  return data
}

export async function sendMessage(conversationId, content, file = null) {
  const formData = new FormData()

  formData.append('content', content)

  if (file) {
    formData.append('attachment', file)
  }

  const { data } = await api.post(
    `/messages/${conversationId}`,
    formData,
    {
      headers: {
        'Content-Type': undefined,
      },
    }
  )

  return data.data.message
}
