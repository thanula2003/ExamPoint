//teacherRoutes.js
const router = require("express").Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/teacherController");

// Every route below requires a valid, approved teacher's token.
router.use(verifyToken, requireRole("teacher"));

router.get("/classes", ctrl.getMyClasses);
router.post("/classes", ctrl.createClass);
router.get("/classes/:classId", ctrl.getClassById);

router.get("/students/summary", ctrl.getEnrollmentSummary);

router.get("/classes/:classId/exams", ctrl.getExamsForClass);
router.post("/classes/:classId/exams", ctrl.createExam);
router.patch("/exams/:examId", ctrl.updateExam);
router.delete("/exams/:examId", ctrl.deleteExam);

router.get("/exams/:examId/papers", ctrl.getPapers);
router.put("/exams/:examId/papers", ctrl.savePapers);
router.get("/exams/:examId/results", ctrl.getExamResults);
router.get("/exams/:examId/results/pdf", ctrl.downloadExamResultsPDF);

router.get("/classes/:classId", ctrl.getClassById);
router.patch("/classes/:classId", ctrl.updateClass);
router.delete("/classes/:classId", ctrl.deleteClass);

module.exports = router;