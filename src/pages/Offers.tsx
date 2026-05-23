import { Link } from "react-router-dom";
import { ArrowRight, Clock, Flame, Percent, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import ProductCard from "@/components/shared/ProductCard";
import { type Product } from "@/data/mockData";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where, limit } from "firebase/firestore";
import { useState, useEffect } from "react";
import { type Offer } from "@/data/adminData";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.45 } }),
};

export default function Offers() {
  const [discountProducts, setDiscountProducts] = useState<Product[]>([]);
  const [urgencyProducts, setUrgencyProducts] = useState<Product[]>([]);
  const [flashDealsList, setFlashDealsList] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    // Discounted products
    const qDiscount = query(collection(db, "products"), where("originalPrice", ">", 0));
    const unsubDiscount = onSnapshot(qDiscount, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
      // Client-side filter because Firestore doesn't support complex price comparisons easily without composite indexes
      setDiscountProducts(items.filter(p => p.originalPrice && p.originalPrice > p.price));
    });

    // Low stock products
    const qStock = query(collection(db, "products"), where("stock", "<=", 10), where("stock", ">", 0));
    const unsubStock = onSnapshot(qStock, (snapshot) => {
      setUrgencyProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    });

    // Flash Deals (from offers collection)
    const qOffers = query(collection(db, "offers"), where("enabled", "==", true), limit(3));
    const unsubOffers = onSnapshot(qOffers, (snapshot) => {
      setFlashDealsList(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Offer[]);
    });

    setLoading(false);
    return () => {
      unsubDiscount();
      unsubStock();
      unsubOffers();
    };
  }, []);

  const displayFlashDeals = flashDealsList.length > 0
    ? flashDealsList.map((d, i) => ({
      title: d.title,
      subtitle: d.description,
      badge: d.type.toUpperCase(),
      gradient: i === 0 ? "from-secondary to-secondary/80" : i === 1 ? "from-accent to-accent/80" : "from-primary to-primary/80",
      endsIn: d.expiryDate ? new Date(d.expiryDate).toLocaleDateString() : "Limited Time"
    }))
    : [];

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      {/* Flash Deal Banners */}
      <section className="bg-gradient-to-b from-accent/5 to-background pt-8 pb-14">
        <div className="container-custom">
          <div className="flex items-center gap-3 mb-8">
            <div className="flex items-center gap-2 bg-accent/10 border border-accent/20 rounded-full px-4 py-1.5">
              <Zap className="h-4 w-4 text-accent" />
              <span className="text-sm font-bold text-accent">Flash Deals</span>
            </div>
            <span className="text-xs text-muted-foreground">Limited time offers — grab them before they're gone!</span>
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-12">
            {displayFlashDeals.map((deal, i) => (
              <motion.div key={deal.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
                <div className={`relative p-6 md:p-8 rounded-2xl bg-gradient-to-br ${deal.gradient} text-white overflow-hidden group hover-lift cursor-pointer`}>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full inline-block mb-3">
                    {deal.badge}
                  </span>
                  <h3 className="font-display text-xl md:text-2xl font-bold mb-1">{deal.title}</h3>
                  <p className="text-white/80 text-sm mb-4">{deal.subtitle}</p>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Ends in {deal.endsIn}</span>
                  </div>
                  <div className="absolute -bottom-4 -right-4 w-28 h-28 bg-white/10 rounded-full blur-xl" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Discount Products */}
          <div className="mb-14">
            <div className="flex items-center gap-2 mb-6">
              <Percent className="h-5 w-5 text-accent" />
              <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">Discounted Products</h2>
              <span className="text-xs text-muted-foreground ml-2">Save big on these items</span>
            </div>
            {discountProducts.length > 0 ? (
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {discountProducts.map((p, i) => (
                  <motion.div key={p.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">No discounted products right now. Check back soon!</p>
            )}
          </div>

          {/* Urgency / Low Stock */}
          {urgencyProducts.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-6">
                <Flame className="h-5 w-5 text-destructive" />
                <h2 className="font-display text-xl md:text-2xl font-bold text-foreground">Selling Fast — Limited Stock</h2>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                {urgencyProducts.map((p, i) => (
                  <motion.div key={p.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
                    <ProductCard product={p} />
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12">
        <div className="container-custom text-center">
          <h3 className="font-display text-lg font-semibold text-foreground mb-2">Don't see what you need?</h3>
          <p className="text-sm text-muted-foreground mb-5">Browse our full catalog for 500+ products across all categories.</p>
          <Link to="/products">
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 h-11 font-semibold text-sm">
              Browse All Products <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
