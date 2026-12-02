const express = require("express");
const cors = require("cors");

function createApp(models = {
  HoldingsModel: require("./model/HoldingsModel").HoldingsModel,
  PositionsModel: require("./model/PositionsModel").PositionsModel,
  OrdersModel: require("./model/OrdersModel").OrdersModel,
}) {
  const { HoldingsModel, PositionsModel, OrdersModel } = models;
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/allHoldings", async (req, res) => {
    try {
      res.json(await HoldingsModel.find({}));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch holdings." });
    }
  });

  app.get("/allPositions", async (req, res) => {
    try {
      res.json(await PositionsModel.find({}));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch positions." });
    }
  });

  app.get("/allOrders", async (req, res) => {
    try {
      // Object IDs also preserve creation order for older orders without timestamps.
      res.json(await OrdersModel.find({}).sort({ _id: -1 }));
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch orders. Please try again." });
    }
  });

  app.post("/newOrder", async (req, res) => {
    const { name, qty, price, mode } = req.body || {};

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "A stock name is required." });
    }
    if (!Number.isSafeInteger(qty) || qty <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive whole number." });
    }
    if (typeof price !== "number" || !Number.isFinite(price) || price <= 0) {
      return res.status(400).json({ error: "Price must be a positive number." });
    }
    if (mode !== "BUY" && mode !== "SELL") {
      return res.status(400).json({ error: "Order mode must be BUY or SELL." });
    }

    try {
      const order = new OrdersModel({ name: name.trim(), qty, price, mode });
      const savedOrder = await order.save();
      return res.status(201).json(savedOrder);
    } catch (error) {
      return res.status(500).json({ error: "Failed to save order. Please try again." });
    }
  });

  app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
      return res.status(400).json({ error: "Request body must be valid JSON." });
    }
    if (error.type === "entity.too.large") {
      return res.status(413).json({ error: "Request body is too large." });
    }
    return res.status(500).json({ error: "An unexpected server error occurred." });
  });

  return app;
}

module.exports = { createApp };
