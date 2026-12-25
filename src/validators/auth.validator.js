const validator = require('validator');

const validate =  function(user){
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

module.exports = validate;