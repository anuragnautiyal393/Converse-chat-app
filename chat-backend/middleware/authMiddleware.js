import jwt from 'jsonwebtoken'

export const requireAuth=(req,res,next)=>{
    const authHeader=req.headers.authorization

    if(!authHeader?.startsWith('Bearer')){
        return res.status(401).json({
            message:'Authentication required',
        })
    }
    const token=authHeader.split(' ')[1]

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
                return res.status(401).json({
                    message:'Invalid authentication token',
                })
            }
            req.userId=userId
            req.user={id:userId}

            next()
    } catch{
        return res.status(401).json({
            message:'Invalid or expired token',
        })
    }
}