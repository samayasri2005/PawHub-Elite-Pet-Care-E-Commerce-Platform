import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ShoppingCart, Star, Minus, Plus, Heart, Truck, ShieldCheck, RotateCcw, CheckCircle2, MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import StockBadge from "@/components/shared/StockBadge";
import ProductCard from "@/components/shared/ProductCard";
import type { Product } from "@/data/mockData";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import {
  doc, getDoc, collection, query, where, getDocs, limit,
  onSnapshot, orderBy, addDoc, serverTimestamp
} from "firebase/firestore";

const productExtras: Record<string, { ingredients: string; usage: string }> = {
  food: { ingredients: "Real chicken/salmon, brown rice, sweet potatoes, peas, flaxseed, fish oil (Omega-3 & 6), vitamins A/D/E, zinc, iron, probiotics. No artificial colors, flavors, or preservatives.", usage: "Feed 1-2 cups daily based on pet weight. Always keep fresh water available. Transition gradually over 7 days when switching foods." },
  toys: { ingredients: "BPA-free non-toxic rubber, food-grade silicone, natural cotton rope, recycled polyester fiber. All materials pass ASTM F963 safety standards.", usage: "Supervise initial play sessions. Inspect regularly for wear. Hand wash with mild soap. Replace when showing significant wear." },
  accessories: { ingredients: "Premium memory foam, 600D Oxford fabric, medical-grade LED bulbs, stainless steel hardware, silicone non-slip base, hypoallergenic filling.", usage: "Machine washable covers (cold cycle). Recharge LED accessories via USB-C. Adjust sizing per included measurement guide." },
  medicines: { ingredients: "Glucosamine HCl (500mg), Chondroitin Sulfate (400mg), MSM (300mg), Omega-3 Fish Oil, Vitamin E, Turmeric Extract. Vet-formulated.", usage: "Administer 1 tablet daily with food. Consult your veterinarian before use. For dogs/cats over 6 months. Store in cool, dry place." },
  wellness: { ingredients: "Probiotics (5 billion CFU), Prebiotics (FOS), Digestive Enzymes, Pumpkin Powder, Ginger Root Extract. Veterinary-grade formulation.", usage: "Mix 1 sachet with food daily. Suitable for cats and small dogs. Consult vet for dosage adjustments." },
};

export default function ProductDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVariant, setSelectedVariant] = useState(0);
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  // Review form state
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const { addItem } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      setLoading(true);
      const docRef = doc(db, "products", id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = { id: docSnap.id, ...docSnap.data() } as Product;
        setProduct(data);

        // Related products
        const q = query(collection(db, "products"), where("category", "==", data.category), limit(5));
        const relatedSnap = await getDocs(q);
        setRelated(relatedSnap.docs.map(d => ({ id: d.id, ...d.data() }) as Product).filter(p => p.id !== id).slice(0, 4));
      }
      setLoading(false);
    };
    fetchData();

    // Subscribe to reviews
    const qR = query(collection(db, "reviews"), where("productId", "==", id), where("status", "==", "approved"), orderBy("createdAt", "desc"));
    const unsubR = onSnapshot(qR, (s) => setReviews(s.docs.map(d => ({ id: d.id, ...d.data() }))));

    return () => unsubR();
  }, [id]);

  const handleReviewSubmit = async () => {
    if (!user) {
      toast({ title: "Please login", description: "You need an account to write reviews.", variant: "destructive" });
      return;
    }
    if (!reviewComment.trim()) return;

    setSubmittingReview(true);
    try {
      await addDoc(collection(db, "reviews"), {
        productId: id,
        productName: product?.name,
        userId: user.uid,
        userName: user.displayName || "Customer",
        userEmail: user.email,
        rating: reviewRating,
        comment: reviewComment,
        status: "pending",
        createdAt: serverTimestamp()
      });
      toast({ title: "Review submitted! ✨", description: "Pending admin moderation." });
      setIsReviewOpen(false);
      setReviewComment("");
    } catch (e) {
      toast({ title: "Error", description: "Could not submit review", variant: "destructive" });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <div className="min-h-screen pt-36 flex items-center justify-center font-display text-xl animate-pulse">Loading Premium Content...</div>;
  if (!product) return <div className="min-h-screen pt-36 text-center"><p>Product not found.</p><Link to="/products" className="text-primary hover:underline">Back to products</Link></div>;

  const variant = product.variants[selectedVariant];
  const currentPrice = variant?.price ?? product.price;
  const variantStock = variant?.stock ?? product.stock;
  const extras = productExtras[product.type] || productExtras.food;
  const discountPercent = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom">
        <Link to="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to products
        </Link>

        {/* Product Visuals & Primary Info */}
        <div className="grid lg:grid-cols-2 gap-10 mb-16">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
            <div className="aspect-square rounded-3xl bg-muted/30 overflow-hidden border border-border/40 relative group">
              <img src={product.image} alt={product.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
              {discountPercent > 0 && <span className="absolute top-6 left-6 bg-accent text-accent-foreground text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg antialiased">{discountPercent}% OFF</span>}
              <button
                onClick={() => { setWishlisted(!wishlisted); toast({ title: wishlisted ? "Removed" : "Wishlisted ❤️" }); }}
                className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/60 dark:bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center hover:scale-110 transition-all"
              >
                <Heart className={`h-5 w-5 ${wishlisted ? "fill-accent text-accent" : "text-foreground"}`} />
              </button>
            </div>
            <div className="flex gap-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className={`w-24 h-24 rounded-2xl overflow-hidden border-2 cursor-pointer transition-all ${i === 0 ? "border-primary" : "border-border/40 hover:border-primary/50"}`}>
                  <img src={product.image} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          </motion.div>

          <div className="space-y-6">
            <div>
              <p className="text-[10px] text-muted-foreground tracking-widest uppercase font-bold mb-2">{product.brand} · {product.sku}</p>
              <h1 className="font-display text-3xl md:text-4xl font-extrabold text-foreground mb-3">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="font-bold text-sm">{product.rating}</span>
                </div>
                <span className="text-sm text-muted-foreground font-medium underline decoration-primary/30 decoration-2 underline-offset-4">{reviews.length} Verified Reviews</span>
                <StockBadge stock={variantStock} />
              </div>
            </div>

            <p className="text-muted-foreground text-lg leading-relaxed">{product.description}</p>

            <div className="space-y-3">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Select Variant</Label>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v, i) => (
                  <button key={v.label} disabled={v.stock === 0} onClick={() => { setSelectedVariant(i); setQty(1); }}
                    className={`px-5 py-3 rounded-2xl text-sm font-bold border-2 transition-all ${v.stock === 0 ? "opacity-30 grayscale cursor-not-allowed" : i === selectedVariant ? "border-primary bg-primary/5 text-primary shadow-sm" : "border-border text-muted-foreground hover:border-primary/30"}`}
                  >
                    {v.label} — ₹{v.price.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="font-display text-4xl font-black text-foreground">₹{currentPrice.toLocaleString()}</span>
              {product.originalPrice && (
                <span className="text-xl text-muted-foreground/60 line-through font-medium">₹{product.originalPrice.toLocaleString()}</span>
              )}
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center bg-muted/30 rounded-2xl p-1 border border-border/40">
                <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-white/50 rounded-xl transition-colors"><Minus className="h-4 w-4" /></button>
                <span className="w-12 text-center font-bold text-sm">{qty}</span>
                <button onClick={() => setQty(Math.min(variantStock, qty + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-white/50 rounded-xl transition-colors"><Plus className="h-4 w-4" /></button>
              </div>
              <Button size="lg" disabled={variantStock === 0} onClick={() => { addItem(product, variant.label, qty); toast({ title: "Cart Updated 🛍️" }); }} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-2xl flex-1 h-12 text-base font-black shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]">
                <ShoppingCart className="h-5 w-5 mr-2" /> {variantStock === 0 ? "Out of Stock" : "Add to Cart"}
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[{ icon: Truck, l: "Free Shipping" }, { icon: ShieldCheck, l: "Authentic" }, { icon: RotateCcw, l: "7-Day Return" }].map(({ icon: I, l }) => (
                <div key={l} className="flex flex-col items-center justify-center p-4 rounded-2xl bg-card border border-border/40 hover:border-primary/20 transition-colors">
                  <I className="h-5 w-5 text-primary mb-1.5" />
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">{l}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detailed Info Tabs */}
        <div className="mb-20">
          <Tabs defaultValue="desc" className="w-full">
            <TabsList className="bg-muted/20 border-b border-border w-full justify-start rounded-none h-auto p-0 flex-wrap">
              {["Description", "Ingredients", "Usage"].map(t => (
                <TabsTrigger key={t} value={t.toLowerCase().slice(0, 4)} className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-8 py-4 font-bold text-sm">{t}</TabsTrigger>
              ))}
            </TabsList>
            <div className="pt-8 px-2 max-w-4xl">
              <TabsContent value="desc" className="space-y-4">
                <h3 className="font-display text-xl font-bold">About this product</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">{product.description}</p>
                <div className="flex flex-wrap gap-2 mt-6">
                  <Badge variant="outline" className="px-4 py-1.5 rounded-full border-primary/20 text-primary bg-primary/5">{product.brand}</Badge>
                  <Badge variant="outline" className="px-4 py-1.5 rounded-full border-accent/20 text-accent bg-accent/5">{product.category}</Badge>
                </div>
              </TabsContent>
              <TabsContent value="ingr">
                <p className="text-muted-foreground leading-relaxed text-lg italic">"{extras.ingredients}"</p>
              </TabsContent>
              <TabsContent value="usag">
                <p className="text-muted-foreground leading-relaxed text-lg">{extras.usage}</p>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Dynamic Reviews Section */}
        <div className="pt-20 border-t border-border/50 overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="inline-block text-[10px] font-black uppercase tracking-[0.3em] text-secondary mb-3">Customer Voice</span>
              <h2 className="font-display text-3xl font-black text-foreground">Verified Reviews</h2>
              <p className="text-muted-foreground mt-2">Hear what fellow pet parents have to say.</p>
            </div>
            <Button onClick={() => setIsReviewOpen(true)} className="rounded-2xl bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold px-8 h-12">
              <MessageSquare className="h-4 w-4 mr-2" /> Write Your Review
            </Button>
          </div>

          <div className="grid lg:grid-cols-4 gap-12">
            {/* Rating Summary */}
            <div className="space-y-6">
              <div className="p-8 rounded-3xl bg-gradient-to-br from-secondary/10 to-accent/5 border border-secondary/20 text-center">
                <p className="font-display text-6xl font-black text-foreground mb-1">{product.rating}</p>
                <div className="flex justify-center gap-1 mb-3">
                  {[1, 2, 3, 4, 5].map(i => <Star key={i} className={`h-5 w-5 ${i <= Math.round(product.rating) ? "fill-secondary text-secondary" : "text-muted"}`} />)}
                </div>
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">{reviews.length} TOTAL REVIEWS</p>
              </div>
            </div>

            {/* Reviews Container */}
            <div className="lg:col-span-3 space-y-6">
              {reviews.length === 0 ? (
                <div className="p-12 text-center rounded-3xl border-2 border-dashed border-border flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center mb-4"><Star className="h-8 w-8 text-muted-foreground/30" /></div>
                  <p className="text-muted-foreground italic text-lg">No verified reviews yet. Be the first to share your experience!</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  {reviews.map((r, i) => (
                    <motion.div key={r.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                      className="p-6 rounded-3xl bg-card border border-border/40 hover:shadow-xl transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-black text-primary text-xs uppercase">{r.userName[0]}</div>
                          <div>
                            <p className="text-sm font-bold flex items-center gap-1.5">{r.userName} <CheckCircle2 className="h-3.5 w-3.5 text-primary" /></p>
                            <p className="text-[10px] font-medium text-muted-foreground">{r.createdAt?.toDate ? r.createdAt.toDate().toLocaleDateString() : "Recently"}</p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(j => <Star key={j} className={`h-3 w-3 ${j <= r.rating ? "fill-secondary text-secondary" : "text-muted"}`} />)}
                        </div>
                      </div>
                      <p className="text-sm text-foreground/80 leading-relaxed italic">"{r.comment}"</p>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div className="mt-32">
            <h2 className="font-display text-2xl font-black text-foreground mb-8">You Might Also Like</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </div>

      {/* Review Modal */}
      <Dialog open={isReviewOpen} onOpenChange={setIsReviewOpen}>
        <DialogContent className="sm:max-w-lg rounded-3xl border-none shadow-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-black italic text-premium-sparkle">Share Your Experience</DialogTitle>
            <DialogDescription className="text-base">Your feedback helps fellow pet parents make informed choices.</DialogDescription>
          </DialogHeader>
          <div className="space-y-6 py-6">
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest">Rate the product</Label>
              <div className="flex gap-3">
                {[1, 2, 3, 4, 5].map(r => (
                  <button key={r} onClick={() => setReviewRating(r)} className={`p-4 rounded-2xl border-2 transition-all ${reviewRating >= r ? "bg-secondary/10 border-secondary text-secondary scale-105" : "bg-muted border-transparent opacity-60"}`}>
                    <Star className={`h-6 w-6 ${reviewRating >= r ? "fill-current" : ""}`} />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Your Thoughts</Label>
              <Textarea value={reviewComment} onChange={e => setReviewComment(e.target.value)} placeholder="What did your pet love about it?" className="min-h-[150px] rounded-2xl bg-muted/20 border-border/50 focus:border-primary/50 text-base" />
            </div>
          </div>
          <DialogFooter className="sm:justify-start gap-3">
            <Button onClick={handleReviewSubmit} disabled={submittingReview} className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-black h-14 rounded-2xl shadow-xl shadow-secondary/20">
              {submittingReview ? "Submitting..." : <><Send className="h-5 w-5 mr-2" /> Post Review</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
