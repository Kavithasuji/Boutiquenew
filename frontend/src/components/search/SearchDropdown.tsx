import { Link } from 'react-router-dom';
import type { SearchProduct } from '../../types/search';
import { Sparkles, Search } from 'lucide-react';

interface SearchDropdownProps {
  keywordMatches: SearchProduct[];
  aiRecommendations: SearchProduct[];
  query: string;
  loading: boolean;
  onClose: () => void;
}

const SearchDropdown = ({
  keywordMatches,
  aiRecommendations,
  query,
  loading,
  onClose,
}: SearchDropdownProps) => {
  if (loading) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-[#181818] border border-white/10 rounded-2xl shadow-2xl z-50 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-[2px] border-[#d72638]/20 border-t-[#d72638]" />
          <span className="ml-3 text-sm text-gray-400">Searching...</span>
        </div>
      </div>
    );
  }

  if (keywordMatches.length === 0 && aiRecommendations.length === 0) {
    return (
      <div className="absolute top-full left-0 right-0 mt-2 bg-[#181818] border border-white/10 rounded-2xl shadow-2xl z-50 p-6">
        <div className="flex flex-col items-center justify-center py-8">
          <Search size={32} className="text-gray-600 mb-2" />
          <p className="text-sm text-gray-400">No products found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute top-full left-0 right-0 mt-2 bg-[#181818] border border-white/10 rounded-2xl shadow-2xl z-50 max-h-[500px] overflow-y-auto">
      {/* Header */}
      <div className="p-4 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Search size={16} className="text-[#d72638]" />
          <span className="text-sm font-medium text-white">
            {query}
          </span>
        </div>
      </div>

      {/* Keyword Matches Section */}
      {keywordMatches.length > 0 && (
        <div className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Search size={14} className="text-gray-400" />
            <span className="text-xs uppercase tracking-[2px] text-gray-400">
              Keyword Matches
            </span>
          </div>
          <div className="space-y-2">
            {keywordMatches.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0">
                  {product.colors && product.colors[0]?.imageUrl ? (
                    <img
                      src={product.colors[0].imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#111] flex items-center justify-center">
                      <span className="text-xs text-gray-600">No img</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate group-hover:text-[#d72638] transition-colors">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {product.category?.name}
                  </p>
                </div>
                <div className="text-sm font-semibold text-[#d72638]">
                  ₹{product.price}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* AI Recommendations Section */}
      {aiRecommendations.length > 0 && (
        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={14} className="text-[#d72638]" />
            <span className="text-xs uppercase tracking-[2px] text-[#ff7a86]">
              AI Recommendations
            </span>
          </div>
          <div className="space-y-2">
            {aiRecommendations.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.slug}`}
                onClick={onClose}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group"
              >
                <div className="h-12 w-12 rounded-lg overflow-hidden flex-shrink-0">
                  {product.colors && product.colors[0]?.imageUrl ? (
                    <img
                      src={product.colors[0].imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full bg-[#111] flex items-center justify-center">
                      <span className="text-xs text-gray-600">No img</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white truncate group-hover:text-[#d72638] transition-colors">
                    {product.name}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {product.category?.name}
                  </p>
                </div>
                <div className="text-sm font-semibold text-[#d72638]">
                  ₹{product.price}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="p-3 border-t border-white/10 text-center">
        <Link
          to={`/search?q=${encodeURIComponent(query)}`}
          onClick={onClose}
          className="text-xs text-gray-400 hover:text-[#d72638] transition-colors"
        >
          View all {keywordMatches.length + aiRecommendations.length} results
        </Link>
      </div>
    </div>
  );
};

export default SearchDropdown;