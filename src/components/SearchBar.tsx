import { Search } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Slider } from "./ui/slider";

interface SearchBarProps {
  query: string;
  onQueryChange: (query: string) => void;
  distance: number[];
  onDistanceChange: (value: number[]) => void;
  onSearch: () => void;
  loading: boolean;
}

export default function SearchBar({ query, onQueryChange, distance, onDistanceChange, onSearch, loading }: SearchBarProps) {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && query && !loading) {
      onSearch();
    }
  };

  return (
    <div className="max-w-2xl mx-auto mb-12 space-y-6">
      <div className="flex gap-3">
        <Input
          type="text"
          placeholder="What are you craving? (e.g., pizza, sushi, tacos)"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyPress}
          className="flex-1 h-12 text-base"
          disabled={loading}
        />
        <Button
          onClick={onSearch}
          disabled={loading || !query.trim()}
          size="lg"
          className="h-12 px-8"
        >
          <Search className="h-5 w-5 mr-2" />
          Find Food
        </Button>
      </div>
      
      <div className="bg-card rounded-lg p-4 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-foreground">
            Search Radius
          </label>
          <span className="text-sm text-muted-foreground">
            {distance[0] >= 1000 ? `${(distance[0] / 1000).toFixed(1)} km` : `${distance[0]} m`}
          </span>
        </div>
        <Slider
          value={distance}
          onValueChange={onDistanceChange}
          min={500}
          max={25000}
          step={500}
          className="w-full"
          disabled={loading}
        />
        <div className="flex justify-between text-xs text-muted-foreground mt-2">
          <span>0.5 km</span>
          <span>25 km</span>
        </div>
      </div>
    </div>
  );
}
