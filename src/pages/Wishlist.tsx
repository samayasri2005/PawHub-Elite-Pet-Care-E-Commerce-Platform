import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Wishlist() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="max-w-2xl text-center">
        <Heart className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-bold text-foreground mb-2">Your Wishlist</h1>
        <p className="text-muted-foreground mb-6">Save products you love. Sign in to sync your wishlist across devices.</p>
        <div className="flex gap-3 justify-center">
          <Link to="/products"><Button className="bg-primary text-primary-foreground rounded-xl">Browse Products</Button></Link>
          <Link to="/login"><Button variant="outline" className="rounded-xl">Sign In</Button></Link>
        </div>
      </div>
    </div>
  );
}
