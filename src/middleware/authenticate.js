const { verifyAccessToken } = require("../Config/jwt");

const authenticate =  (req,res,next) => {
    try{
        const authHeader = req.headers.authorization;
        if(!authHeader || !authHeader.startsWith('Bearer ')){
            return res.status(401).json({error: 'Unauthorized'});
        }
        const token = authHeader.split(' ')[1];
        const decodedId = verifyAccessToken(token);
        req.user = {userId: decodedId.userId};
        next();
    }catch(error){
        res.status(401).json({message: "Invalid or Expired token"});
    }
}

module.exports = authenticate;