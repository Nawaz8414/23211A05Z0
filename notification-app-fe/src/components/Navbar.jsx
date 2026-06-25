import { AppBar, Box, Button, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

function Navbar() {
  return (
    <AppBar position="static" color="default" elevation={1}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Notifications
        </Typography>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button component={RouterLink} to="/" color="inherit">
            All Notifications
          </Button>
          <Button component={RouterLink} to="/priority" color="inherit">
            Priority Notifications
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Navbar;
