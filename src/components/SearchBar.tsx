import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBar({ query, onQueryChange, onSearch, loading }: SearchBarProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query && !loading) {
      onSearch();
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            className="pl-10 h-12 text-base border-2 focus-visible:ring-primary"
            placeholder="What are you craving? (e.g., Idly, Pizza, Sushi...)"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
        </div>
        <Button
          onClick={onSearch}
          disabled={!query || loading}
          className="h-12 px-6 bg-gradient-hero hover:opacity-90 transition-opacity"
          size="lg"
        >
          {loading ? "Searching..." : "Find Food"}
        </Button>
      </div>
    </div>
  );
}
