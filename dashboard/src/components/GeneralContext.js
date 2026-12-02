import React, { useState } from "react";
import { Link } from "react-router-dom";

import BuyActionWindow from "./BuyActionWindow";

const GeneralContext = React.createContext({
  openBuyWindow: (uid, price) => {},
  openSellWindow: (uid, price) => {},
  closeBuyWindow: () => {},
  notifyOrderSaved: () => {},
  orderVersion: 0,
});

export const GeneralContextProvider = (props) => {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderVersion, setOrderVersion] = useState(0);
  const [notice, setNotice] = useState("");

  const handleCloseBuyWindow = () => {
    setSelectedOrder(null);
  };

  const handleOrderSaved = (mode, uid) => {
    setOrderVersion((version) => version + 1);
    setNotice(`${mode} order for ${uid} saved.`);
  };

  return (
    <GeneralContext.Provider
      value={{
        openBuyWindow: (uid, price) => {
          setNotice("");
          setSelectedOrder({ uid, price, mode: "BUY" });
        },
        openSellWindow: (uid, price) => {
          setNotice("");
          setSelectedOrder({ uid, price, mode: "SELL" });
        },
        closeBuyWindow: handleCloseBuyWindow,
        notifyOrderSaved: handleOrderSaved,
        orderVersion,
      }}
    >
      {props.children}
      {notice && (
        <div className="order-notice" role="status">
          <span>{notice}</span>
          <Link to="/orders">View orders</Link>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss order confirmation">
            ×
          </button>
        </div>
      )}
      {selectedOrder && (
        <BuyActionWindow
          key={`${selectedOrder.mode}-${selectedOrder.uid}`}
          uid={selectedOrder.uid}
          initialPrice={selectedOrder.price}
          mode={selectedOrder.mode}
        />
      )}
    </GeneralContext.Provider>
  );
};

export default GeneralContext;
