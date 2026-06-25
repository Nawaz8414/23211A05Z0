import axios from "axios";

const authPayload = {
  email: process.env.REACT_APP_EVALUATION_EMAIL,
  name: process.env.REACT_APP_EVALUATION_NAME,
  rollNo: process.env.REACT_APP_EVALUATION_ROLL_NO,
  accessCode: process.env.REACT_APP_EVALUATION_ACCESS_CODE,
  clientID: process.env.REACT_APP_EVALUATION_CLIENT_ID,
  clientSecret: process.env.REACT_APP_EVALUATION_CLIENT_SECRET,
};

export const api = axios.create({
  baseURL: "/evaluation-service",
});

let accessToken = "";
let tokenExpiresAt = 0;

async function getAccessToken() {
  if (accessToken && Date.now() < tokenExpiresAt - 60_000) {
    return accessToken;
  }

  const missing = Object.entries(authPayload)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(`Missing auth configuration: ${missing.join(", ")}`);
  }

  const res = await api.post("/auth", authPayload);

  accessToken = res.data.access_token;
  tokenExpiresAt = Number(res.data.expires_in) * 1000;

  return accessToken;
}

export async function getNotifications() {
  const token = await getAccessToken();
  const res = await api.get("/notifications", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return res.data.notifications || [];
}
