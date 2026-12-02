import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App";

const renderApp = (path = "/") => render(
  <MemoryRouter initialEntries={[path]}>
    <App />
  </MemoryRouter>
);

test.each([
  ["/", "Invest in everything"],
  ["/signup", "Signup"],
  ["/about", /We pioneered the discount broking model/],
  ["/product", "Technology"],
  ["/pricing", "Pricing"],
  ["/support", "Support Portal"],
  ["/missing/page", "404 Not Found"],
])("renders %s without broken links or inaccessible images", (path, heading) => {
  const { container } = renderApp(path);
  expect(screen.getByRole("heading", { name: heading })).toBeInTheDocument();
  expect(screen.getAllByRole("navigation")).toHaveLength(1);
  expect(container.querySelectorAll('a[href=""]')).toHaveLength(0);
  expect(container.querySelectorAll("img:not([alt])")).toHaveLength(0);
});

test("navigation follows routes and updates the active page", async () => {
  renderApp();
  const navigation = screen.getByRole("navigation", { name: "Main navigation" });
  userEvent.click(within(navigation).getByRole("link", { name: "Product", exact: true }));
  expect(await screen.findByRole("heading", { name: "Technology" })).toBeInTheDocument();
  expect(within(navigation).getByRole("link", { name: "Product", exact: true })).toHaveAttribute("aria-current", "page");
  userEvent.click(within(navigation).getByRole("link", { name: "Pricing", exact: true }));
  expect(await screen.findByRole("heading", { name: "Pricing", exact: true })).toBeInTheDocument();
  expect(within(navigation).getByRole("link", { name: "Product", exact: true })).not.toHaveAttribute("aria-current");
});

test("mobile navigation opens and closes after selecting a page", async () => {
  const { container } = renderApp();
  const toggle = screen.getByRole("button", { name: "Toggle navigation" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  userEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(container.querySelector("#navbarSupportedContent")).toHaveClass("show");
  userEvent.click(within(screen.getByRole("navigation")).getByRole("link", { name: "About" }));
  expect(await screen.findByRole("heading", { name: /We pioneered/ })).toBeInTheDocument();
  expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("the account CTA reaches signup and exposes the demo dashboard", async () => {
  renderApp("/pricing");
  userEvent.click(screen.getByRole("link", { name: /sign up now/i }));
  expect(await screen.findByRole("heading", { name: "Signup" })).toBeInTheDocument();
  expect(screen.getByText(/registration is not available in this demo/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Open demo dashboard" })).toHaveAttribute(
    "href", process.env.REACT_APP_DASHBOARD_URL || "http://localhost:3001"
  );
});

test("footer navigation reaches the selected page", async () => {
  renderApp("/signup");
  userEvent.click(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Products" }));
  expect(await screen.findByRole("heading", { name: "Technology" })).toBeInTheDocument();
});
