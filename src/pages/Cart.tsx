import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import StockBadge from "@/components/shared/StockBadge";
import { useCart } from "@/context/CartContext";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import { toast } from "sonner";

export default function Cart() {
  const { items, removeItem, updateQty, subtotal, total, discount, appliedCoupon, setAppliedCoupon } = useCart();
  const [couponInput, setCouponInput] = useState("");
  const [validating, setValidating] = useState(false);

  const isEmpty = items.length === 0;
  const freeShipping = subtotal >= 999;
  const shippingCharge = freeShipping ? 0 : 49;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;

    try {
      setValidating(true);
      const q = query(collection(db, "offers"), where("code", "==", code), where("enabled", "==", true));
      const snap = await getDocs(q);

      if (snap.empty) {
        toast.error("Invalid or expired coupon code");
        return;
      }

      const offerData = snap.docs[0].data();
      const now = new Date();
      if (offerData.endDate && new Date(offerData.endDate) < now) {
        toast.error("This coupon has expired");
        return;
      }

      if (subtotal < offerData.minOrderAmount) {
        toast.error(`Minimum order amount for this coupon is ₹${offerData.minOrderAmount}`);
        return;
      }

      setAppliedCoupon({ id: snap.docs[0].id, ...offerData });
      toast.success(`Coupon ${code} applied!`);
      setCouponInput("");
    } catch (error) {
      console.error("Error applying coupon:", error);
      toast.error("Failed to apply coupon");
    } finally {
      setValidating(false);
    }
  };

  if (isEmpty) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center text-center px-4">
        <div className="max-w-md">
          <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-foreground mb-2">Your cart is empty</h1>
          <p className="text-muted-foreground mb-6">Add some products to get started.</p>
          <Link to="/products"><Button className="bg-primary text-primary-foreground rounded-xl">Shop Products</Button></Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-36 md:pt-40 pb-20">
      <div className="container-custom">
        <h1 className="font-display text-3xl font-bold text-foreground mb-8">Your Cart</h1>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <ShoppingBag className="h-5 w-5 text-primary" />
                <h2 className="font-display font-semibold text-lg">Products ({items.length})</h2>
              </div>
              <div className="space-y-3">
                {items.map((item) => {
                  const v = item.product.variants.find((v) => v.label === item.variant);
                  const price = v?.price ?? item.product.price;
                  const variantStock = v?.stock ?? item.product.stock;
                  const isLow = variantStock > 0 && variantStock <= 5;
                  return (
                    <div key={`${item.product.id}-${item.variant}`} className="card-premium p-4 flex gap-4">
                      <div className="w-20 h-20 rounded-xl bg-muted/50 overflow-hidden flex-shrink-0">
                        <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs text-muted-foreground">{item.product.sku}</p>
                            <h3 className="font-semibold text-sm text-foreground">{item.product.name}</h3>
                            <p className="text-xs text-muted-foreground">Variant: {item.variant}</p>
                          </div>
                          <StockBadge stock={variantStock} />
                        </div>
                        {isLow && (
                          <p className="text-[11px] text-accent font-medium mt-1">⚠ Only {variantStock} left — order soon!</p>
                        )}
                        {item.quantity > variantStock && variantStock > 0 && (
                          <p className="text-[11px] text-destructive font-medium mt-1">⚠ Reduce quantity — only {variantStock} available</p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center border border-border rounded-lg overflow-hidden">
                            <button onClick={() => updateQty(item.product.id, item.variant, item.quantity - 1)} className="px-2 py-1 hover:bg-muted">
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="px-3 py-1 text-sm font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQty(item.product.id, item.variant, item.quantity + 1)}
                              disabled={item.quantity >= variantStock}
                              className="px-2 py-1 hover:bg-muted disabled:opacity-30"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-display font-bold text-foreground">₹{(price * item.quantity).toLocaleString()}</span>
                            <button onClick={() => removeItem(item.product.id, item.variant)} className="text-muted-foreground hover:text-destructive transition-colors">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 p-4 rounded-xl bg-primary/5 border border-primary/15 flex items-center gap-3">
                <Truck className="h-5 w-5 text-primary flex-shrink-0" />
                <div className="text-sm">
                  <p className="font-medium text-foreground">
                    {freeShipping ? "🎉 Free Shipping!" : `Add ₹${(999 - subtotal).toLocaleString()} more for free shipping`}
                  </p>
                  <p className="text-muted-foreground text-xs">Estimated delivery: 2–4 business days</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="card-premium p-6 sticky top-24 space-y-5">
              <h3 className="font-display font-semibold text-lg">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Shipping</span>
                  <span className="font-medium text-secondary">{freeShipping ? "FREE" : `₹${shippingCharge}`}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-secondary">
                    <span>Total Discount</span>
                    <span className="font-medium">-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t pt-3 flex justify-between">
                  <span className="font-semibold">Total</span>
                  <span className="font-display font-bold text-xl">₹{(total + shippingCharge).toLocaleString()}</span>
                </div>
              </div>

              {!appliedCoupon ? (
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code"
                      className="pl-9 rounded-lg h-9 text-sm"
                    />
                  </div>
                  <Button size="sm" variant="outline" onClick={handleApplyCoupon} disabled={validating} className="rounded-lg h-9 text-xs">
                    {validating ? "..." : "Apply"}
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between bg-secondary/10 text-secondary text-sm px-3 py-2 rounded-lg">
                  <span className="font-medium">✅ {appliedCoupon.code} applied</span>
                  <button onClick={() => setAppliedCoupon(null)} className="text-xs underline">Remove</button>
                </div>
              )}

              <Link to="/checkout">
                <Button className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-11 font-semibold">
                  Proceed to Checkout <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
