import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useHybridSearch } from '../../hooks/useHybridSearch';
import SearchDropdown from './SearchDropdown';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  const { results, loading, search } = useHybridSearch(300);

  // Handle search input
  const handleSearch = (value: string) => {
    setQuery(value);
    search(value);
    setIsOpen(true);
  };

  // Handle form submission
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
    }
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Close dropdown on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl">
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => query && setIsOpen(true)}
          placeholder="Search for products..."
          className="w-full rounded-full border border-white/10 bg-white/5 py-3 pl-12 pr-12 text-base text-white placeholder:text-gray-500 backdrop-blur-xl transition duration-300 focus:border-[#d72638] focus:bg-white/10 focus:outline-none focus:shadow-[0_0_20px_rgba(215,38,56,0.2)]"
        />
        <Search
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              search('');
              setIsOpen(false);
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        )}
      </form>

      {isOpen && query && (
        <SearchDropdown
          keywordMatches={results?.keywordMatches || []}
          aiRecommendations={results?.aiRecommendations || []}
          query={query}
          loading={loading}
          onClose={handleClose}
        />
      )}
    </div>
  );
};

export default SearchBar;