const router = require("express").Router();
const { verifyToken, requireRole } = require("../middleware/auth");
const ctrl = require("../controllers/studentController");

// Every route below requires a valid, approved student's token.
router.use(verifyToken, requireRole("student"));

router.get("/classes", ctrl.getAllClasses);
router.get("/my-classes", ctrl.getMyClasses);
router.post("/enroll", ctrl.enroll);

router.post("/enroll/:enrollmentId/checkout", ctrl.createCheckout);
router.post("/enroll/:enrollmentId/confirm-payment", ctrl.confirmPayment);

module.exports = router;