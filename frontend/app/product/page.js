"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Header from "../../../components/Header";
import Footer from "../../../components/Footer";

const API = process.env.NEXT_PUBLIC_API || "http://localhost:5000";

export default function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  // ✅ Fetch product by ID
  useEffect(() => {
    if (!id) return;
    const loadProduct = async () => {
      try {
        const res = await fetch(`${API}/api/products/${id}`);
        if (!res.ok) throw new Error("Product not found");
        const data = await res.json();
        setProduct(data);
      } catch (err) {
        console.error("❌ Product fetch error:", err);
        setMessage("⚠️ Could not load product details.");
      } finally {
        setLoading(false);
      }
    };
    loadProduct();
  }, [id]);

  // ✅ Add to cart handler
  const handleAddToCart = async () => {
    const token =
      typeof window !== "undefined" ? localStorage.getItem("token") : null;

    if (!token) {
      setMessage("⚠️ Please login first to add products to your cart.");
      setTimeout(() => router.push("/login"), 1000);
      return;
    }

    try {
      const res = await fetch(`${API}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product._id, quantity: 1 }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to add product");
      setMessage("✅ Added to cart successfully!");
      setTimeout(() => setMessage(""), 2500);
    } catch (err) {
      console.error("❌ Add to cart error:", err);
      setMessage("❌ " + (err.message || "Something went wrong."));
    }
  };

  // ✅ Loading Skeleton
  if (loading)
    return (
      <>
        <Header />
        <main className="container mx-auto p-8 text-center">
          <div className="animate-pulse bg-gray-200 h-64 rounded-lg mx-auto w-1/2 mb-4"></div>
          <p className="text-gray-600 text-lg">Loading product details...</p>
        </main>
        <Footer />
      </>
    );

  // ✅ Not Found State
  if (!product)
    return (
      <>
        <Header />
        <main className="container mx-auto p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Product Not Found
          </h2>
          <button
            className="text-green-600 underline"
            onClick={() => router.push("/")}
          >
            ← Back to Home
          </button>
        </main>
        <Footer />
      </>
    );

  // ✅ Compute image URL (handles backend-relative /images paths)
  const imageUrl = product.image
    ? product.image.startsWith("http")
      ? product.image
      : `${API}${
          product.image.startsWith("/") ? product.image : "/" + product.image
        }`
    : `${API}/images/placeholder.jpg`;

  // ✅ Main Product View
  return (
    <>
      <Header />
      <main className="container mx-auto p-6 md:p-10">
        {message && (
          <div
            className={`text-center p-3 rounded mb-6 font-medium ${
              message.startsWith("✅")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-10 items-start bg-white p-6 rounded-xl shadow-lg">
          {/* ✅ Product Image */}
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full md:w-1/2 h-auto rounded-lg shadow-md object-cover"
            onError={(e) => (e.currentTarget.src = `${API}/images/placeholder.jpg`)}
          />

          {/* ✅ Product Details */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-3 text-gray-900">
              {product.name}
            </h1>

            {product.category && (
              <p className="text-sm text-green-600 font-semibold mb-2 uppercase tracking-wide">
                {product.category}
              </p>
            )}

            <p className="text-2xl font-bold text-green-700 mb-4">
              ₹{product.price?.toFixed(2) || "N/A"}
            </p>

            <p className="text-gray-700 leading-relaxed mb-6">
              {product.description || "No description available for this item."}
            </p>

            <div className="flex gap-3">
              <button
                onClick={handleAddToCart}
                className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700 transition-all duration-200 shadow-md"
              >
                🛒 Add to Cart
              </button>

              <button
                onClick={() => router.push("/cart")}
                className="border border-green-600 text-green-700 px-8 py-3 rounded-lg hover:bg-green-50 transition-all duration-200"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>

        {/* ✅ Back Link */}
        <div className="text-center mt-8">
          <button
            className="text-green-700 underline font-semibold hover:text-green-800"
            onClick={() => router.push("/")}
          >
            ← Back to Home
          </button>
        </div>
      </main>
      <Footer />
    </>
  );
}
