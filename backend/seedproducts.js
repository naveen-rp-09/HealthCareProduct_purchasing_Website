// filename: backend/seedProducts.js
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const Product = require("./models/Product");
require("dotenv").config();

// ✅ Define sample product data
const products = [
  {
    name: "Vital Mix 1",
    description: "A healthy mix of nuts, seeds, and essential nutrients for daily vitality.",
    price: 250,
    category: "Health Mix",
    stock: 50,
    image: "/images/product1.jpg",
  },
  {
    name: "Vital Mix 2",
    description: "Boosts immunity and energy naturally with powerful ingredients.",
    price: 300,
    category: "Energy Booster",
    stock: 40,
    image: "/images/product2.jpg",
  },
  {
    name: "Vital Mix 3",
    description: "Rich in vitamins and minerals for strong bones and a healthy heart.",
    price: 350,
    category: "Nutrition Mix",
    stock: 60,
    image: "/images/product3.jpeg",
  },
];

// ✅ Function to validate image existence in /public/images
const validateImages = () => {
  const publicDir = path.join(__dirname, "public", "images");
  products.forEach((p) => {
    const imagePath = path.join(publicDir, path.basename(p.image));
    if (!fs.existsSync(imagePath)) {
      console.warn(`⚠️ Warning: ${path.basename(p.image)} not found in /public/images`);
      p.image = "/images/placeholder.jpg"; // fallback if missing
    }
  });
};

// ✅ Seeding function
(async () => {
  try {
    if (!process.env.MONGO_URI) throw new Error("❌ MONGO_URI missing in .env file");

    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Validate image existence
    validateImages();

    // Loop through products to update or insert individually
    for (const item of products) {
      const existing = await Product.findOne({ name: item.name });
      if (existing) {
        await Product.updateOne({ _id: existing._id }, { $set: item });
        console.log(`🔄 Updated existing product: ${item.name}`);
      } else {
        await Product.create(item);
        console.log(`🌱 Inserted new product: ${item.name}`);
      }
    }

    console.log("✅ Seeding completed successfully!");
  } catch (err) {
    console.error("❌ Error during seeding:", err);
  } finally {
    await mongoose.connection.close();
    console.log("🔒 MongoDB connection closed");
  }
})();
