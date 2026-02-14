import { useState, useRef, useEffect } from "react";
import { ChevronDown, X } from "lucide-react";

interface ComboboxProps {
  value: string;
  onValueChange: (value: string) => void;
  suggestions: string[];
  placeholder?: string;
  className?: string;
}

/**
 * Searchable combobox with autocomplete suggestions
 * - Shows matching suggestions as user types (case-insensitive substring match)
 * - Supports Tab/Enter to accept suggestion
 * - Allows custom input if no exact match found
 */
export function Combobox({
  value,
  onValueChange,
  suggestions,
  placeholder = "Type to search...",
  className = "",
}: ComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value || "");
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter suggestions based on input
  useEffect(() => {
    const trimmedInput = (inputValue || "").trim();
    if (!trimmedInput) {
      setFilteredSuggestions(suggestions);
      setHighlightedIndex(-1);
      return;
    }

    const query = trimmedInput.toLowerCase();
    const filtered = suggestions.filter((s) =>
      s.toLowerCase().includes(query)
    );
    setFilteredSuggestions(filtered);
    setHighlightedIndex(-1);
  }, [inputValue, suggestions]);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sync inputValue when value prop changes from outside
  useEffect(() => {
    setInputValue(value || "");
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setIsOpen(true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && filteredSuggestions.length > 0) {
      if (e.key === "ArrowDown" || e.key === "Tab") {
        e.preventDefault();
        setIsOpen(true);
        setHighlightedIndex(0);
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          prev < filteredSuggestions.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : -1));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0) {
          selectSuggestion(filteredSuggestions[highlightedIndex]);
        } else if ((inputValue || "").trim()) {
          // Accept custom input
          onValueChange((inputValue || "").trim());
          setIsOpen(false);
        }
        break;
      case "Tab":
        if (highlightedIndex >= 0) {
          e.preventDefault();
          selectSuggestion(filteredSuggestions[highlightedIndex]);
        } else if ((inputValue || "").trim()) {
          onValueChange((inputValue || "").trim());
          setIsOpen(false);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  const selectSuggestion = (suggestion: string) => {
    setInputValue(suggestion);
    onValueChange(suggestion);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const clearValue = () => {
    setInputValue("");
    onValueChange("");
    inputRef.current?.focus();
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (filteredSuggestions.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          className="w-full px-3 py-2 pr-8 rounded-lg bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
        />
        {inputValue && (
          <button
            onClick={clearValue}
            className="absolute right-8 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X size={16} />
          </button>
        )}
        <ChevronDown
          size={16}
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </div>

      {/* Dropdown suggestions */}
      {isOpen && filteredSuggestions.length > 0 && (
        <div className="absolute top-full mt-1 w-full bg-secondary border border-border rounded-lg shadow-lg z-50 max-h-64 overflow-y-auto">
          {filteredSuggestions.map((suggestion, index) => (
            <button
              key={suggestion}
              onClick={() => selectSuggestion(suggestion)}
              className={`w-full text-left px-3 py-2.5 text-sm transition-colors ${
                index === highlightedIndex
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-primary/10"
              }`}
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* No suggestions message */}
      {isOpen && (inputValue || "").trim() && filteredSuggestions.length === 0 && (
        <div className="absolute top-full mt-1 w-full bg-secondary border border-border rounded-lg shadow-lg z-50 p-3">
          <p className="text-xs text-muted-foreground text-center">
            No suggestions found. Press Enter to use "{inputValue}"
          </p>
        </div>
      )}
    </div>
  );
}
