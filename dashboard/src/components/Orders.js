import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import GeneralContext from "./GeneralContext";

const isValidOrder = (order) =>
  order &&
  typeof order._id === "string" &&
  typeof order.name === "string" &&
  order.name.trim() !== "" &&
  Number.isSafeInteger(order.qty) &&
  order.qty > 0 &&
  Number.isFinite(order.price) &&
  order.price >= 0 &&
  ["BUY", "SELL"].includes(order.mode);

const formatCurrency = (value) =>
  value.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const Orders = () => {
  const { orderVersion } = useContext(GeneralContext);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setLoadError("");

    api
      .get("/allOrders")
      .then(({ data }) => {
        if (!isMounted) return;
        if (!Array.isArray(data) || !data.every(isValidOrder)) {
          setLoadError("The server returned invalid orders data. Please try again.");
          return;
        }
        setOrders(data);
      })
      .catch((error) => {
        if (!isMounted) return;
        const message = error.response?.data?.error;
        setLoadError(
          typeof message === "string"
            ? message
            : error.response
              ? "Unable to load orders. Please try again."
              : "Cannot connect to the server. Please try again."
        );
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [orderVersion, retryCount]);

  return (
    <div className="orders">
      <h3 className="title">
        Saved orders{!isLoading && !loadError ? ` (${orders.length})` : ""}
      </h3>
      {isLoading ? (
        <p role="status">Loading orders...</p>
      ) : loadError ? (
        <div>
          <p role="alert">{loadError}</p>
          <button
            type="button"
            className="btn"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            Retry
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="no-orders">
          <p>You haven't placed any orders yet</p>
          <Link to="/" className="btn">
            Get started
          </Link>
        </div>
      ) : (
        <div className="order-table">
          <table aria-label="Saved orders">
            <thead>
              <tr>
                <th scope="col">Instrument</th>
                <th scope="col">Side</th>
                <th scope="col">Qty.</th>
                <th scope="col">Price</th>
                <th scope="col">Total</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.name}</td>
                  <td className={order.mode === "BUY" ? "profit" : "loss"}>
                    {order.mode}
                  </td>
                  <td>{order.qty}</td>
                  <td>{formatCurrency(order.price)}</td>
                  <td>{formatCurrency(order.qty * order.price)}</td>
                  <td>Saved</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
