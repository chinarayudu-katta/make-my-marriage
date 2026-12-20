import { render, screen } from "@testing-library/react";
import HomePage from "../../src/app/page";

describe("home page", () => {
  it("shows the MakeMyMarriage title", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "MakeMyMarriage" })).toBeInTheDocument();
  });
});
