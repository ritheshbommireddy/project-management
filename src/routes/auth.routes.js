const express = require('express');
const router = express.Router();
const validateRequest = require("../middleware/validateRequest");
const authControl = require("../controllers/auth.controller");
const validate = require("../validators/auth.validator");
const authenticate = require('../middleware/authenticate');

router.post('/register', validateRequest(validate.validateRegister), authControl.registerUser);
router.post('/login', validateRequest(validate.validateLogin), authControl.loginUser);
router.get('/me', authenticate, authControl.getCurrentUser);
module.exports = router;