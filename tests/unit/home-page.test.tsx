import { render, screen } from "@testing-library/react";
import HomePage from "../../src/app/page";

jest.mock("../../src/server/auth/session", () => ({
  getCurrentUser: jest.fn().mockResolvedValue({ id: "user-1", name: "Test User", email: "test@example.com" }),
}));
jest.mock("../../src/components/auth/logout-button", () => ({ LogoutButton: () => null }));

describe("home page", () => {
  it("shows the MakeMyMarriage title for an authenticated user", async () => {
    render(await HomePage());

    expect(screen.getByRole("link", { name: "MakeMyMarriage overview" })).toBeInTheDocument();
  });
});
