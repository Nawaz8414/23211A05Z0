const getTopNotifications = require("./priorityNotifications");

(async () => {
  const notifications = await getTopNotifications(10);

  console.log("Top 10 Priority Notifications:\n");

  console.table(
    notifications.map((n) => ({
      ID: n.ID,
      Type: n.Type,
      Message: n.Message,
      Timestamp: n.Timestamp,
    }))
  );
})();