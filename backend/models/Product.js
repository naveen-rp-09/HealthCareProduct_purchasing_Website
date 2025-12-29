// filename: models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },
    description: {
      type: String,
      default: "No description available",
      trim: true,
    },
    price: {
      type: Number,
      required: [true, "Product price is required"],
      min: [0, "Price must be a positive number"],
    },
    image: {
      type: String,
      default: "/images/placeholder.png",
      get: (v) => v.startsWith("http") ? v : `http://localhost:5000${v}`
    },
    category: {
      type: String,
      default: "General",
      trim: true,
    },
  },
  { timestamps: true, versionKey: false }
);

productSchema.pre("save", function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model("Product", productSchema);
