import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import api from "../api";
import GeneralContext from "./GeneralContext";
import Orders from "./Orders";

jest.mock("../api", () => ({
  __esModule: true,
  default: { get: jest.fn() },
}));

jest.mock("./GeneralContext", () => {
  const React = require("react");
  return {
    __esModule: true,
    default: React.createContext({ orderVersion: 0 }),
  };
});

const buyOrder = {
  _id: "order-buy",
  name: "INFY",
  qty: 2,
  price: 1500,
  mode: "BUY",
};

const sellOrder = {
  _id: "order-sell",
  name: "TCS",
  qty: 1,
  price: 3000,
  mode: "SELL",
};

const ordersView = (orderVersion = 0) => (
  <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
    <GeneralContext.Provider value={{ orderVersion }}>
      <Orders />
    </GeneralContext.Provider>
  </MemoryRouter>
);

beforeEach(() => {
  jest.clearAllMocks();
});

test("loads saved buy and sell orders with quantities, prices, and totals", async () => {
  api.get.mockResolvedValue({ data: [buyOrder, sellOrder] });
  render(ordersView());

  expect(screen.getByRole("status")).toHaveTextContent("Loading orders");
  const table = await screen.findByRole("table", { name: "Saved orders" });
  const rows = within(table).getAllByRole("row");
  expect(rows).toHaveLength(3);
  expect(within(rows[1]).getByText("INFY")).toBeInTheDocument();
  expect(within(rows[1]).getByText("BUY")).toBeInTheDocument();
  expect(within(rows[1]).getByText("2")).toBeInTheDocument();
  expect(within(rows[1]).getByText("₹1,500.00")).toBeInTheDocument();
  expect(within(rows[1]).getByText("₹3,000.00")).toBeInTheDocument();
  expect(within(rows[2]).getByText("TCS")).toBeInTheDocument();
  expect(within(rows[2]).getByText("SELL")).toBeInTheDocument();
  expect(screen.getAllByText("Saved")).toHaveLength(2);
  expect(api.get).toHaveBeenCalledWith("/allOrders");
});

test("shows the empty state only after an empty response", async () => {
  api.get.mockResolvedValue({ data: [] });
  render(ordersView());

  expect(screen.queryByText(/haven't placed/)).not.toBeInTheDocument();
  expect(await screen.findByText("You haven't placed any orders yet")).toBeInTheDocument();
});

test("displays historical zero-price orders alongside normal orders", async () => {
  api.get.mockResolvedValue({
    data: [{ ...buyOrder, price: 0 }, sellOrder],
  });
  render(ordersView());

  const table = await screen.findByRole("table", { name: "Saved orders" });
  const rows = within(table).getAllByRole("row");
  expect(rows).toHaveLength(3);
  expect(within(rows[1]).getByText("INFY")).toBeInTheDocument();
  expect(within(rows[1]).getAllByText("₹0.00")).toHaveLength(2);
  expect(within(rows[2]).getByText("TCS")).toBeInTheDocument();
  expect(screen.getByText("Saved orders (2)")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("shows a connection error and reloads orders when Retry is clicked", async () => {
  api.get
    .mockRejectedValueOnce(new Error("Network Error"))
    .mockResolvedValueOnce({ data: [buyOrder] });
  render(ordersView());

  expect(await screen.findByRole("alert")).toHaveTextContent("Cannot connect to the server");
  expect(screen.queryByText(/haven't placed/)).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("INFY")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(2);
});

test("shows the server error without presenting it as an empty order history", async () => {
  api.get.mockRejectedValue({
    response: { data: { error: "Failed to fetch orders" } },
  });
  render(ordersView());

  expect(await screen.findByRole("alert")).toHaveTextContent("Failed to fetch orders");
  expect(screen.queryByText(/haven't placed/)).not.toBeInTheDocument();
});

test.each([
  { label: "a non-array response", data: { orders: [] } },
  { label: "a null order", data: [null] },
  { label: "an invalid order price", data: [{ ...buyOrder, price: "invalid" }] },
])("handles $label without crashing", async ({ data }) => {
  api.get.mockResolvedValue({ data });
  render(ordersView());

  expect(await screen.findByRole("alert")).toHaveTextContent("invalid orders data");
  expect(screen.queryByRole("table")).not.toBeInTheDocument();
});

test("reloads history after an order is saved", async () => {
  api.get
    .mockResolvedValueOnce({ data: [buyOrder] })
    .mockResolvedValueOnce({ data: [sellOrder, buyOrder] });
  const { rerender } = render(ordersView(0));
  expect(await screen.findByText("INFY")).toBeInTheDocument();

  rerender(ordersView(1));
  expect(await screen.findByText("TCS")).toBeInTheDocument();
  expect(screen.getByText("Saved orders (2)")).toBeInTheDocument();
  expect(api.get).toHaveBeenCalledTimes(2);
});

test("ignores an old response that arrives after a refreshed order history", async () => {
  let resolveOldRequest;
  api.get
    .mockImplementationOnce(() => new Promise((resolve) => {
      resolveOldRequest = resolve;
    }))
    .mockResolvedValueOnce({ data: [sellOrder] });
  const { rerender } = render(ordersView(0));
  rerender(ordersView(1));
  expect(await screen.findByText("TCS")).toBeInTheDocument();

  await act(async () => {
    resolveOldRequest({ data: [buyOrder] });
  });
  expect(screen.getByText("TCS")).toBeInTheDocument();
  expect(screen.queryByText("INFY")).not.toBeInTheDocument();
});
