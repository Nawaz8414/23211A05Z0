import { useEffect, useState } from "react";
import { Alert, CircularProgress, Container, Typography } from "@mui/material";
import NotificationCard from "../components/NotificationCard";
import { getNotifications } from "../services/api";

const weights = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function PriorityNotifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPriority();
  }, []);

  async function loadPriority() {
    try {
      setLoading(true);
      setError("");
      const data = await getNotifications();
      const sorted = (Array.isArray(data) ? [...data] : []).sort((a, b) => {
        const diff = (weights[b.Type] || 0) - (weights[a.Type] || 0);

        if (diff !== 0) return diff;

        return new Date(b.Timestamp) - new Date(a.Timestamp);
      });

      setNotifications(sorted.slice(0, 10));
    } catch (err) {
      const details = err.response?.data?.message || err.response?.data?.error;
      setError(details || "Unable to load priority notifications.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Priority Notifications
      </Typography>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      {!loading &&
        !error &&
        notifications.map((notification) => (
          <NotificationCard
            key={notification.ID}
            notification={notification}
            viewed={false}
          />
        ))}
    </Container>
  );
}

export default PriorityNotifications;
