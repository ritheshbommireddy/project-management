const validateRequest = (fn) => {
    return (req,res,next) => {
        try{
            const user = req.body;
            fn(user);
            next();
        }catch(error){
            res.status(400).json({error: error.message});
        }
    };
};

module.exports = validateRequest;