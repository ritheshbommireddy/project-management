const User = require("../models/userModel");
const bcrypt = require("bcryptjs");
const {generateAccesstoken} = require("../Config/jwt");

const registerUser = async function(name, email, password){
    email = email.trim().toLowerCase();
    const exist = await User.findOne({email});
    if(exist){
        throw new Error('User already Registered');
    }
    const hashPass = await bcrypt.hash(password, 10);

    const newUser = new User({
        name,
        email,
        password: hashPass,
    });
    await newUser.save();
    return newUser;
}

const loginUser = async function(email, password){
    email = email.trim().toLowerCase();
    const user = await User.findOne({email});
    if(!user){
        throw new Error('Invalid email or password');
    }
    const isCorrect = await bcrypt.compare(password, user.password);
    if(!isCorrect){
        throw new Error('Invalid email or password');
    }
    const token = generateAccesstoken(user._id);
    return {
        token,
        id:user._id,
        name: user.name,
        email: user.email
    }
}

const getUserById = async function(userId){
    if(!userId){
        throw new Error('User not found');
    }
    const user = await User.findOne({_id: userId});
    if(!user){
        throw new Error('User not found');
    }
    return {
        userId : user._id,
        name: user.name,
        email: user.email
    };
}

module.exports = {registerUser,
    loginUser,
    getUserById
}