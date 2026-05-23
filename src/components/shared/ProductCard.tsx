import { useState } from "react";
import { ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import StockBadge from "./StockBadge";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@/data/mockData";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

const typeAccentMap: Record<string, string> = {
  food: "border-t-secondary",
  medicines: "border-t-primary",
  wellness: "border-t-primary",
  toys: "border-t-accent",
  accessories: "border-t-accent",
};

export default function ProductCard({ product }: { product: Product }) {
  const [selectedVariant, setSelectedVariant] = useState(0);
  const { addItem } = useCart();
  const { toast } = useToast();
  const variant = product.variants[selectedVariant];
  const currentPrice = variant?.price ?? product.price;
  const variantStock = variant?.stock ?? product.stock;
  const isOutOfStock = variantStock === 0;
  const accentBorder = typeAccentMap[product.type] || "border-t-primary";

  const handleAddToCart = () => {
    addItem(product, variant.label);
    toast({
      title: "Added to cart 🛒",
      description: `${product.name} (${variant.label}) added successfully`,
    });
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      transition={{ duration: 0.25 }}
      className={`card-premium overflow-hidden group border-t-[3px] ${accentBorder}`}
    >
      <Link to={`/products/${product.id}`} className="block relative aspect-square bg-muted/30 overflow-hidden">
        <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <StockBadge stock={variantStock} />
          {product.originalPrice && (
            <span className="inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-[10px] font-bold text-accent-foreground">
              {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
            </span>
          )}
        </div>
      </Link>

      <div className="p-4 space-y-3">
        <div>
          <p className="text-[10px] font-medium text-muted-foreground tracking-wider uppercase">{product.brand} · {product.sku}</p>
          <Link to={`/products/${product.id}`}>
            <h3 className="font-display font-semibold text-sm mt-1 text-foreground leading-tight hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            <Star className="h-3.5 w-3.5 fill-secondary text-secondary" />
            <span className="text-xs font-semibold text-foreground">{product.rating}</span>
          </div>
          <span className="text-[10px] text-muted-foreground">({product.reviews})</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {product.variants.map((v, i) => {
            const unavailable = v.stock === 0;
            return (
              <button
                key={v.label}
                onClick={() => !unavailable && setSelectedVariant(i)}
                disabled={unavailable}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border transition-all ${
                  unavailable
                    ? "border-border/40 text-muted-foreground/40 line-through cursor-not-allowed bg-muted/20"
                    : i === selectedVariant
                    ? "border-primary bg-primary/8 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/30"
                }`}
              >
                {v.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-bold text-lg text-foreground">₹{currentPrice.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-xs text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <Button
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg h-8 px-3 text-xs hover-glow-primary transition-all"
          >
            <ShoppingCart className="h-3.5 w-3.5 mr-1" />
            {isOutOfStock ? "Sold Out" : "Add"}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
