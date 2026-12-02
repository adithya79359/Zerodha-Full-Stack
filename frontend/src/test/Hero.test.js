import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Hero from "../landing_page/home/Hero";

const renderHero = () =>
  render(
    <MemoryRouter>
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route path="/signup" element={<h1>Create your account</h1>} />
      </Routes>
    </MemoryRouter>
  );

test("introduces the investment platform", () => {
  renderHero();
  expect(
    screen.getByRole("heading", { level: 1, name: "Invest in everything" })
  ).toBeInTheDocument();
});

test("shows the investment platform image with descriptive alternative text", () => {
  renderHero();
  expect(
    screen.getByRole("img", { name: "Zerodha investment platform" })
  ).toHaveAttribute("src", "/media/images/homeHero.png");
});

test("Signup Now opens the signup route", async () => {
  renderHero();
  const signupLink = screen.getByRole("link", { name: "Signup Now" });
  expect(signupLink).toHaveAttribute("href", "/signup");
  userEvent.click(signupLink);
  expect(
    await screen.findByRole("heading", { name: "Create your account" })
  ).toBeInTheDocument();
});
