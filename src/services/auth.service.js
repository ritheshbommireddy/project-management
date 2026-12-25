const User = require("../models/userModel");
const bcrypt = require("bcryptjs");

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

module.exports = registerUser;