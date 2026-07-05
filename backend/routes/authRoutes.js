const router = require("express").Router();
const { adminLogin, teacherLogin, studentLogin, teacherRegister, studentRegister } = require("../controllers/authController");

router.post("/admin/login", adminLogin);
router.post("/teacher/login", teacherLogin);
router.post("/student/login", studentLogin);
router.post("/teacher/register", teacherRegister);
router.post("/student/register", studentRegister);

module.exports = router;