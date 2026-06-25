const axios = require("axios");

const TOKEN = process.env.EVALUATION_SERVICE_TOKEN;

async function Log(stack, level, pkg, message) {
  if (!TOKEN) {
    console.log("Logging Failed: EVALUATION_SERVICE_TOKEN is not set");
    return;
  }

  try {
    const response = await axios.post(
      "http://4.224.186.213/evaluation-service/logs",
      {
        stack,
        level,
        package: pkg,
        message,
      },
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("Log Created:", response.data);
  } catch (err) {
    console.log(
      "Logging Failed:",
      err.response?.data || err.message
    );
  }
}

module.exports = Log;
