"use client";

import { useEffect, useState } from "react";
import ProductCard from "../components/ProductCard";
import Header from "../components/Header";
import Footer from "../components/Footer";

const API = process.env.NEXT_PUBLIC_API || "http://localhost:5000";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ✅ Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API}/api/products`);
        if (!res.ok) throw new Error("Server responded with " + res.status);

        const data = await res.json();

        if (Array.isArray(data)) {
          const normalized = data.map((p) => ({
            ...p,
            image: p.image?.startsWith("http")
              ? p.image
              : `${API}${p.image?.startsWith("/") ? p.image : `/${p.image}`}`,
          }));
          setProducts(normalized);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error("❌ Fetch products failed:", err);
        setError("Failed to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleRetry = () => {
    setError("");
    setLoading(true);
    setTimeout(() => window.location.reload(), 500);
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50">
        {/* ✅ Hero Section */}
        <section className="bg-green-600 text-white text-center py-16 shadow-inner">
          <h1 className="text-5xl font-extrabold mb-3">
            Welcome to <span className="text-yellow-200">VitalMix</span>
          </h1>
          <p className="text-lg max-w-2xl mx-auto opacity-90">
            Discover our natural, healthy, and delicious mixes crafted with care for your well-being.
          </p>
        </section>

        <section className="container mx-auto px-6 py-10">
          {/* ✅ Loading Skeleton */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-gray-200 h-72 rounded-lg"
                ></div>
              ))}
            </div>
          ) : error ? (
            // ✅ Error Message
            <div className="text-center mt-8">
              <p className="text-red-600 text-lg mb-4">{error}</p>
              <button
                onClick={handleRetry}
                className="bg-green-600 text-white px-5 py-2 rounded hover:bg-green-700 transition"
              >
                Retry
              </button>
            </div>
          ) : products.length > 0 ? (
            // ✅ Product Grid
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id || product.id} product={product} />
              ))}
            </div>
          ) : (
            // ✅ Empty State
            <div className="text-center mt-8">
              <p className="text-gray-600 text-lg mb-2">
                No products available right now.
              </p>
              <p className="text-sm text-gray-500">
                Please check back soon for new arrivals.
              </p>
            </div>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
}
