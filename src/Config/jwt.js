const jwt = require('jsonwebtoken');
const KEY = process.env.JWT_SECRET;

const generateAccesstoken =  function(userId){
    const token =  jwt.sign(
        {userId: userId},
        KEY,
        {expiresIn : '1h'}
    );
    return token;
}

const verifyAccessToken =  function(token){
    return jwt.verify(token, KEY);
}

module.exports = {
    generateAccesstoken,
    verifyAccessToken
}