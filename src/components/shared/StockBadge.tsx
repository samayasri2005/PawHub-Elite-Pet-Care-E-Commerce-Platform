import { Badge } from "@/components/ui/badge";

interface StockBadgeProps {
  stock: number;
  className?: string;
}

export default function StockBadge({ stock, className }: StockBadgeProps) {
  if (stock === 0) {
    return <Badge className={`bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/10 ${className}`}>Out of Stock</Badge>;
  }
  if (stock <= 5) {
    return <Badge className={`bg-accent/10 text-accent border-accent/20 hover:bg-accent/10 ${className}`}>Only {stock} left</Badge>;
  }
  if (stock <= 15) {
    return <Badge className={`bg-secondary/10 text-secondary border-secondary/20 hover:bg-secondary/10 ${className}`}>Low Stock</Badge>;
  }
  return <Badge className={`bg-primary/10 text-primary border-primary/20 hover:bg-primary/10 ${className}`}>In Stock</Badge>;
}
