// src/components/SearchBar.tsx
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaSearch, FaTimes } from 'react-icons/fa';

interface SearchBarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ isOpen, onClose }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  // Static suggestion list (bisa diganti API nanti)
  const staticKeywords = [
    "Cybersecurity",
    "Workshop",
    "Seminar Nasional",
    "Artificial Intelligence",
    "UI/UX",
    "Bootcamp",
    "Training",
    "Webinar",
  ];

  useEffect(() => {
    if (isOpen && inputRef.current) inputRef.current.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSuggestions([]);
      return;
    }
    const filtered = staticKeywords.filter((k) =>
      k.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setSuggestions(filtered);
  }, [searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLoading(true);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    onClose();
    setLoading(false);
  };

  return (
    <div
      className={`
        absolute left-0 right-0 top-full mx-auto max-w-7xl px-4 md:px-8 z-40
        transition-all duration-300 ease-in-out origin-top
        ${isOpen ? "opacity-100 scale-y-100" : "opacity-0 scale-y-0 pointer-events-none"}
      `}
    >
      <div className="bg-gray-200 rounded-b-3xl shadow-lg overflow-hidden">
        <form onSubmit={handleSearch} className="p-4 relative">
          <input
            ref={inputRef}
            type="text"
            placeholder="Cari event atau jadwal..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 pl-12 pr-10 rounded-full border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#4B3483] bg-white"
            disabled={loading}
          />
          <FaSearch className="absolute left-8 top-1/2 -translate-y-1/2 text-gray-400" />

          {loading ? (
            <div className="absolute right-8 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-[#4B3483]"></div>
            </div>
          ) : searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-8 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <FaTimes />
            </button>
          )}
        </form>

        {/* Dropdown Suggestions */}
        {suggestions.length > 0 && (
          <div className="bg-white border-t border-gray-200 max-h-56 overflow-auto">
            {suggestions.map((item, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  navigate(`/search?q=${encodeURIComponent(item)}`);
                  setSearchQuery('');
                  onClose();
                }}
                className="w-full text-left px-4 py-2 hover:bg-gray-100"
              >
                {item}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
