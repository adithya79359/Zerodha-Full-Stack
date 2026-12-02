import React, { useEffect, useState } from "react";
import axios from "axios";

const Summary = () => {
  const [allHoldings, setAllHoldings] = useState([]);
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
        if (isMounted) {
          setLoadError(
            error.response
              ? (error.response.data && error.response.data.error) ||
                  "Unable to load holdings."
              : "Cannot connect to the backend. Start MongoDB and run `npm start` from the backend folder."
          );
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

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

  return (
    <>
      <div className="username">
        <h6>Hi, User!</h6>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Equity</p>
        </span>

        <div className="data">
          <div className="first">
            <h3>3.74k</h3>
            <p>Margin available</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Margins used <span>0</span>{" "}
            </p>
            <p>
              Opening balance <span>3.74k</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
      </div>

      <div className="section">
        <span>
          <p>Holdings ({allHoldings.length})</p>
        </span>

        <div className="data">
          <div className="first">
            <h3 className={profitLoss >= 0 ? "profit" : "loss"}>
              ₹{formatCurrency(profitLoss)}{" "}
              <small>({profitLossPercent.toFixed(2)}%)</small>
            </h3>
            <p>P&L</p>
          </div>
          <hr />

          <div className="second">
            <p>
              Current Value <span>₹{formatCurrency(currentValue)}</span>{" "}
            </p>
            <p>
              Investment <span>₹{formatCurrency(totalInvestment)}</span>{" "}
            </p>
          </div>
        </div>
        <hr className="divider" />
        {loadError && <p className="loss" role="alert">{loadError}</p>}
      </div>
    </>
  );
};

export default Summary;