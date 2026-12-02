import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";

import api from "../api";
import { GeneralContextProvider } from "./GeneralContext";
import WatchList from "./WatchList";
import Orders from "./Orders";

jest.mock("../api", () => ({
  __esModule: true,
  default: { post: jest.fn(), get: jest.fn() },
}));
jest.mock("./DoughnoutChart", () => ({ DoughnutChart: () => null }));

const renderOrderFlow = (showOrders = false) =>
  render(
    <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <GeneralContextProvider>
        <WatchList />
        {showOrders && <Orders />}
      </GeneralContextProvider>
    </MemoryRouter>
  );

const openOrder = (action = "Buy") => {
  fireEvent.mouseEnter(screen.getByText("INFY").closest("li"));
  fireEvent.click(screen.getByRole("button", { name: `${action} (${action[0]})` }));
  return screen.getByRole("dialog", { name: `${action} INFY` });
};

beforeEach(() => {
  jest.resetAllMocks();
  api.get.mockResolvedValue({ data: [] });
});

test.each(["Buy", "Sell"])("%s submits the selected stock and numeric order values", async (action) => {
  api.post.mockResolvedValue({ data: { _id: "saved-order" } });
  renderOrderFlow();
  const dialog = openOrder(action);

  expect(within(dialog).getByLabelText("Qty.")).toHaveValue(1);
  expect(within(dialog).getByLabelText("Price")).toHaveValue(1555.45);
  fireEvent.change(within(dialog).getByLabelText("Qty."), { target: { value: "3" } });
  fireEvent.change(within(dialog).getByLabelText("Price"), { target: { value: "1500.25" } });
  fireEvent.click(within(dialog).getByRole("button", { name: action, exact: true }));

  await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  expect(api.post).toHaveBeenCalledTimes(1);
  expect(api.post).toHaveBeenCalledWith("/newOrder", {
    name: "INFY", qty: 3, price: 1500.25, mode: action.toUpperCase(),
  });
  expect(await screen.findByRole("status")).toHaveTextContent(`${action.toUpperCase()} order for INFY saved.`);
  expect(screen.getByRole("link", { name: "View orders" })).toHaveAttribute("href", "/orders");
});

test("Cancel closes the dialog without submitting an order", () => {
  renderOrderFlow();
  const dialog = openOrder();
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
});

test("a rejected order stays open with its inputs and server error", async () => {
  api.post.mockRejectedValue({ response: { data: { error: "Order could not be saved." } } });
  renderOrderFlow();
  const dialog = openOrder("Sell");
  fireEvent.change(within(dialog).getByLabelText("Qty."), { target: { value: "2" } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Sell", exact: true }));

  expect(await within(dialog).findByRole("alert")).toHaveTextContent("Order could not be saved.");
  expect(within(dialog).getByLabelText("Qty.")).toHaveValue(2);
  expect(within(dialog).getByRole("button", { name: "Sell", exact: true })).toBeEnabled();
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("a pending request cannot be submitted twice or cancelled", async () => {
  let resolveOrder;
  api.post.mockReturnValue(new Promise((resolve) => { resolveOrder = resolve; }));
  renderOrderFlow();
  const dialog = openOrder();
  const submit = within(dialog).getByRole("button", { name: "Buy", exact: true });
  const form = submit.closest("form");
  fireEvent.click(submit);

  expect(within(dialog).getByRole("button", { name: "Saving..." })).toBeDisabled();
  expect(within(dialog).getByRole("button", { name: "Cancel" })).toBeDisabled();
  expect(within(dialog).getByLabelText("Qty.")).toBeDisabled();
  expect(within(dialog).getByLabelText("Price")).toBeDisabled();
  fireEvent.submit(form);
  fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
  expect(api.post).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("dialog")).toBeInTheDocument();

  await act(async () => resolveOrder({ data: { _id: "saved-order" } }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test.each(["0", "-2", "1.5", ""])("invalid quantity %s never reaches the backend", (qty) => {
  renderOrderFlow();
  const dialog = openOrder();
  fireEvent.change(within(dialog).getByLabelText("Qty."), { target: { value: qty } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Buy", exact: true }));
  expect(within(dialog).getByRole("alert")).toHaveTextContent(/quantity/i);
  expect(api.post).not.toHaveBeenCalled();
});

test.each(["0", "-1", ""])("invalid price %s never reaches the backend", (price) => {
  renderOrderFlow();
  const dialog = openOrder();
  fireEvent.change(within(dialog).getByLabelText("Price"), { target: { value: price } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Buy", exact: true }));
  expect(within(dialog).getByRole("alert")).toHaveTextContent(/price/i);
  expect(api.post).not.toHaveBeenCalled();
});

test("saving an order refreshes an already open Orders page", async () => {
  const order = { _id: "saved-order", name: "INFY", qty: 1, price: 1555.45, mode: "BUY" };
  api.get.mockResolvedValueOnce({ data: [] }).mockResolvedValue({ data: [order] });
  api.post.mockResolvedValue({ data: order });
  renderOrderFlow(true);
  await screen.findByText(/haven.t placed any orders yet/i);
  const dialog = openOrder();
  fireEvent.click(within(dialog).getByRole("button", { name: "Buy", exact: true }));

  await waitFor(() => expect(api.get).toHaveBeenCalledTimes(2));
  const table = await screen.findByRole("table");
  expect(within(table).getByText("INFY")).toBeInTheDocument();
  expect(within(table).getByText("BUY")).toBeInTheDocument();
});
