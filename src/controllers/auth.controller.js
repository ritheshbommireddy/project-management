const authService = require("../services/auth.service");

const registerUser = async (req, res) => {
    const {name, email, password} = req.body;

    try{
        const newUser = await authService.registerUser(name, email, password);
        res.status(201).json({
            message: "User registered successfully",
            id: newUser._id,
            name: name,
            email: email,
        })
    }catch(error){
        res.status(400).json({message: error.message});
    }
}

const loginUser = async (req, res) => {
    const {email, password} = req.body;
    try{
        const user = await authService.loginUser(email, password);
        res.status(200).json(user);
    }catch(error){
        res.status(400).json({message: error.message});
    }
}

const getCurrentUser = async (req,res) => {
    const {userId} = req.user;
    try{
        const user = await authService.getUserById(userId);
        res.status(200).json(user);
    }catch(error){
        res.status(404).json({message: error.message});
    }
}

module.exports = {registerUser,
    loginUser,
    getCurrentUser
}