import React, { useContext, useRef, useState } from "react";
import { Dialog } from "@mui/material";
import api from "../api";
import GeneralContext from "./GeneralContext";
import "./BuyActionWindow.css";

const BuyActionWindow = ({ uid, initialPrice = 0, mode = "BUY" }) => {
  const { closeBuyWindow, notifyOrderSaved } = useContext(GeneralContext);
  const [stockQuantity, setStockQuantity] = useState(1);
  const [stockPrice, setStockPrice] = useState(initialPrice);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const action = mode === "SELL" ? "Sell" : "Buy";
  const total = Number(stockQuantity) * Number(stockPrice);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;

    const qty = Number(stockQuantity);
    const price = Number(stockPrice);
    if (!Number.isSafeInteger(qty) || qty <= 0) {
      setError("Enter a whole-number quantity greater than zero.");
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setError("Enter a price greater than zero.");
      return;
    }

    submitting.current = true;
    setIsSubmitting(true);
    setError("");
    try {
      await api.post("/newOrder", { name: uid, qty, price, mode });
      notifyOrderSaved(mode, uid);
      closeBuyWindow();
    } catch (requestError) {
      const message = requestError.response?.data?.error;
      setError(
        typeof message === "string"
          ? message
          : "Unable to confirm this order. Check your connection and Orders before trying again."
      );
    } finally {
      submitting.current = false;
      setIsSubmitting(false);
    }
  };

  const handleCancelClick = () => {
    if (!submitting.current) closeBuyWindow();
  };

  return (
    <Dialog
      open
      onClose={handleCancelClick}
      fullWidth
      maxWidth="sm"
      aria-labelledby="order-title"
      PaperProps={{ className: "order-window" }}
    >
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <div className={`header ${mode === "SELL" ? "sell-header" : ""}`}>
          <h3 id="order-title">{action} {uid}</h3>
          <p>Demo order — saved orders do not execute on an exchange.</p>
        </div>
        <div className="regular-order">
          <div className="inputs">
            <fieldset>
              <legend><label htmlFor="qty">Qty.</label></legend>
              <input
                type="number"
                name="qty"
                id="qty"
                min="1"
                step="1"
                required
                disabled={isSubmitting}
                onChange={(e) => setStockQuantity(e.target.value)}
                value={stockQuantity}
              />
            </fieldset>
            <fieldset>
              <legend><label htmlFor="price">Price</label></legend>
              <input
                type="number"
                name="price"
                id="price"
                min="0.01"
                step="0.01"
                required
                disabled={isSubmitting}
                onChange={(e) => setStockPrice(e.target.value)}
                value={stockPrice}
              />
            </fieldset>
          </div>
          {error && <p className="order-error" role="alert">{error}</p>}
        </div>

        <div className="buttons">
          <span>
            Order value ₹{Number.isFinite(total) && total > 0
              ? total.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
              : "0.00"}
          </span>
          <div>
            <button
              type="submit"
              className={`btn ${mode === "SELL" ? "btn-sell" : "btn-blue"}`}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Saving..." : action}
            </button>
            <button type="button" className="btn btn-grey" onClick={handleCancelClick} disabled={isSubmitting}>
              Cancel
            </button>
          </div>
        </div>
      </form>
    </Dialog>
  );
};

export default BuyActionWindow;
