const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const dotenv = require("dotenv");

// Import DB Connection
const connectDB = require("./config/db");

// Import Routers
const userRoutes = require('./routers/userRoute');
const examRouter = require("./routers/examRoute");
const studentRoutes = require('./routers/studentRoutes');
const questionRoute = require('./routers/quetionRoute');
const resultRoute = require('./routers/resultsRoute');

// Config and Connect
dotenv.config();
connectDB();

const app = express();
app.use(cors());

// Parse JSON & URL Encoded
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Mount Routes
app.use('/api/auth', userRoutes);          // Auth & User APIs
app.use('/api/exam', examRouter);          // Exam APIs
app.use('/api/questions', questionRoute);  // Questions
app.use('/api/students', studentRoutes);   // Students & Activity
app.use('/api/result', resultRoute);       // Results

// Run Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on the port ${PORT}`);
});
