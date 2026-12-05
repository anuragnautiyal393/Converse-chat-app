import multer from 'multer'

const allowedTypes=[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
]

const storage=multer.memoryStorage()

const fileFilter=(req,file,cb)=>{
    if(!allowedTypes.includes(file.mimetype)){
        return cb(
            new Error('Unsupported file type'),
            false
        )
    }
    cb(null,true)
}

const upload=multer({
    storage,
    fileFilter,
    limits:{
        fileSize:10*1024*1024,
    },
})

export function handleAttachmentUpload(req,res,next){
    upload.single('attachment')(req,res,(error)=>{
        if(error instanceof multer.MulterError){
            const status=error.code=== 'LIMIT_FILE_SIZE' ? 413:400

            return res.status(status).json({
                message:
                    error.code=== 'LIMIT_FILE_SIZE'
                        ? 'File size cannot exceed 10 MB'
                        : error.message,
            })
        }

        if(error){
            return res.status(400).json({
                message:error.message,
            })
        }
        next()
    })
}