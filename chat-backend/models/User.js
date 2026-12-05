import mongoose , {Schema} from 'mongoose';
import validator from 'validator'
import bcrypt from 'bcrypt';

const userSchema=new Schema({
    email:{
        type:String,
        required:[true,'Please enter an email'],
        unique:true,
        lowercase:true,
        validate:[validator.isEmail,'Please enter a valid email']
    },

    password:{
        type:String,
        required:[true,'Please enter a Password'],
        minlength:[6,'Minimum password length is 6 characters']
    },

    name:{
        type:String,
        required:[true,'Please enter the Full Name'],
        trim:true
    },

    lastSeen:{
        type:Date,
        default:null,
    }

});

//fire a function to hash password
userSchema.pre('save',async function(){
    if(!this.isModified('password')){
        return;
    }
    const salt=await bcrypt.genSalt();
    this.password=await bcrypt.hash(this.password,salt);
});

//static method to login user

userSchema.statics.login=async function(email,password){
    const user=await this.findOne({email});
    if(user){
        const auth=await bcrypt.compare(password,user.password)

        if(auth){
            return user;
        }
        throw Error('incorrect password')
    }
    throw Error('incorrect email')
}

const User=mongoose.model('user',userSchema);

export default User;