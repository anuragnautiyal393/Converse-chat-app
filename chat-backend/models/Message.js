import mongoose,{Schema} from 'mongoose'

const messageSchema=new Schema(
    {
        conversation:{
            type:Schema.Types.ObjectId,
            ref:'conversation',
            required:true,
        },
        sender:{
            type:Schema.Types.ObjectId,
            ref:'user',
            required:true,
        },
        content:{
            type:String,
            trim:true,
            maxlength:5000,
            default:'',
        },

        attachments:[{
        url:{
            type:String,
            required:true,
        },
        
        publicId:{
            type:String,
            required:true,
        },

        fileName:{
            type:String,
            required:true,
        },

        fileType:{
            type:String,
            required:true,
        },

        fileSize:{
            type:Number,
            required:true,
        },
    }],

        readBy:[{
            type:Schema.Types.ObjectId,
            ref:'user',
        }]
    },
    {timestamps:true}
)

messageSchema.pre('validate', function () {
    if (
        !this.content?.trim() &&
        (this.attachments?.length ?? 0) === 0
    ) {
        this.invalidate(
            'content',
            'A message must contain text or an attachment'
        )
    }
})

messageSchema.index({conversation:1,createdAt:1})

const Message=mongoose.model('message',messageSchema)

export default Message