const router = require("express").Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/teacherController");

// Every route below requires a valid, approved teacher's token.
router.use(verifyToken, requireRole("teacher"));

router.get("/classes", ctrl.getMyClasses);
router.post("/classes", ctrl.createClass);

module.exports = router;