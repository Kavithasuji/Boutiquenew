import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export interface SimilarityProductCardItem {
  id: string;
  name: string;
  slug: string;
  price: string;
  description: string;
  imageUrl: string;
  distance: number;
}

export interface SimilarityProductCardProps {
  product: SimilarityProductCardItem;
}

export const SimilarityProductCard: React.FC<SimilarityProductCardProps> = ({ product }) => {
  const similarity = Math.max(0, Math.round((1 - product.distance) * 100));

  const getSimilarityColor = (score: number) => {
    if (score >= 90) return "bg-green-500/20 text-green-400 border-green-500/40";
    if (score >= 70) return "bg-blue-500/20 text-blue-400 border-blue-500/40";
    if (score >= 50) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/40";
    return "bg-gray-500/20 text-gray-400 border-gray-500/40";
  };

  return (
    <Link to={`/product/${product.slug}`} className="group block h-full">
      <article className="overflow-hidden rounded-[28px] border border-white/5 bg-[#181818] transition-all duration-500 hover:-translate-y-2 hover:border-[#d72638]/40 hover:shadow-[0_20px_60px_rgba(215,38,56,0.15)] flex flex-col h-full">
        {/* Image Container */}
        <div className="relative overflow-hidden aspect-[4/5] bg-[#111] flex-shrink-0">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-gray-600 bg-neutral-900">
              No Image
            </div>
          )}

          {/* Similarity Badge */}
          <div className={`absolute left-5 top-5 rounded-full border px-4 py-2 backdrop-blur-xl ${getSimilarityColor(similarity)}`}>
            <span className="text-[10px] uppercase tracking-[2px] font-semibold">
              {similarity}% Match
            </span>
          </div>

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Hover Details Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition duration-500 group-hover:opacity-100">
            <div className="rounded-full border border-white/20 bg-white/10 px-6 py-2.5 backdrop-blur-xl flex items-center gap-2">
              <span className="text-xs uppercase tracking-[3px] text-white">
                View Product
              </span>
              <ArrowRight size={14} className="text-white" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1 justify-between">
          <div>
            <h4 className="line-clamp-2 text-lg font-light uppercase tracking-[1px] text-white group-hover:text-[#ff7a86] transition-colors duration-300">
              {product.name}
            </h4>
            {product.description && (
              <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                {product.description}
              </p>
            )}
          </div>

          <div className="mt-6 flex items-end justify-between">
            <span className="text-2xl font-semibold text-[#d72638]">
              ₹{product.price}
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
};

export default SimilarityProductCard;