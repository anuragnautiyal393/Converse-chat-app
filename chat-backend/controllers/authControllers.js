import User from '../models/User.js'
import createToken from '../utils/generatedToken.js';

//SIGNUP
const signup_post=async(req,res,next)=>{
    const {name,email,password}=req.body;

    try{
        const user=await User.create({name,email,password});

        const token=createToken(user._id)

        await user.save();

        res.status(201).json({user:
            {
            id: user._id,
            name: user.name,
            email: user.email
            },
            token});
        }
    catch(err){
        next(err);
    }
}

//LOGIN
const login_post=async(req,res,next)=>{
    const {email,password}=req.body;

    try{
        const user=await User.login(email,password);

        await user.save();

        const token=createToken(user._id)

        res.status(200).json({user: {
        id: user._id,
        name: user.name,
        email: user.email
    },
    token})

    }
    catch(err){
        next(err);
    }
}

export async function getMe(req,res){
    try{
        const user=await User.findById(req.user.id)
            .   select('_id name email')

            if(!user){
                return res.status(404).json({
                    message:'User not found',
                })
            }

            return res.status(200).json({
                user:{
                    id:user._id,
                    name:user.name,
                    email:user.email,
                },
            })
    } catch(error){
        console.error('Get current user error:',error)
        return res.status(500).json({
            message:'Failed to fetch current user',
        })
    }
}

export async function updateProfile(req,res){
    const name=typeof req.body?.name==='string' ? req.body.name.trim() : ''

    if(!name){
        return res.status(400).json({
            message:'Display name is required',
        })
    }

    try{
        const user=await User.findByIdAndUpdate(
            req.user.id,
            {name},
            {new:true,runValidators:true}
        ).select('_id name email')

        if(!user){
            return res.status(404).json({
                message:'User not found',
            })
        }

        return res.status(200).json({
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
            },
        })
    } catch(error){
        if(error.name==='ValidationError'){
            return res.status(400).json({
                message:error.message,
            })
        }

        console.error('Update profile error:',error)
        return res.status(500).json({
            message:'Failed to update profile',
        })
    }
}

export default{
    signup_post,
    login_post
}