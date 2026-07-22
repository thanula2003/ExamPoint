//studentRoutes.js
const router = require("express").Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/studentController");
const examCtrl = require("../controllers/studentExamController");

// Every route below requires a valid, approved student's token.
router.use(verifyToken, requireRole("student"));

router.get("/classes", ctrl.getAllClasses);
router.get("/my-classes", ctrl.getMyClasses);
router.post("/enroll", ctrl.enroll);

router.post("/enroll/:enrollmentId/checkout", ctrl.createCheckout);
router.post("/enroll/:enrollmentId/confirm-payment", ctrl.confirmPayment);

// Exams: list (upcoming/ongoing/completed across all paid enrollments),
// exam-room metadata, questions (only once started), and submission.
router.get("/exams", examCtrl.getMyExams);
router.get("/exams/:examId", examCtrl.getExamForRoom);
router.get("/exams/:examId/questions", examCtrl.getExamQuestions);
router.post("/exams/:examId/submit", examCtrl.submitExam);
router.get("/exams/:examId/result/pdf", ctrl.downloadMyResultPDF);



module.exports = router;