const express = require('express');
const router = express.Router();
const validateRequest = require("../middleware/validateRequest");
const authControl = require("../controllers/auth.controller");
const validate = require("../validators/auth.validator");

router.post('/register', validateRequest(validate.validateRegister), authControl.registerUser);
router.post('/login', validateRequest(validate.validateLogin), authControl.loginUser);

module.exports = router;