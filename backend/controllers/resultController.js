const User = require('../models/User'); // Adjust the path as necessary
const Submission = require('../models/Submission'); // Adjust the path as necessary
const Exam = require('../models/Exam'); // Adjust the path as necessary

exports.getResultById = async (req, res) => {
    const { id } = req.params; // Extract userId from request parameters

    try {
        // ✅ Find user by ID (Fixed the object usage)
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        // ✅ Find submissions for the specific user
        const results = await Submission.find({ userId: id });
        if (results.length === 0) {
            return res.status(404).json({ error: 'No results found for this user.' });
        }

        // ✅ Process results to include exam details
        const resultsWithExamDetails = await Promise.all(results.map(async (result) => {
            const exam = await Exam.findById(result.examId);

            return {
                ...result.toObject(),
                exam: exam ? {
                    _id: exam._id,
                    name: exam.name,
                    subject: exam.subject,
                    date: exam.date,
                    // Include other exam details as needed
                } : null,
            };
        }));

        // ✅ Prepare the final response object (optimized for required data)
        const response = {
            user: {
                name: user.name,
                email: user.email
            },
            results: resultsWithExamDetails,
        };

        res.status(200).json(response);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};
