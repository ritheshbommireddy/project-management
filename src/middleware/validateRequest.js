const validate = require("../validators/auth.validator");

const validateRequest = async (req,res,next) => {
    try{
        const user = req.body;
        if(validate(user)){
            next();
        }
    }catch(error){
        res.status(400).json({error: error.message});
    }
};

module.exports = validateRequest;