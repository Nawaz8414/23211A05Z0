const axios = require("axios");

const TOKEN = process.env.EVALUATION_SERVICE_TOKEN;

const weights = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

async function getTopNotifications(n = 10) {
  if (!TOKEN) {
    console.log("Error: EVALUATION_SERVICE_TOKEN is not set");
    return [];
  }

  try {
    const response = await axios.get(
      "http://4.224.186.213/evaluation-service/notifications",
      {
        headers: {
          Authorization: `Bearer ${TOKEN}`,
        },
      }
    );

    const notifications = response.data.notifications;

    notifications.sort((a, b) => {
      const weightDiff =
        weights[b.Type] - weights[a.Type];

      if (weightDiff !== 0) {
        return weightDiff;
      }

      return (
        new Date(b.Timestamp) -
        new Date(a.Timestamp)
      );
    });

    return notifications.slice(0, n);
  } catch (err) {
    console.log("Error:", err.response?.data || err.message);
  }
}

module.exports = getTopNotifications;
