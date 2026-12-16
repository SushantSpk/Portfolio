const { Resend } = require("resend");
const env = require("./env");

let resend;

function getResend() {
  if (resend) return resend;

  if (!env.RESEND_API_KEY) {
    return null;
  }

  resend = new Resend(env.RESEND_API_KEY);
  return resend;
}

module.exports = {
  getResend,
};
