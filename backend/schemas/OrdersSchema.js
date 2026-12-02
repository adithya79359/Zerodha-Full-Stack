const { Schema } = require("mongoose");

const OrdersSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    qty: {
      type: Number,
      required: true,
      min: 1,
      validate: Number.isSafeInteger,
    },
    price: {
      type: Number,
      required: true,
      validate: (value) => Number.isFinite(value) && value > 0,
    },
    mode: { type: String, required: true, enum: ["BUY", "SELL"] },
  },
  { timestamps: true }
);

module.exports = { OrdersSchema };
