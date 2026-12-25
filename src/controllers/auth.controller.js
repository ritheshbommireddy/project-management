const registerUserService = require("../services/auth.service");

const registerUser = async (req, res) => {
    const {name, email, password} = req.body;

    try{
        const newUser = await registerUserService(name, email, password);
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

module.exports = registerUser;