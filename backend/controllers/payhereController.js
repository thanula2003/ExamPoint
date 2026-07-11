const pool = require("../config/db");
const { verifyNotifySignature } = require("../utils/payhere");

/**
 * PayHere calls this directly, server-to-server, after a payment attempt —
 * this is the ONLY place payment_status is allowed to become "paid". It is
 * deliberately NOT behind verifyToken: PayHere isn't one of our users and
 * doesn't have a JWT. Trust comes entirely from the md5 signature check
 * below, not from who's calling.
 *
 * status_code meanings (per PayHere docs):
 *   2  = success
 *   0  = pending
 *  -1  = canceled
 *  -2  = failed
 *  -3  = charged back
 */
exports.handleNotify = async (req, res) => {
  const {
    merchant_id,
    order_id,
    payhere_amount,
    payhere_currency,
    status_code,
    md5sig,
  } = req.body;

  const { PAYHERE_MERCHANT_ID, PAYHERE_MERCHANT_SECRET } = process.env;

  try {
    if (!merchant_id || !order_id || !payhere_amount || !payhere_currency || !status_code || !md5sig) {
      console.warn("PayHere notify: missing fields", req.body);
      return res.status(200).send("Missing fields");
    }

    if (merchant_id !== PAYHERE_MERCHANT_ID) {
      console.warn("PayHere notify: merchant_id mismatch", merchant_id);
      return res.status(200).send("Merchant mismatch");
    }

    const isValid = verifyNotifySignature({
      merchantId: merchant_id,
      orderId: order_id,
      amount: payhere_amount,
      currency: payhere_currency,
      statusCode: status_code,
      merchantSecret: PAYHERE_MERCHANT_SECRET,
      receivedSig: md5sig,
    });

    if (!isValid) {
      console.warn("PayHere notify: signature verification FAILED for order", order_id);
      return res.status(200).send("Invalid signature");
    }

    const [rows] = await pool.query("SELECT * FROM enrollments WHERE payhere_order_id = ?", [order_id]);
    const enrollment = rows[0];
    if (!enrollment) {
      console.warn("PayHere notify: no enrollment found for order_id", order_id);
      return res.status(200).send("Order not found");
    }

    if (String(status_code) === "2") {
      await pool.query("UPDATE enrollments SET payment_status = 'paid' WHERE enrollment_id = ?", [
        enrollment.enrollment_id,
      ]);
      console.log(`PayHere notify: enrollment ${enrollment.enrollment_id} marked PAID (order ${order_id})`);
    } else if (["-1", "-2", "-3"].includes(String(status_code))) {
      await pool.query("UPDATE enrollments SET payment_status = 'failed' WHERE enrollment_id = ?", [
        enrollment.enrollment_id,
      ]);
      console.log(`PayHere notify: enrollment ${enrollment.enrollment_id} marked FAILED (order ${order_id}, status ${status_code})`);
    }

    res.status(200).send("OK");
  } catch (err) {
    console.error("PayHere notify handler error:", err);
    res.status(200).send("Server error, logged");
  }
};