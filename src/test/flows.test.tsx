import { describe, expect, it, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "@/App";
import { useAuth } from "@/store/auth";
import { useBookings } from "@/store/bookings";
import { useAvailability, defaultDraft } from "@/store/availability";

const T = { timeout: 3000 };

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

function signedIn(isNewUser = false) {
  useAuth.setState({
    signedIn: true,
    email: "aanya@example.com",
    isNewUser,
    profile: { name: "Aanya Kapoor", username: "aanya", photo: null },
  });
}

beforeEach(() => {
  useAuth.setState({ signedIn: false, email: "", phone: "", method: "email", isNewUser: false, profile: { name: "", username: "", photo: null } });
  useBookings.setState({ setupDone: false, requests: [], upcoming: [], seededAt: 0, lastDeclined: null });
  useAvailability.setState({ saved: defaultDraft() });
});

describe("Sign in (3a / 3b / 3c)", () => {
  it("shows the invalid email error, then routes an existing account to the password step", async () => {
    const user = userEvent.setup();
    renderAt("/auth");
    const field = screen.getByPlaceholderText("you@email.com");
    const cta = screen.getByRole("button", { name: "Continue with Email" });
    expect(cta).toBeDisabled();

    await user.type(field, "not-an-email");
    await user.click(cta);
    expect(screen.getByRole("alert")).toHaveTextContent("Please enter a valid email address.");

    await user.clear(field);
    await user.type(field, "aanya@example.com");
    await user.click(cta);
    expect(await screen.findByText("Enter your password", {}, T)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Enter your password"), "nope");
    await user.click(screen.getByRole("button", { name: "Log In" }));
    expect(await screen.findByText("Incorrect password. Try again or reset it.", {}, T)).toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText("Enter your password"));
    await user.type(screen.getByPlaceholderText("Enter your password"), "Creator@123");
    await user.click(screen.getByRole("button", { name: "Log In" }));
    expect(await screen.findByRole("heading", { name: "Bookings" }, T)).toBeInTheDocument();
  });

  it("sends new emails to create-password and blocks weak passwords", async () => {
    const user = userEvent.setup();
    renderAt("/auth");
    await user.type(screen.getByPlaceholderText("you@email.com"), "new.creator@example.com");
    await user.click(screen.getByRole("button", { name: "Continue with Email" }));
    const pw = await screen.findByPlaceholderText("Create a password", {}, T);
    await user.type(pw, "weak123");
    await user.tab();
    expect(screen.getByRole("alert")).toHaveTextContent("Password must be 8+ characters");
    expect(screen.getByRole("button", { name: "Create Account" })).toBeDisabled();

    await user.clear(pw);
    await user.type(pw, "Strong#2026");
    expect(screen.getByRole("button", { name: "Create Account" })).toBeEnabled();
  });

  it("verifies a phone OTP and shows the incorrect code state", async () => {
    const user = userEvent.setup();
    renderAt("/auth");
    await user.click(screen.getByRole("button", { name: /Use Mobile Number/ }));
    await user.type(screen.getByPlaceholderText("+91 00000 00000"), "9876543210");
    await user.click(screen.getByRole("button", { name: "Send Code" }));
    expect(await screen.findByText(/We sent a 6-digit code to \+91 98765 43210/, {}, T)).toBeInTheDocument();

    await user.click(screen.getByLabelText("Digit 1"));
    await user.keyboard("000000");
    await user.click(screen.getByRole("button", { name: "Verify" }));
    expect(await screen.findByText("That code didn’t match. Try again.", {}, T)).toBeInTheDocument();
  });
});

describe("Profile (3f)", () => {
  it("requires a profile photo", async () => {
    signedIn(true);
    useAuth.setState({ profile: { name: "", username: "", photo: null } });
    const user = userEvent.setup();
    renderAt("/onboarding/profile");
    await user.type(screen.getByPlaceholderText("First name"), "Aanya");
    await user.type(screen.getByPlaceholderText("Last name"), "Kapoor");
    await user.type(screen.getByPlaceholderText("Choose a username"), "Aanya!");
    expect(screen.getByText("creators.app/aanya")).toBeInTheDocument(); // sanitised
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("alert")).toHaveTextContent("A profile photo is required");
  });
});

describe("Bookings (C0 / C1 / C23 / C32 / C36)", () => {
  it("shows the first-time intro for brand-new creators", () => {
    signedIn(true);
    renderAt("/bookings");
    expect(screen.getByText(/Get paid for your time/)).toBeInTheDocument();
  });

  it("declines with undo and accepts into upcoming", async () => {
    signedIn(false);
    const user = userEvent.setup();
    renderAt("/bookings");
    expect(await screen.findByText("Priya Sharma")).toBeInTheDocument();

    // decline Priya through the modal, then undo from the toast
    const priyaCard = screen.getByText("Priya Sharma").closest("article")!;
    await user.click(within(priyaCard).getByRole("button", { name: "Decline" }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Decline Priya’s request?")).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "Decline request" }));
    expect(screen.queryByText("Priya Sharma")).not.toBeInTheDocument();
    expect(screen.getByText(/Priya is refunded ₹1,500/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(screen.getByText("Priya Sharma")).toBeInTheDocument();

    // accept Rohan → moves to upcoming
    const rohanCard = screen.getByText("Rohan Mehta").closest("article")!;
    await user.click(within(rohanCard).getByRole("button", { name: "Accept" }));
    expect(screen.queryByText("Rohan Mehta")?.closest("article")).toBeFalsy();
    expect(useBookings.getState().upcoming.some((u) => u.name === "Rohan Mehta")).toBe(true);
  });
});

describe("Availability (C5 / C41)", () => {
  it("asks before leaving with unsaved changes", async () => {
    signedIn(false);
    const user = userEvent.setup();
    renderAt("/bookings/availability");
    const save = screen.getByRole("button", { name: "Save availability" });
    expect(save).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /Sunday/ }));
    expect(save).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "Bookings" }));
    expect(await screen.findByText("Save changes to availability?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Keep editing" }));
    expect(screen.queryByText("Save changes to availability?")).not.toBeInTheDocument();
  });
});
