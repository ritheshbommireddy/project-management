const mongoose = require('mongoose');
const MONGO_URL = process.env.MONGODB_URL;

async function connectDB(){
    try{
       await mongoose.connect(MONGO_URL, {
        dbName: 'project-management'
       });
        console.log('Connected to DB');
    }catch(error){
        console.error("MONGODB Connection error: ", error);
        throw error;
    }
}

module.exports = connectDB;