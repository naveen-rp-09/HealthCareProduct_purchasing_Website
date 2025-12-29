// backend/routes/cartRoutes.js
const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

/**
 * =============================
 * 🛒 CART ROUTES
 * =============================
 */

/**
 * ✅ Add Product to Cart
 * POST /api/cart/add
 * body: { productId, quantity }
 */
router.post("/add", auth, async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId)
      return res.status(400).json({ message: "Missing productId" });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = new Cart({ user: req.user.id, items: [] });

    const idx = cart.items.findIndex(
      (it) => it.productId.toString() === productId
    );

    if (idx > -1) {
      cart.items[idx].quantity += Number(quantity);
    } else {
      cart.items.push({ productId, quantity: Number(quantity) });
    }

    await cart.save();
    const populated = await Cart.findById(cart._id).populate("items.productId");

    res.json({
      message: "✅ Product added to cart",
      items: populated.items,
    });
  } catch (err) {
    console.error("❌ Cart add error:", err);
    res.status(500).json({ message: "Server error adding to cart" });
  }
});

/**
 * ✅ Get User's Cart
 * GET /api/cart
 */
router.get("/", auth, async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.productId"
    );
    if (!cart) return res.json({ items: [] });
    res.json(cart);
  } catch (err) {
    console.error("❌ Cart fetch error:", err);
    res.status(500).json({ message: "Server error fetching cart" });
  }
});

/**
 * ✅ Remove Product from Cart
 * POST /api/cart/remove
 * body: { productId }
 */
router.post("/remove", auth, async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId)
      return res.status(400).json({ message: "Product ID required" });

    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart)
      return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter(
      (i) => i.productId.toString() !== productId
    );
    await cart.save();

    const updated = await Cart.findById(cart._id).populate("items.productId");
    res.json({
      message: "✅ Item removed from cart",
      items: updated.items,
    });
  } catch (err) {
    console.error("❌ Cart remove error:", err);
    res.status(500).json({ message: "Server error removing item" });
  }
});

/**
 * ✅ Checkout (Create Order + Clear Cart)
 * POST /api/cart/checkout
 * body: {
 *   shipping: { fullName, addressLine1, city, state, postalCode, country, phone },
 *   payment: { method, provider, transactionId, status },
 *   shippingPrice, taxPrice
 * }
 */
router.post("/checkout", auth, async (req, res) => {
  try {
    const { shipping, payment, shippingPrice = 0, taxPrice = 0 } = req.body;

    // Load cart
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.productId"
    );
    if (!cart || cart.items.length === 0)
      return res.status(400).json({ message: "Your cart is empty" });

    // Build order items
    const items = cart.items.map((it) => {
      const p = it.productId;
      return {
        product: p._id,
        name: p.name,
        price: p.price,
        quantity: it.quantity,
        image: p.image,
      };
    });

    const itemsPrice = items.reduce(
      (s, it) => s + (it.price || 0) * (it.quantity || 1),
      0
    );
    const totalPrice =
      Number(itemsPrice) + Number(shippingPrice) + Number(taxPrice);

    // Create order
    const order = new Order({
      user: req.user.id,
      items,
      shipping: {
        fullName: shipping?.fullName || "Unknown",
        addressLine1: shipping?.addressLine1 || "",
        addressLine2: shipping?.addressLine2 || "",
        city: shipping?.city || "",
        state: shipping?.state || "",
        postalCode: shipping?.postalCode || "",
        country: shipping?.country || "India",
        phone: shipping?.phone || "",
      },
      payment: {
        method: payment?.method || "cod",
        provider: payment?.provider || "",
        transactionId: payment?.transactionId || "",
        status: payment?.status || "Pending",
      },
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      status: payment?.status === "Paid" ? "Processing" : "Pending",
      expectedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    await order.save();

    // 🧮 Optional: reduce stock
    for (const it of cart.items) {
      if (it.productId && typeof it.productId.stock === "number") {
        const newStock = Math.max(0, (it.productId.stock || 0) - it.quantity);
        await Product.findByIdAndUpdate(it.productId._id, { stock: newStock });
      }
    }

    // Clear cart
    cart.items = [];
    await cart.save();

    const populatedOrder = await Order.findById(order._id).populate(
      "items.product"
    );

    res.json({
      message: "✅ Checkout successful! Order placed.",
      order: populatedOrder,
    });
  } catch (err) {
    console.error("❌ Checkout error:", err);
    res.status(500).json({ message: "Server error during checkout" });
  }
});

module.exports = router;
