import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export interface ProductCardItem {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPrice?: number | null;
  image?: string | null;
  brand?: string;
  category?: string | { id?: string; name?: string; slug?: string };
  color?: string;
  colors?: any;
}

export interface ProductCardProps {
  product: ProductCardItem;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const imageUrl =
    product.image ||
    (Array.isArray(product.colors) && product.colors[0]?.imageUrl
      ? product.colors[0].imageUrl
      : null);

  const categoryName =
    typeof product.category === "string"
      ? product.category
      : product.category?.name;

  const displayPrice = product.discountPrice ?? product.price;
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;

  return (
    <Link to={`/product/${product.slug}`} className="group block h-full">
      <article className="overflow-hidden rounded-[28px] border border-white/5 bg-[#181818] transition-all duration-500 hover:-translate-y-2 hover:border-[#d72638]/40 hover:shadow-[0_20px_60px_rgba(215,38,56,0.15)] flex flex-col h-full">
        {/* Image Container */}
        <div className="relative overflow-hidden aspect-[4/5] bg-[#111] flex-shrink-0">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full flex items-center justify-center text-gray-600 bg-neutral-900">
              No Image
            </div>
          )}

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Color Badge if available */}
          {product.color && (
            <div className="absolute left-5 top-5 rounded-full border border-[#d72638]/40 bg-black/70 px-4 py-2 backdrop-blur-xl">
              <span className="text-[10px] uppercase tracking-[4px] text-[#ff7a86]">
                {product.color}
              </span>
            </div>
          )}

          {/* Hover Details Overlay */}
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition duration-500 group-hover:opacity-100">
            <div className="rounded-full border border-white/20 bg-white/10 px-6 py-2.5 backdrop-blur-xl flex items-center gap-2">
              <span className="text-xs uppercase tracking-[3px] text-white">
                View Details
              </span>
              <ArrowRight size={14} className="text-white" />
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col flex-1 justify-between">
          <div>
            {categoryName && (
              <p className="text-[10px] uppercase tracking-[3px] text-[#ff7a86] mb-2 font-medium">
                {categoryName}
              </p>
            )}
            <h4 className="line-clamp-2 text-lg font-light uppercase tracking-[1px] text-white group-hover:text-[#ff7a86] transition-colors duration-300">
              {product.name}
            </h4>
          </div>

          <div className="mt-6 flex items-end justify-between">
            <span className="text-2xl font-semibold text-[#d72638]">
              ₹{displayPrice}
            </span>
            {hasDiscount && (
              <span className="text-sm text-gray-400 line-through">
                ₹{product.price}
              </span>
            )}
          </div>
        </div>
      </article>
    </Link>
  );
};

export default ProductCard;
