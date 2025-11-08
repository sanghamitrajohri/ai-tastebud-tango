import { MapPin, Star } from "lucide-react";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";

interface RestaurantCardProps {
  name: string;
  reason: string;
  rating: number;
  distance: number;
  confidence: string;
  index: number;
}

const confidenceColors = {
  high: "bg-secondary text-secondary-foreground",
  medium: "bg-accent text-accent-foreground",
  low: "bg-muted text-muted-foreground",
};

export default function RestaurantCard({
  name,
  reason,
  rating,
  distance,
  confidence,
  index,
}: RestaurantCardProps) {
  return (
    <Card className="p-6 bg-gradient-card shadow-card hover:shadow-soft transition-all duration-300 border-2 hover:border-primary/20 animate-in fade-in-50 slide-in-from-bottom-5" style={{ animationDelay: `${index * 100}ms` }}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-hero text-primary-foreground font-bold">
            {index + 1}
          </div>
          <h2 className="text-xl font-bold text-foreground">{name}</h2>
        </div>
        <Badge className={confidenceColors[confidence as keyof typeof confidenceColors]}>
          {confidence} confidence
        </Badge>
      </div>
      
      <p className="text-muted-foreground mb-4 leading-relaxed">{reason}</p>
      
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Star className="h-4 w-4 fill-accent text-accent" />
          <span className="font-medium text-foreground">{rating.toFixed(1)}</span>
        </div>
        <div className="flex items-center gap-1">
          <MapPin className="h-4 w-4 text-primary" />
          <span>{distance.toFixed(1)} km away</span>
        </div>
      </div>
    </Card>
  );
}
