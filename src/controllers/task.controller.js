const taskService = require("../services/task.services");

const createTask = async (req,res) => {
    const projectId = req.params.projectId;
    const requesterId = req.user.userId;
    const task = req.body;
    try{
        const newTask = await taskService.createTask(projectId, requesterId, task);
        res.status(201).json(newTask);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const retrieveTasks = async (req,res) => {
    const projectId = req.params.projectId;
    const requesterId = req.user.userId;
    try{
        const tasks = await taskService.retrieveTasks(projectId,requesterId,req.query);
        res.status(200).json(tasks);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const retrieveTaskById = async (req,res) => {
    const projectId = req.params.projectId;
    const taskId = req.params.taskId;
    const requesterId = req.user.userId;
    try{
        const task = await taskService.retrieveTaskById(projectId, taskId, requesterId);
        res.status(200).json(task);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const updateTask = async (req,res) => {
    const {projectId, taskId} = req.params;
    const requesterId = req.user.userId;
    const updates = req.body;
    try{
        const updatedTask = await taskService.updateTask(projectId,taskId,requesterId,updates);
        res.status(200).json(updatedTask);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const deleteTask = async (req,res) => {
    const {projectId, taskId} = req.params;
    const requesterId = req.user.userId;
    try{
        const result = await taskService.deleteTask(projectId, requesterId, taskId);
        res.status(200).json(result);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const retrieveTaskActivities = async (req,res) => {
    const {projectId, taskId} = req.params;
    const requesterId = req.user.userId;
    try{
        const taskactivities = await taskService.retrieveTaskActivities(projectId,taskId,requesterId, req.query);
        res.status(200).json(taskactivities);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

const softDelete = async (req,res) => {
    const {projectId, taskId} = req.params;
    const requesterId = req.user.userId;
    try{
        const result = await taskService.softDelete(projectId,taskId, requesterId);
        res.status(200).json(result);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

module.exports = {
    createTask,
    retrieveTasks,
    retrieveTaskById,
    updateTask,
    deleteTask,
    retrieveTaskActivities,
    softDelete
}