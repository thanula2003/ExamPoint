const router = require("express").Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/adminController");

// Every route below requires a valid admin token.
router.use(verifyToken, requireRole("admin"));

router.get("/teachers", ctrl.getTeachers);
router.get("/students", ctrl.getStudents);

router.patch("/teachers/:id/status", ctrl.updateTeacherStatus);
router.patch("/students/:id/status", ctrl.updateStudentStatus);

router.delete("/teachers/:id", ctrl.deleteTeacher);
router.delete("/students/:id", ctrl.deleteStudent);

module.exports = router;
