const env = require('dotenv');
env.config();
const connectDB = require('./Config/db');
const app = require('./app');
const PORT = process.env.PORT || 3030;

connectDB()
.then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
})
.catch((err) => {
    console.log('MONGODB Connection error: ',err);
});
