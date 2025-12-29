"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const API = process.env.NEXT_PUBLIC_API || "http://localhost:5000";

export default function CartPage() {
  const router = useRouter();
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [showCheckout, setShowCheckout] = useState(false);

  const [shipping, setShipping] = useState({
    fullName: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
    phone: "",
  });

  const [payment, setPayment] = useState({
    method: "card",
    provider: "TestPay",
    transactionId: "",
    status: "Pending",
  });

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // ✅ Fetch cart on mount
  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    fetchCart();
  }, []);

  // ✅ Fetch user's cart with product details
  const fetchCart = async () => {
    try {
      const res = await fetch(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to load cart");
      setCart(data.items || []);
    } catch (err) {
      console.error("❌ Cart fetch error:", err);
      setMessage("⚠️ Could not fetch cart.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Remove item from cart
  const handleRemove = async (productId) => {
    try {
      const res = await fetch(`${API}/api/cart/remove`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setCart(data.items || []);
    } catch (err) {
      console.error("❌ Remove error:", err);
      setMessage("❌ Failed to remove item.");
    }
  };

  // ✅ Calculate totals
  const itemsTotal = cart.reduce(
    (sum, item) => sum + (item.productId?.price || 0) * item.quantity,
    0
  );
  const tax = Math.round(itemsTotal * 0.05); // 5% tax
  const shippingFee = itemsTotal > 0 ? 50 : 0;
  const total = itemsTotal + tax + shippingFee;

  // ✅ Handle checkout (creates order)
  const handleCheckout = async (e) => {
    e.preventDefault();
    setMessage("");

    // Simulate payment transaction
    let updatedPayment = { ...payment };
    if (payment.method !== "cod") {
      updatedPayment = {
        ...payment,
        transactionId: "TXN-" + Date.now(),
        status: "Paid",
      };
    }

    try {
      const res = await fetch(`${API}/api/cart/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          shipping,
          payment: updatedPayment,
          shippingPrice: shippingFee,
          taxPrice: tax,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setMessage("✅ Order placed successfully!");
      setCart([]);
      setShowCheckout(false);

      // Slight delay before redirecting to orders page
      setTimeout(() => router.push("/orders"), 1200);
    } catch (err) {
      console.error("❌ Checkout error:", err);
      setMessage("❌ Checkout failed. Please try again.");
    }
  };

  // ✅ Loading state
  if (loading)
    return (
      <>
        <Header />
        <main className="container mx-auto text-center p-6">
          <p>Loading your cart...</p>
        </main>
        <Footer />
      </>
    );

  // ✅ Main Cart UI
  return (
    <>
      <Header />
      <main className="container mx-auto p-6 relative">
        <h1 className="text-3xl font-bold text-green-700 mb-6">Your Cart</h1>

        {message && (
          <div
            className={`mb-4 p-3 text-center rounded ${
              message.startsWith("✅")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {cart.length === 0 ? (
          <p className="text-gray-500 text-center mt-10 text-lg">
            🛒 Your cart is empty. <br /> Add some healthy mixes to get started!
          </p>
        ) : (
          <div className="space-y-4">
            {cart.map((item) => (
              <div
                key={item.productId?._id || item._id}
                className="flex items-center justify-between bg-white p-4 rounded shadow hover:shadow-md transition"
              >
                {/* Product image & info */}
                <div className="flex items-center space-x-4">
                  <img
                    src={
                      item.productId?.image
                        ? item.productId.image.startsWith("http")
                          ? item.productId.image
                          : `${API}${
                              item.productId.image.startsWith("/")
                                ? item.productId.image
                                : "/" + item.productId.image
                            }`
                        : `${API}/images/placeholder.jpg`
                    }
                    alt={item.productId?.name || "Product"}
                    className="w-20 h-20 object-cover rounded"
                    onError={(e) =>
                      (e.target.src = `${API}/images/placeholder.jpg`)
                    }
                  />
                  <div>
                    <p className="font-semibold text-gray-800">
                      {item.productId?.name || "Unknown Product"}
                    </p>
                    <p className="text-gray-500">
                      ₹{item.productId?.price?.toFixed(2)} × {item.quantity}
                    </p>
                  </div>
                </div>

                {/* Remove button */}
                <button
                  onClick={() => handleRemove(item.productId?._id)}
                  className="text-red-500 hover:text-red-700 font-semibold"
                >
                  ✕ Remove
                </button>
              </div>
            ))}

            {/* Totals + Checkout */}
            <div className="bg-gray-50 rounded-lg p-4 mt-6 border-t">
              <div className="flex justify-between py-1 text-gray-700">
                <span>Subtotal:</span>
                <span>₹{itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 text-gray-700">
                <span>Tax (5%):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 text-gray-700">
                <span>Shipping:</span>
                <span>₹{shippingFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg border-t pt-2 mt-2 text-green-700">
                <span>Total:</span>
                <span>₹{total.toFixed(2)}</span>
              </div>
              <div className="text-right mt-4">
                <button
                  onClick={() => setShowCheckout(true)}
                  className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ✅ Checkout Modal */}
        {showCheckout && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-lg relative overflow-y-auto max-h-[90vh]">
              <button
                onClick={() => setShowCheckout(false)}
                className="absolute top-2 right-3 text-gray-500 hover:text-gray-800 text-xl"
              >
                ✕
              </button>

              <h2 className="text-2xl font-bold text-green-700 mb-4">
                Shipping & Payment Details
              </h2>

              <form onSubmit={handleCheckout} className="space-y-3">
                {/* Shipping Fields */}
                {[
                  ["Full Name", "fullName"],
                  ["Address Line 1", "addressLine1"],
                  ["Address Line 2", "addressLine2"],
                  ["City", "city"],
                  ["State", "state"],
                  ["Postal Code", "postalCode"],
                  ["Country", "country"],
                  ["Phone", "phone"],
                ].map(([label, key]) => (
                  <input
                    key={key}
                    type="text"
                    placeholder={label}
                    value={shipping[key]}
                    onChange={(e) =>
                      setShipping({ ...shipping, [key]: e.target.value })
                    }
                    required={key !== "addressLine2"}
                    className="border p-2 w-full rounded"
                  />
                ))}

                {/* Payment */}
                <label className="block text-gray-700 mt-3 font-semibold">
                  Payment Method
                </label>
                <select
                  value={payment.method}
                  onChange={(e) =>
                    setPayment({ ...payment, method: e.target.value })
                  }
                  className="border p-2 w-full rounded"
                >
                  <option value="card">Card</option>
                  <option value="cod">Cash on Delivery</option>
                  <option value="upi">UPI</option>
                </select>

                <button
                  type="submit"
                  className="bg-green-600 text-white w-full py-2 rounded mt-4 hover:bg-green-700"
                >
                  Place Order
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
