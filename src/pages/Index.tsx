import { useState } from "react";
import { Utensils } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import SearchBar from "@/components/SearchBar";
import RestaurantCard from "@/components/RestaurantCard";

interface Restaurant {
  name: string;
  reason: string;
  rating: number;
  distance: number;
  confidence: string;
}

export default function Index() {
  const [query, setQuery] = useState("");
  const [distance, setDistance] = useState([5000]); // Default 5km in meters
  const [results, setResults] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const getLocation = (): Promise<GeolocationPosition> =>
    new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by your browser"));
        return;
      }
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });

  const handleSearch = async () => {
    setLoading(true);
    setResults([]);

    try {
      const position = await getLocation();

      const { data, error } = await supabase.functions.invoke('find-food', {
        body: {
          query,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          radius: distance[0],
        },
      });

      if (error) {
        // Handle "no restaurants found" gracefully
        if (error.message?.includes("No restaurants found nearby")) {
          toast({
            title: "No results found",
            description: `Couldn't find restaurants serving ${query} nearby. Try a different search or broader term.`,
          });
          return;
        }
        throw error;
      }

      if (data && Array.isArray(data)) {
        setResults(data);
        toast({
          title: "Found delicious options!",
          description: `Discovered ${data.length} great places for ${query}`,
        });
      } else {
        throw new Error("Invalid response format");
      }
    } catch (error) {
      console.error("Search error:", error);
      toast({
        title: "Search failed",
        description: error instanceof Error ? error.message : "Unable to complete search",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-6xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-2xl bg-gradient-hero shadow-soft">
              <Utensils className="h-8 w-8 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-4 bg-gradient-hero bg-clip-text text-transparent">
            AI Food Finder
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powered by AI to find the perfect restaurant for your cravings. Search, discover, and enjoy!
          </p>
        </div>

        {/* Search Bar */}
        <SearchBar
          query={query}
          onQueryChange={setQuery}
          distance={distance}
          onDistanceChange={setDistance}
          onSearch={handleSearch}
          loading={loading}
        />

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-primary border-t-transparent"></div>
            <p className="mt-4 text-muted-foreground">Finding the best options for you...</p>
          </div>
        )}

        {/* Results */}
        {!loading && results.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-2xl font-bold mb-6">Top Recommendations</h2>
            {results.map((restaurant, index) => (
              <RestaurantCard
                key={index}
                index={index}
                name={restaurant.name}
                reason={restaurant.reason}
                rating={restaurant.rating}
                distance={restaurant.distance}
                confidence={restaurant.confidence}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && results.length === 0 && query === "" && (
          <div className="text-center py-16">
            <div className="inline-block p-6 rounded-full bg-muted mb-4">
              <Utensils className="h-12 w-12 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground text-lg">
              Start by searching for your favorite food
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
