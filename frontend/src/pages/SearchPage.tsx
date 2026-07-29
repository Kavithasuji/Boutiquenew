import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { searchProducts } from "../services/search.service";
import type { SearchProduct } from "../types/search";
import useDebounce from "../hooks/useDebounce";
import { highlightText } from "../utils/highlight";
import { Search, ArrowRight } from "lucide-react";

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get("q") || "";

  const [localQuery, setLocalQuery] = useState(urlQuery);
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<SearchProduct[]>([]);

  // Keep local query input in sync with URL changes
  useEffect(() => {
    setLocalQuery(urlQuery);
  }, [urlQuery]);

  const debouncedQuery = useDebounce(localQuery, 300);

  // Update URL search parameters when debounced query changes
  useEffect(() => {
    const trimmed = debouncedQuery.trim();
    if (trimmed !== urlQuery.trim()) {
      if (trimmed) {
        setSearchParams({ q: trimmed }, { replace: true });
      } else {
        setSearchParams({}, { replace: true });
      }
    }
  }, [debouncedQuery, setSearchParams, urlQuery]);

  // Fetch and filter search results
  useEffect(() => {
    const trimmed = urlQuery.trim();
    if (!trimmed) {
      setProducts([]);
      return;
    }

    const fetchSearchResults = async () => {
      try {
        setLoading(true);
        const data = await searchProducts(trimmed);
        setProducts(data.products || []);
      } catch (err) {
        console.error(err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSearchResults();
  }, [urlQuery]);

  return (
    <section className="min-h-screen bg-[#111111] py-28 text-white">
      <div className="mx-auto max-w-[1500px] px-8">
        
        {/* Breadcrumb */}
        <div className="flex items-center gap-3 text-sm tracking-wide text-gray-500">
          <Link to="/" className="transition hover:text-[#d72638]">
            Home
          </Link>
          <span>/</span>
          <span className="text-gray-300">Search</span>
        </div>

        {/* Page Header */}
        <div className="mt-8 flex flex-col items-center text-center">
          <h1
            className="text-4xl font-light uppercase tracking-[4px] md:text-5xl"
            style={{ fontFamily: "'Montserrat', sans-serif" }}
          >
            Search Catalog
          </h1>
          <div className="mt-4 h-[2px] w-24 rounded-full bg-[#d72638]" />

          {/* Elegant Search Input */}
          <div className="relative mt-8 w-full max-w-2xl">
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Search by product name..."
              className="w-full rounded-full border border-white/10 bg-white/5 py-4 pl-8 pr-16 text-base text-white placeholder:text-gray-500 backdrop-blur-xl transition duration-300 focus:border-[#d72638] focus:bg-white/10 focus:outline-none focus:shadow-[0_0_20px_rgba(215,38,56,0.2)]"
            />
            <Search
              size={20}
              className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>

          {urlQuery.trim() && (
            <p className="mt-6 text-sm tracking-wider text-gray-400 uppercase">
              {loading ? (
                "Searching..."
              ) : (
                <>
                  Showing {products.length} {products.length === 1 ? "result" : "results"} for{" "}
                  <span className="text-[#ff7a86] font-semibold">"{urlQuery}"</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* Results Section */}
        <div className="mt-16">
          {loading ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-[3px] border-[#d72638]/20 border-t-[#d72638]" />
              <p className="mt-6 text-sm uppercase tracking-[4px] text-gray-400">
                Searching Catalog...
              </p>
            </div>
          ) : products.length > 0 ? (
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/product/${product.slug}`}
                  className="group"
                >
                  <article className="overflow-hidden rounded-[28px] border border-white/5 bg-[#181818] transition-all duration-500 hover:-translate-y-2 hover:border-[#d72638]/40 hover:shadow-[0_20px_60px_rgba(215,38,56,0.15)] flex flex-col h-full">
                    
                    {/* Image Container */}
                    <div className="relative overflow-hidden aspect-[4/5] bg-[#111] flex-shrink-0">
                      {product.colors && product.colors[0]?.imageUrl ? (
                        <img
                          src={product.colors[0].imageUrl}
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
                        {product.category && (
                          <p className="text-[10px] uppercase tracking-[3px] text-[#ff7a86] mb-2 font-medium">
                            {product.category.name}
                          </p>
                        )}
                        <h4 className="line-clamp-2 text-lg font-light uppercase tracking-[1px] text-white group-hover:text-[#ff7a86] transition-colors duration-300">
                          {highlightText(product.name, urlQuery)}
                        </h4>
                      </div>

                      <div className="mt-6 flex items-end justify-between">
                        <span className="text-2xl font-semibold text-[#d72638]">
                          ₹{product.price}
                        </span>
                      </div>
                    </div>

                  </article>
                </Link>
              ))}
            </div>
          ) : (
            urlQuery.trim() ? (
              <div className="flex min-h-[450px] items-center justify-center rounded-[32px] border border-white/10 bg-[#181818] p-12">
                <div className="text-center max-w-md">
                  <div className="text-[10px] uppercase tracking-[3px] text-[#ff7a86]">
                    <span className="text-5xl block mb-4">✦</span>
                  </div>
                  <h2
                    className="mt-6 text-3xl font-light uppercase tracking-[4px] text-white"
                    style={{ fontFamily: "'Montserrat', sans-serif" }}
                  >
                    No Products Found
                  </h2>
                  <div className="mx-auto mt-4 h-[2px] w-16 bg-[#d72638] rounded-full" />
                  <p className="mt-6 leading-relaxed text-gray-400 text-sm">
                    We couldn't find any products matching <span className="text-[#ff7a86] font-semibold">"{urlQuery}"</span>.
                    Try checking your spelling or search using a different term.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-[32px] border border-white/5 bg-[#181818]/50 p-12 text-center">
                <span className="text-4xl text-[#d72638] mb-4">✦</span>
                <p className="max-w-md text-gray-400 text-sm leading-relaxed uppercase tracking-wider">
                  Enter a search term above to explore our collections.
                </p>
              </div>
            )
          )}
        </div>

      </div>
    </section>
  );
};

export default SearchPage;
