import { render, screen, waitFor } from "@testing-library/react";
import App from "./App";

jest.mock("./services/api", () => ({
  getNotifications: jest.fn().mockResolvedValue([]),
}));

test("renders notification navigation", async () => {
  render(<App />);
  expect(
    screen.getByRole("link", { name: /all notifications/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: /priority notifications/i })
  ).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
