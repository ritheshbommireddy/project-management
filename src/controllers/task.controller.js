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
        const tasks = await taskService.retrieveTasks(projectId,requesterId);
        res.status(200).json(tasks);
    }catch(error){
        res.status(error.statusCode || 500).json({error: error.message});
    }
}

module.exports = {
    createTask,
    retrieveTasks
}