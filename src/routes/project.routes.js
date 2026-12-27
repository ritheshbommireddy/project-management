const express = require('express');
const authenticate = require('../middleware/authenticate');
const ProjectControl = require("../controllers/project.controller");
const TaskControl = require("../controllers/task.controller");
const router = express.Router();
router.post('/',authenticate, ProjectControl.createProject);
router.get('/',authenticate,ProjectControl.retrieveProjects);
router.get('/:projectId', authenticate, ProjectControl.getProjectById);
router.patch('/:projectId', authenticate, ProjectControl.updateProject);
router.delete('/:projectId',authenticate, ProjectControl.deleteProject);
router.post('/:projectId/members',authenticate, ProjectControl.addMember);
router.delete('/:projectId/members/:userId',authenticate, ProjectControl.removeMember);
router.post('/:projectId/tasks',authenticate, TaskControl.createTask);
router.get('/:projectId/tasks', authenticate, TaskControl.retrieveTasks);
router.get('/:projectId/tasks/:taskId', authenticate, TaskControl.retrieveTaskById);
router.patch('/:projectId/tasks/:taskId',authenticate,TaskControl.updateTask);
router.delete('/:projectId/tasks/:taskId', authenticate, TaskControl.deleteTask);

module.exports = router;