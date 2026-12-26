const { verifyAccessToken } = require("../Config/jwt");
const User = require("../models/userModel");

const authenticate = async (req,res,next) => {
    try{
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({error: 'Unauthorized'});
        }
        const token = authHeader.split(' ')[1];
        const decodedId = verifyAccessToken(token);
        const user = await User.findById(decodedId.userId);
        if(!user){
            return res.status(401).json({error: 'Unauthorized access'});
        }
        req.user = {userId: decodedId.userId};
        next();
    }catch(error){
        res.status(401).json({message: "Invalid or Expired token"});
    }
}

module.exports = authenticate;