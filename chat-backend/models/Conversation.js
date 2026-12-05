import mongoose,{Schema} from 'mongoose'

const conversationSchema=new Schema(
    {
        participants:[
            {
                type:Schema.Types.ObjectId,
                ref:'user',
                required:true,
            },
        ],
        lastMessage:{
            type:Schema.Types.ObjectId,
            ref:'message',
            default:null,
        },       
    },
    {timestamps:true}
)

conversationSchema.index({participants:1,updatedAt:-1})

const conversation=mongoose.model(
    'conversation',
    conversationSchema
)

export default conversation