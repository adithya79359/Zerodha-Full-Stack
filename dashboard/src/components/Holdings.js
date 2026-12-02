import React, { useState, useEffect } from "react";
import axios from "axios";
import { VerticalGraph } from "./VerticalGraph";

const Holdings = () => {
  const [allHoldings, setAllHoldings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let isMounted = true;

    axios
      .get("http://localhost:3002/allHoldings")
      .then((res) => {
        if (!Array.isArray(res.data)) {
          throw new Error("The server returned invalid holdings data.");
        }
        if (isMounted) setAllHoldings(res.data);
      })
      .catch((error) => {
        if (!isMounted) return;
        setLoadError(
          error.response
            ? (error.response.data && error.response.data.error) ||
                "Unable to load holdings."
            : "Cannot connect to the backend. Start MongoDB and run `npm start` from the backend folder."
        );
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const labels = allHoldings.map((stock) => stock.name);
  const totalInvestment = allHoldings.reduce(
    (total, stock) => total + (Number(stock.avg) || 0) * (Number(stock.qty) || 0),
    0
  );
  const currentValue = allHoldings.reduce(
    (total, stock) => total + (Number(stock.price) || 0) * (Number(stock.qty) || 0),
    0
  );
  const profitLoss = currentValue - totalInvestment;
  const profitLossPercent =
    totalInvestment === 0 ? 0 : (profitLoss / totalInvestment) * 100;
  const formatCurrency = (value) =>
    value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const data = {
    labels,
    datasets: [
      {
        label: "Stock Price",
        data: allHoldings.map((stock) => stock.price),
        backgroundColor: "rgba(255, 99, 132, 0.5)",
      },
    ],
  };

  return (
    <>
      <h3 className="title">Holdings ({allHoldings.length})</h3>

      <div className="order-table">
        <table>
          <thead>
            <tr>
              <th>Instrument</th>
              <th>Qty.</th>
              <th>Avg. cost</th>
              <th>LTP</th>
              <th>Cur. val</th>
              <th>P&L</th>
              <th>Net chg.</th>
              <th>Day chg.</th>
            </tr>
          </thead>

          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan="8">Loading holdings...</td>
              </tr>
            ) : loadError ? (
              <tr>
                <td colSpan="8" role="alert">
                  {loadError}
                </td>
              </tr>
            ) : allHoldings.length === 0 ? (
              <tr>
                <td colSpan="8">No holdings found in the database.</td>
              </tr>
            ) : (
              allHoldings.map((stock) => {
                const qty = Number(stock.qty) || 0;
                const avg = Number(stock.avg) || 0;
                const price = Number(stock.price) || 0;
                const curValue = price * qty;
                const stockProfitLoss = curValue - avg * qty;
                const profClass = stockProfitLoss >= 0 ? "profit" : "loss";
                const dayClass = String(stock.day || "").startsWith("-")
                  ? "loss"
                  : "profit";

                return (
                  <tr key={stock._id || stock.name}>
                    <td>{stock.name}</td>
                    <td>{qty}</td>
                    <td>{avg.toFixed(2)}</td>
                    <td>{price.toFixed(2)}</td>
                    <td>{curValue.toFixed(2)}</td>
                    <td className={profClass}>{stockProfitLoss.toFixed(2)}</td>
                    <td className={profClass}>{stock.net || "-"}</td>
                    <td className={dayClass}>{stock.day || "-"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="row">
        <div className="col">
          <h5>₹{formatCurrency(totalInvestment)}</h5>
          <p>Total investment</p>
        </div>
        <div className="col">
          <h5>₹{formatCurrency(currentValue)}</h5>
          <p>Current value</p>
        </div>
        <div className="col">
          <h5 className={profitLoss >= 0 ? "profit" : "loss"}>
            ₹{formatCurrency(profitLoss)} ({profitLossPercent.toFixed(2)}%)
          </h5>
          <p>P&L</p>
        </div>
      </div>
      <VerticalGraph data={data} />
    </>
  );
};

export default Holdings;