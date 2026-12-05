import User from '../models/User.js'

export async function getUsers(req,res){
    try{
        const search=req.query.search?.trim()

        //Always exclude the currently logged-in user.
        const filter={
            _id:{$ne:req.user.id},
        }
        //If a search query exists,match name or email
        if(search){
            const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

            filter.$or=[
                {name:{$regex:escapedSearch,$options:'i'}},
                {email:{$regex:escapedSearch,$options:'i'}},
            ]
        }
        const users=await User.find(filter)
            .select('_id name email lastSeen')
            .sort({name:1})
            .limit(50)
            .lean()

            return res.status(200).json({users})
    }catch(error){
        console.error('Get users error',error.message)
        return res.status(500).json({
            message:'Failed to fetch users',
        })
    }
}