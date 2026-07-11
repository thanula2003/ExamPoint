const crypto = require("crypto");

function formatAmount(amount) {
  return Number(amount).toFixed(2);
}

function md5Upper(input) {
  return crypto.createHash("md5").update(input).digest("hex").toUpperCase();
}

function generateCheckoutHash({ merchantId, orderId, amount, currency, merchantSecret }) {
  const secretHash = md5Upper(merchantSecret);
  const amountFormatted = formatAmount(amount);
  return md5Upper(`${merchantId}${orderId}${amountFormatted}${currency}${secretHash}`);
}

function verifyNotifySignature({ merchantId, orderId, amount, currency, statusCode, merchantSecret, receivedSig }) {
  const secretHash = md5Upper(merchantSecret);
  const amountFormatted = formatAmount(amount);
  const localSig = md5Upper(`${merchantId}${orderId}${amountFormatted}${currency}${statusCode}${secretHash}`);
  return localSig === String(receivedSig).toUpperCase();
}

module.exports = { formatAmount, generateCheckoutHash, verifyNotifySignature };