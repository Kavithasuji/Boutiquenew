import React, { useEffect, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import {
  getRecommendations,
  type RecommendedProduct,
} from "../../services/recommendation.service";
import ProductGrid from "../common/ProductGrid";

export const RecommendedProducts: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    let isMounted = true;

    const fetchRecommendations = async () => {
      try {
        setLoading(true);
        setError(false);
        const data = await getRecommendations();
        if (isMounted) {
          const recs = data?.recommendedProducts;
          if (Array.isArray(recs) && recs.length > 0) {
            setProducts(recs);
          } else {
            setProducts([]);
          }
        }
      } catch (err) {
        console.error("Error fetching recommended products:", err);
        if (isMounted) {
          setError(true);
          setProducts([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchRecommendations();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated]);

  // Requirement 2: If the user is not authenticated, do not render this section.
  if (!isAuthenticated) {
    return null;
  }

  // Requirement 9: If the request fails or returns an empty array, hide the section instead of showing an error.
  if (!loading && (error || products.length === 0)) {
    return null;
  }

  return (
    <section className="bg-[#111111] py-16 text-white border-t border-white/5">
      <div className="mx-auto max-w-[1500px] px-8">
        {/* Section Header */}
        <div className="mb-12 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[4px] text-[#ff7a86]">
            <span>✦</span>
            <span>Tailored For You</span>
            <span>✦</span>
          </div>
          <h2
            className="mt-3 text-3xl font-light uppercase tracking-[4px] md:text-4xl text-white"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Recommended For You
          </h2>
          <div className="mt-4 h-[2px] w-20 rounded-full bg-[#d72638]" />
        </div>

        {/* Requirement 8: Show a loading state while fetching recommendations */}
        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-[#d72638]/20 border-t-[#d72638]" />
            <p className="mt-4 text-xs uppercase tracking-[3px] text-gray-400">
              Curating your recommendations...
            </p>
          </div>
        ) : (
          /* Requirement 7: Display recommended products using ProductGrid */
          <ProductGrid products={products} />
        )}
      </div>
    </section>
  );
};

export default RecommendedProducts;
