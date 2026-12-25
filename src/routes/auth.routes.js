const express = require('express');
const router = express.Router();
const validateRequest = require("../middleware/validateRequest");
const registerUser = require("../controllers/auth.controller");

router.post('/register', validateRequest, registerUser);

module.exports = router;