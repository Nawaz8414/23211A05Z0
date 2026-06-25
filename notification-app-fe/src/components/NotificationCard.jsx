import { Card, CardContent, Chip, Typography } from "@mui/material";

function NotificationCard({ notification, viewed }) {
  return (
    <Card sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="h6">{notification.Type}</Typography>

        <Typography>{notification.Message}</Typography>

        <Typography color="text.secondary">{notification.Timestamp}</Typography>

        {!viewed && <Chip label="NEW" color="error" sx={{ mt: 1 }} />}
      </CardContent>
    </Card>
  );
}

export default NotificationCard;
