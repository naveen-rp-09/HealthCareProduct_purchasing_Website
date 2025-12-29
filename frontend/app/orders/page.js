"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "../../components/Header";
import Footer from "../../components/Footer";

const API = process.env.NEXT_PUBLIC_API || "http://localhost:5000";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!token) {
      router.push("/login");
      return;
    }
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API}/api/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch orders");
      setOrders(data.orders || []);
    } catch (err) {
      console.error("❌ Orders fetch error:", err);
      setMessage("⚠️ Could not fetch your orders. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (loading)
    return (
      <>
        <Header />
        <main className="container mx-auto text-center p-6">
          <p className="text-gray-600 text-lg">Loading your orders...</p>
        </main>
        <Footer />
      </>
    );

  return (
    <>
      <Header />
      <main className="container mx-auto p-6">
        <h1 className="text-3xl font-bold text-green-700 mb-6 text-center">
          🧾 Your Orders
        </h1>

        {message && (
          <div className="mb-4 p-3 text-center bg-red-100 text-red-700 rounded">
            {message}
          </div>
        )}

        {orders.length === 0 ? (
          <p className="text-gray-600 text-center text-lg">
            You haven’t placed any orders yet.
          </p>
        ) : (
          <div className="space-y-8">
            {orders.map((order) => (
              <div
                key={order._id}
                className="bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg transition"
              >
                {/* ===== Header Info ===== */}
                <div className="flex justify-between items-center border-b pb-3 mb-3">
                  <h2 className="text-lg font-semibold text-gray-800">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </h2>
                  <span
                    className={`px-3 py-1 text-sm rounded-full ${
                      order.status === "Delivered"
                        ? "bg-green-100 text-green-700"
                        : order.status === "Processing"
                        ? "bg-blue-100 text-blue-700"
                        : order.status === "Cancelled"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>

                {/* ===== Dates ===== */}
                <p className="text-sm text-gray-600 mb-4">
                  Placed on{" "}
                  <span className="font-medium">
                    {new Date(order.createdAt).toLocaleDateString("en-IN")}
                  </span>{" "}
                  • Expected delivery:{" "}
                  <span className="font-medium text-green-700">
                    {order.expectedDelivery
                      ? new Date(order.expectedDelivery).toLocaleDateString(
                          "en-IN"
                        )
                      : "Not available"}
                  </span>
                </p>

                {/* ===== Ordered Items ===== */}
                <div className="space-y-3">
                  {order.items.map((item, i) => (
                    <div
                      key={item.product?._id || i}
                      className="flex justify-between items-center border-t pt-2"
                    >
                      <div className="flex items-center gap-4">
                        <img
                          src={
                            item.image
                              ? item.image.startsWith("http")
                                ? item.image
                                : `${API}${
                                    item.image.startsWith("/")
                                      ? item.image
                                      : "/" + item.image
                                  }`
                              : `${API}/images/placeholder.jpg`
                          }
                          alt={item.name || "Product"}
                          className="w-14 h-14 object-cover rounded"
                          onError={(e) =>
                            (e.target.src = `${API}/images/placeholder.jpg`)
                          }
                        />
                        <div>
                          <p className="font-medium text-gray-800">
                            {item.name || "Unknown Product"}
                          </p>
                          <p className="text-sm text-gray-500">
                            ₹{item.price?.toFixed(2)} × {item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="font-semibold text-gray-700">
                        ₹{(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* ===== Totals ===== */}
                <div className="mt-4 border-t pt-3 text-right">
                  <p className="text-sm text-gray-600">
                    Subtotal: ₹{order.itemsPrice?.toFixed(2) || "0.00"}
                  </p>
                  <p className="text-sm text-gray-600">
                    Shipping: ₹{order.shippingPrice?.toFixed(2) || "0.00"}
                  </p>
                  <p className="text-sm text-gray-600">
                    Tax: ₹{order.taxPrice?.toFixed(2) || "0.00"}
                  </p>
                  <p className="text-lg font-bold text-green-700">
                    Total: ₹{order.totalPrice?.toFixed(2) || "0.00"}
                  </p>
                </div>

                {/* ===== Shipping Details ===== */}
                {order.shipping && (
                  <div className="mt-4 border-t pt-3 text-sm text-gray-700">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      📦 Shipping Details
                    </h3>
                    <p>{order.shipping.fullName}</p>
                    <p>
                      {order.shipping.addressLine1}
                      {order.shipping.addressLine2
                        ? `, ${order.shipping.addressLine2}`
                        : ""}
                      , {order.shipping.city}, {order.shipping.state},{" "}
                      {order.shipping.country} - {order.shipping.postalCode}
                    </p>
                    <p>📞 {order.shipping.phone}</p>
                  </div>
                )}

                {/* ===== Payment Info ===== */}
                {order.payment && (
                  <div className="mt-4 border-t pt-3 text-sm text-gray-700">
                    <h3 className="font-semibold text-gray-800 mb-2">
                      💳 Payment Details
                    </h3>
                    <p>Method: {order.payment.method.toUpperCase()}</p>
                    <p>
                      Status:{" "}
                      <span
                        className={
                          order.payment.status === "Paid"
                            ? "text-green-700 font-medium"
                            : "text-yellow-700"
                        }
                      >
                        {order.payment.status}
                      </span>
                    </p>
                    {order.payment.transactionId && (
                      <p>Transaction ID: {order.payment.transactionId}</p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
