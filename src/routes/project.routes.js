const express = require('express');
const authenticate = require('../middleware/authenticate');
const ProjectControl = require("../controllers/project.controller");
const router = express.Router();
router.post('/',authenticate, ProjectControl.createProject);
router.get('/',authenticate,ProjectControl.retrieveProjects);

module.exports = router;