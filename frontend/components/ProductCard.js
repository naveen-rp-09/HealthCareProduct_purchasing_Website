"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API || "http://localhost:5000";

export default function ProductCard({ product }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  // ✅ Handle image path (backend-relative or absolute)
  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `${API}${
          product.image.startsWith("/") ? product.image : `/${product.image}`
        }`
    : `${API}/images/placeholder.jpg`;

  // ✅ Add to cart logic
  const handleAddToCart = async () => {
    if (!token) {
      setMessage("⚠️ Please login to add products to your cart.");
      setTimeout(() => router.push("/login"), 1200);
      return;
    }

    try {
      setLoading(true);
      const res = await fetch(`${API}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add to cart");
      setMessage("✅ Added to cart successfully!");
      setTimeout(() => setMessage(""), 2000);
    } catch (err) {
      console.error("❌ Add to cart error:", err);
      setMessage("❌ " + (err.message || "Unexpected error."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border rounded-xl shadow hover:shadow-xl transition-all duration-300 p-4 flex flex-col justify-between relative group">
      {/* ✅ Product Image */}
      <div
        className="cursor-pointer relative"
        onClick={() => router.push(`/product/${product._id}`)}
      >
        <img
          src={imageUrl}
          alt={product.name || "Product"}
          className="w-full h-56 object-cover rounded-lg mb-4 transition-transform duration-300 group-hover:scale-105"
          onError={(e) =>
            (e.currentTarget.src = `${API}/images/placeholder.jpg`)
          }
        />
        {product.category && (
          <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded shadow">
            {product.category}
          </span>
        )}
      </div>

      {/* ✅ Product Info */}
      <div className="flex-1">
        <h2
          className="text-lg font-bold text-gray-900 mb-1 line-clamp-1 cursor-pointer hover:text-green-700"
          onClick={() => router.push(`/product/${product._id}`)}
        >
          {product.name || "Unnamed Product"}
        </h2>
        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
          {product.description || "No description available."}
        </p>
        <p className="text-green-700 font-semibold text-lg mb-4">
          ₹{product.price?.toFixed(2) || "N/A"}
        </p>
      </div>

      {/* ✅ Feedback Message */}
      {message && (
        <div
          className={`text-center text-sm mb-3 p-2 rounded ${
            message.startsWith("✅")
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {message}
        </div>
      )}

      {/* ✅ Buttons */}
      <div className="flex gap-2 mt-auto">
        <button
          onClick={() => router.push(`/product/${product._id}`)}
          className="w-1/2 py-2 border border-green-600 text-green-700 rounded hover:bg-green-50 font-semibold transition"
        >
          View Details
        </button>

        <button
          onClick={handleAddToCart}
          disabled={loading}
          className={`w-1/2 py-2 font-semibold rounded text-white transition ${
            loading
              ? "bg-green-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
        >
          {loading ? "Adding..." : "🛒 Add to Cart"}
        </button>
      </div>
    </div>
  );
}
