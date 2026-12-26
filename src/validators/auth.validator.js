const validator = require('validator');

const validateRegister =  function(user){
    const {name, email, password} = user;
    if(!name || !name.trim()){
        throw new Error('Name is required');
    }
    if(!validator.isEmail(email)){
        throw new Error('A valid email is required');
    }
    if(!password || typeof password != 'string'){
        throw new Error('Password is required');
    }
    if(!validator.isStrongPassword(password, {
        minSymbols: 0,
        minLength: 8,
    })){
        throw new Error('A valid password is required');
    }
    return true;
};

const validateLogin = function(user){
    const {email, password} = user;
    if(!email || !password ){
        throw new Error('Invalid Email or Password');
    }
    if(typeof email !== 'string' || typeof password !== 'string'){
        throw new Error('Invalid Email or password');
    }
    if(!validator.isEmail(email)){
        throw new Error('Invalid Email or Password');
    }
    return true;
}

module.exports = {validateRegister,
    validateLogin
}