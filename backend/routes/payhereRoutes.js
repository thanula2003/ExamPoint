const router = require("express").Router();
const { handleNotify } = require("../controllers/payhereController");

// Deliberately public — PayHere calls this server-to-server. Trust comes
// from the md5 signature check inside handleNotify, not from auth here.
router.post("/notify", handleNotify);

module.exports = router;