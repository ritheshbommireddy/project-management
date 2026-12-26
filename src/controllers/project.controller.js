const projectService = require("../services/project.service");

const createProject = async (req,res) => {
    const {name, description} = req.body;
    const owner_id = req.user.userId;
    try{
        const newProject = await projectService.createProject(name, description, owner_id);
        res.status(201).json(newProject);
    }catch(error){
        res.status(400).json({error: error.message});
    }
}

module.exports = {
    createProject
}