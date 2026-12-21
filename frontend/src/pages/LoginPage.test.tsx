import "@testing-library/jest-dom/vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach } from "vitest";
import LoginPage from "./LoginPage";
import { useAuthStore } from "../store/useAuthStore";

describe("LoginPage", () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null });
  });

  it("renders the sign in heading and login button", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    expect(screen.getByText("🔑 Sign In")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Login" })).toBeInTheDocument();
  });

  it("logs the user into Zustand store when submitted", () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText("Your name (e.g. Sam)");
    fireEvent.change(input, { target: { value: "Sam" } });
    fireEvent.click(screen.getByRole("button", { name: "Login" }));

    expect(useAuthStore.getState().user).toBe("Sam");
  });
});