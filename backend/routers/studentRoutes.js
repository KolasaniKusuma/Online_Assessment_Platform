const express = require('express');
const {
    getAllStudents,
    deleteStudent,
    updateExamPermission,
    createActivity,
    getAllStudentActivities,
    createProctor,
    getProctorByUserId,
    updateRole,
    getLoggedInStudentActivity, // ✅ new controller for student self activity
} = require('../controllers/studentController');

const authenticate = require('../middlewares/auth');
const router = express.Router();

// ✅ STUDENT ROUTES
router.get('/', authenticate(), getAllStudents);
router.delete('/:id', authenticate(), deleteStudent);
router.put('/permission/:id', authenticate(), updateExamPermission);

// ✅ ACTIVITY ROUTES
router.post('/activity', authenticate(), createActivity);
router.get('/activity', authenticate(), getAllStudentActivities);

// ✅ NEW: Get logged-in student's activity with name & email
//router.get('/my-activity', authenticate(), getLoggedInStudentActivity);

// ✅ ROLE ROUTES
router.put('/role/:id', authenticate(), updateRole);

// ✅ PROCTOR ROUTES
router.post('/proctor', authenticate(), createProctor);
router.get('/proctor/:id', authenticate(), getProctorByUserId);

module.exports = router;
