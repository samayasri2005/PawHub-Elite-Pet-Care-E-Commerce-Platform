import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  PawPrint,
  ChevronRight,
  ShieldCheck,
  Truck,
  Star,
  Clock,
  Percent
} from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/shared/ProductCard";
import { testimonials, blogPosts, products as mockProducts, livePets as mockPets, type Product, type LivePet } from "@/data/mockData";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where, limit, orderBy } from "firebase/firestore";
import { type Category, type Offer, type Testimonial, type BlogPost } from "@/data/adminData";
import { toast } from "sonner";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const petCategories = [
  { label: "Dogs", emoji: "🐕", color: "from-primary/15 to-primary/5 border-primary/20", path: "/products?category=dog", count: "45+ Products" },
  { label: "Cats", emoji: "🐱", color: "from-accent/15 to-accent/5 border-accent/20", path: "/products?category=cat", count: "38+ Products" },
  { label: "Fish", emoji: "🐟", color: "from-primary/12 to-primary/4 border-primary/15", path: "/products?category=fish", count: "20+ Products" },
  { label: "Birds", emoji: "🐦", color: "from-secondary/15 to-secondary/5 border-secondary/20", path: "/products?category=bird", count: "15+ Products" },
  { label: "Small Pets", emoji: "🐹", color: "from-accent/12 to-accent/4 border-accent/15", path: "/products?category=small-pets", count: "12+ Products" },
];

const offers = [
  { title: "Flat 20% Off", subtitle: "On all dog food this week", badge: "DOG FOOD", color: "from-secondary to-secondary/80", link: "/offers" },
  { title: "Buy 2 Get 1 Free", subtitle: "Cat toys collection", badge: "CAT TOYS", color: "from-accent to-accent/80", link: "/offers" },
  { title: "Up to 30% Off", subtitle: "Premium pet beds & accessories", badge: "ACCESSORIES", color: "from-primary to-primary/80", link: "/offers" },
];

const trustBadges = [
  { icon: ShieldCheck, label: "Vet Approved", sub: "All products verified", color: "text-primary" },
  { icon: Truck, label: "Fast Delivery", sub: "Same day dispatch", color: "text-secondary" },
  { icon: Star, label: "Premium Quality", sub: "Top-rated brands only", color: "text-accent" },
  { icon: Clock, label: "24/7 Support", sub: "We're always here", color: "text-primary" },
];

const blogCategoryColors: Record<string, string> = {
  Healthcare: "bg-primary/10 text-primary",
  Food: "bg-secondary/10 text-secondary",
  Lifestyle: "bg-accent/10 text-accent",
  Nutrition: "bg-secondary/10 text-secondary",
  Behavior: "bg-accent/10 text-accent",
};

export default function Index() {
  const [bestSellers, setBestSellers] = useState<Product[]>([]);
  const [livePetsList, setLivePetsList] = useState<LivePet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [dbOffers, setDbOffers] = useState<Offer[]>([]);
  const [dbTestimonials, setDbTestimonials] = useState<Testimonial[]>([]);
  const [dbBlogPosts, setDbBlogPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let loadedCount = 0;
    const totalToLoad = 6;

    const checkLoading = () => {
      loadedCount++;
      if (loadedCount >= totalToLoad) {
        setLoading(false);
      }
    };

    // Best sellers
    const qProducts = query(
      collection(db, "products"),
      where("visibility.featuredOnHomepage", "==", true),
      limit(6)
    );
    const unsubProducts = onSnapshot(qProducts, (snapshot) => {
      const pData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[];
      setBestSellers(pData);
      checkLoading();
    }, (error) => {
      console.error("Error fetching products:", error);
      checkLoading();
    });

    // Live Pets
    const qPets = query(collection(db, "livePets"), limit(3));
    const unsubPets = onSnapshot(qPets, (snapshot) => {
      const pData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LivePet[];
      setLivePetsList(pData);
      checkLoading();
    }, (error) => {
      console.error("Error fetching pets:", error);
      checkLoading();
    });

    // Categories
    const unsubCats = onSnapshot(query(collection(db, "categories"), where("enabled", "==", true), orderBy("displayOrder", "asc")), (snapshot) => {
      setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Category[]);
      checkLoading();
    }, (error) => {
      console.error("Error fetching categories:", error);
      checkLoading();
    });

    // Offers
    const unsubOffers = onSnapshot(query(collection(db, "offers"), where("enabled", "==", true), limit(3)), (snapshot) => {
      setDbOffers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Offer[]);
      checkLoading();
    }, (error) => {
      console.error("Error fetching offers:", error);
      checkLoading();
    });

    // Testimonials
    const unsubTestimonials = onSnapshot(query(collection(db, "testimonials"), where("status", "==", "approved"), limit(4)), (snapshot) => {
      setDbTestimonials(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Testimonial[]);
      checkLoading();
    }, (error) => {
      checkLoading();
    });

    // Blog Posts
    const unsubBlog = onSnapshot(query(collection(db, "blogPosts"), limit(3)), (snapshot) => {
      setDbBlogPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[]);
      checkLoading();
    }, (error) => {
      checkLoading();
    });

    return () => {
      unsubProducts();
      unsubPets();
      unsubCats();
      unsubOffers();
      unsubTestimonials();
      unsubBlog();
    };
  }, []);

  const displayCategories = categories.length > 0
    ? categories.slice(0, 5).map(c => ({
      label: c.name,
      emoji: c.icon || "🐾",
      color: "from-primary/15 to-primary/5 border-primary/20",
      path: `/products?category=${c.slug}`,
      count: `${c.productCount || 0}+ Products`
    }))
    : petCategories;

  const displayBestSellers = bestSellers.length > 0 ? bestSellers : mockProducts.slice(0, 6);
  const displayLivePets = livePetsList.length > 0 ? livePetsList : mockPets.slice(0, 3);
  const featuredProduct = displayBestSellers[0];

  const displayOffers = dbOffers.length > 0
    ? dbOffers.map((o, i) => ({
      title: o.title,
      subtitle: o.description,
      badge: o.type?.toUpperCase() || "OFFER",
      color: i === 0 ? "from-secondary to-secondary/80" : i === 1 ? "from-accent to-accent/80" : "from-primary to-primary/80",
      link: "/offers"
    }))
    : offers;

  const displayTestimonials = dbTestimonials.length > 0 ? dbTestimonials : (testimonials as any[]);
  const displayBlogPosts = dbBlogPosts.length > 0 ? dbBlogPosts : (blogPosts as any[]);

  return (
    <div className="min-h-screen">
      {/* ===== 1. HERO BANNER ===== */}
      <section className="relative overflow-hidden pt-36 md:pt-44 pb-14 md:pb-20 bg-section-hero">
        <div className="container-custom relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0}>
                <span className="inline-flex items-center gap-2 rounded-full bg-accent/10 border border-accent/20 px-4 py-1.5 text-xs font-bold text-accent mb-5">
                  <Percent className="h-3.5 w-3.5" /> Up to 30% off on first order
                </span>
              </motion.div>
              <motion.h1 initial="hidden" animate="visible" variants={fadeUp} custom={1}
                className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-foreground leading-[1.1] mb-4"
              >
                Premium Pet Products{" "}
                <span className="gradient-text-accent">Delivered</span>{" "}
                to Your Door
              </motion.h1>
              <motion.p initial="hidden" animate="visible" variants={fadeUp} custom={2}
                className="text-base md:text-lg text-muted-foreground max-w-2xl leading-relaxed mb-8"
              >
                Shop from 500+ vet-approved products. Food, medicines, toys & accessories for dogs, cats, fish, birds and more.
              </motion.p>
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={3} className="flex flex-wrap gap-3">
                <Link to="/products">
                  <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-8 h-12 font-semibold text-sm shadow-lg hover-glow-primary">
                    Shop Now <ArrowRight className="h-4 w-4 ml-1.5" />
                  </Button>
                </Link>
                <a href="#available-pets">
                  <Button size="lg" variant="outline" className="rounded-xl px-8 h-12 font-semibold text-sm border-primary/30 text-primary hover:bg-primary/5">
                    <PawPrint className="h-4 w-4 mr-1.5" /> Enquire for Pets
                  </Button>
                </a>
              </motion.div>
              <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={4} className="flex flex-wrap items-center gap-5 mt-8 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-primary" /> Vet Approved</span>
                <span className="flex items-center gap-1.5"><Truck className="h-4 w-4 text-secondary" /> Free Delivery ₹999+</span>
                <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-accent" /> 4.8★ Rating</span>
              </motion.div>
            </div>
            <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.3 }}
              className="hidden lg:block"
            >
              <Link to={`/products/${featuredProduct.id}`} className="block">
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10 border border-border/40 p-8 aspect-[4/3] group transition-all duration-500">
                  <div className="absolute top-6 right-6 bg-accent text-accent-foreground text-[11px] font-bold px-3 py-1.5 rounded-full z-10 shadow-lg group-hover:scale-110 transition-transform">
                    {featuredProduct.isNewArrival ? "NEW ARRIVAL" : "BESTSELLER"}
                  </div>

                  {/* Decorative paw marks */}
                  <div className="absolute -top-10 -right-10 opacity-[0.03] rotate-12 group-hover:rotate-[20deg] transition-transform duration-1000">
                    <PawPrint className="w-64 h-64" />
                  </div>

                  <div className="relative h-full flex flex-col items-center justify-center p-4">
                    <img
                      src={featuredProduct.image}
                      alt={featuredProduct.name}
                      className="w-full max-w-[320px] h-auto object-contain drop-shadow-2xl group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  <div className="absolute bottom-0 inset-x-0 p-8 bg-gradient-to-t from-white/90 via-white/40 to-transparent dark:from-black/90 dark:via-black/40">
                    <p className="text-xs font-bold text-primary uppercase tracking-wider mb-1">{featuredProduct.brand}</p>
                    <h3 className="font-display text-2xl font-bold text-foreground mb-2 line-clamp-1">{featuredProduct.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-1">{featuredProduct.description}</p>
                    <div className="flex items-baseline gap-2">
                      <span className="font-display text-3xl font-bold text-foreground">₹{featuredProduct.price.toLocaleString()}</span>
                      {featuredProduct.originalPrice && (
                        <>
                          <span className="text-lg text-muted-foreground line-through">₹{featuredProduct.originalPrice.toLocaleString()}</span>
                          <span className="text-xs font-bold text-accent bg-accent/10 px-2 py-0.5 rounded-full">
                            {Math.round((1 - featuredProduct.price / featuredProduct.originalPrice) * 100)}% OFF
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </div>
        <div className="absolute top-16 right-0 w-[500px] h-[500px] bg-primary/[0.03] rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent/[0.02] rounded-full blur-3xl" />
      </section>

      {/* ===== 2. SHOP BY PET CATEGORY ===== */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-2">Browse</span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Shop by Pet</h2>
            </div>
            <Link to="/products" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              View All <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {displayCategories.map((cat, i) => (
              <motion.div key={cat.label} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i * 0.5}>
                <Link to={cat.path}
                  className={`block p-5 rounded-2xl bg-gradient-to-br ${cat.color} border text-center hover-lift transition-all group`}
                >
                  <span className="text-4xl block mb-3">{cat.emoji}</span>
                  <h3 className="font-display font-semibold text-sm text-foreground mb-0.5">{cat.label}</h3>
                  <p className="text-[10px] text-muted-foreground">{cat.count}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 3. BEST SELLING PRODUCTS ===== */}
      <section className="section-padding bg-section-warm">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-2">🔥 Trending</span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Best Sellers</h2>
              <p className="text-muted-foreground text-sm mt-1">Most loved by our pet parent community</p>
            </div>
            <Link to="/products">
              <Button variant="ghost" className="text-primary text-sm font-semibold hover:bg-primary/5">
                View All <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 3xl:grid-cols-6 4xl:grid-cols-7 5xl:grid-cols-8 gap-4 md:gap-6">
            {loading ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="aspect-[4/5] rounded-2xl bg-muted animate-pulse block lg:hidden xl:block 2xl:block" />
              ))
            ) : (
              displayBestSellers.map((p) => <ProductCard key={p.id} product={p} />)
            )}
          </div>
        </div>
      </section>

      {/* ===== AVAILABLE PETS (Enquiry Only) ===== */}
      <section id="available-pets" className="section-padding">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-2">🐾 Live Pets</span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Available for Enquiry</h2>
              <p className="text-muted-foreground text-sm mt-1">Premium pets from verified breeders — enquiry only, not available for online purchase</p>
            </div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 3xl:grid-cols-5 4xl:grid-cols-6 gap-4 md:gap-6">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="aspect-[4/3] rounded-2xl bg-muted animate-pulse" />
              ))
            ) : (
              displayLivePets.map((pet, i) => {
                const availBadge = pet.availability === "available"
                  ? "bg-primary/10 text-primary border-primary/20"
                  : pet.availability === "reserved"
                    ? "bg-secondary/10 text-secondary border-secondary/20"
                    : "bg-muted text-muted-foreground border-border";
                const availLabel = pet.availability?.charAt(0).toUpperCase() + pet.availability?.slice(1) || "Unknown";
                return (
                  <motion.div key={pet.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i * 0.5}>
                    <Link to={`/pets/${pet.id}`} className="card-premium overflow-hidden group hover-lift block">
                      <div className="aspect-[4/3] bg-muted/30 overflow-hidden relative">
                        <img src={pet.image} alt={pet.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                        <div className="absolute top-3 left-3">
                          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${availBadge}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            {availLabel}
                          </span>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/50 to-transparent p-4">
                          <h3 className="font-display font-bold text-white text-sm">{pet.name}</h3>
                          <p className="text-white/80 text-[11px]">{pet.breed}</p>
                        </div>
                      </div>
                      <div className="p-4 space-y-2">
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>{pet.age}</span>
                          <span>·</span>
                          <span>{pet.gender}</span>
                          <span>·</span>
                          <span className="capitalize">{pet.category?.replace("-", " ") || "Pet"}</span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{pet.description}</p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="font-display font-bold text-foreground text-sm">
                            {pet.price ? `₹${pet.price.toLocaleString()}` : "Contact for Price"}
                          </span>
                          <span className="text-xs font-semibold text-primary group-hover:gap-2 gap-1 inline-flex items-center transition-all">
                            Enquire Now <ArrowRight className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* ===== 4. OFFERS SECTION ===== */}
      <section className="py-14 md:py-20">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-2">💰 Deals</span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Special Offers</h2>
            </div>
            <Link to="/offers" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              All Offers <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {displayOffers.map((offer, i) => (
              <motion.div key={offer.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}>
                <Link to={offer.link}
                  className={`block p-6 md:p-8 rounded-2xl bg-gradient-to-br ${offer.color} text-white relative overflow-hidden group hover-lift`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full inline-block mb-3">
                    {offer.badge}
                  </span>
                  <h3 className="font-display text-2xl md:text-3xl font-bold mb-1">{offer.title}</h3>
                  <p className="text-white/80 text-sm mb-4">{offer.subtitle}</p>
                  <span className="inline-flex items-center text-sm font-semibold group-hover:gap-2 gap-1 transition-all">
                    Shop Now <ArrowRight className="h-4 w-4" />
                  </span>
                  <div className="absolute -bottom-4 -right-4 w-28 h-28 bg-white/10 rounded-full blur-xl" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 5. BLOG / PET CARE TIPS ===== */}
      <section className="section-padding bg-section-warm">
        <div className="container-custom">
          <div className="flex items-end justify-between mb-10">
            <div>
              <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-secondary mb-2">📖 Expert Advice</span>
              <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground">Pet Care Tips</h2>
              <p className="text-muted-foreground text-sm mt-1">From our veterinary team and pet specialists</p>
            </div>
            <Link to="/pet-care" className="text-sm font-medium text-primary hover:underline flex items-center gap-1">
              Read More <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {displayBlogPosts.map((post, i) => (
              <motion.article key={post.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="card-premium overflow-hidden group cursor-pointer"
              >
                <div className="aspect-[16/9] bg-muted/40 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-secondary/4 to-accent/4" />
                  {post.image && <img src={post.image} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />}
                  <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${blogCategoryColors[post.category] || "bg-muted text-foreground"}`}>
                    {post.category}
                  </span>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-2">
                    <span>{post.date}</span><span>·</span><span>{post.readTime} read</span>
                  </div>
                  <h3 className="font-display font-semibold text-foreground mb-1.5 group-hover:text-primary transition-colors line-clamp-2">{post.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{post.excerpt}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== 6. TESTIMONIALS ===== */}
      <section className="section-padding">
        <div className="container-custom">
          <div className="text-center mb-12">
            <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-primary mb-2">❤️ Happy Families</span>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">Loved by Pet Parents</h2>
            <p className="text-muted-foreground">Real stories from our community</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {displayTestimonials.map((t, i) => (
              <motion.div key={t.id} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={i}
                className="card-premium p-6"
              >
                <div className="flex gap-0.5 mb-3">
                  {Array.from({ length: 5 }).map((_, j) => (
                    <Star key={j} className={`h-3.5 w-3.5 ${j < (t.rating || 5) ? "fill-secondary text-secondary" : "text-muted"}`} />
                  ))}
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4 italic line-clamp-4">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary/15 to-accent/15 flex items-center justify-center text-xs font-bold text-primary uppercase">
                    {t.avatar || (t.name ? t.name[0] : "U")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground line-clamp-1">{t.name}</p>
                    <p className="text-[11px] text-muted-foreground">{t.pet}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-16 bg-secondary text-secondary-foreground">
        <div className="container-custom text-center">
          <h2 className="font-display text-2xl md:text-3xl font-bold mb-3">Visit Our Store 🐾</h2>
          <p className="text-secondary-foreground/80 mb-6 max-w-md mx-auto">Maharana Pratap Setu Marg, Chittorgarh — or shop online for premium pet products.</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/products">
              <Button size="lg" className="bg-card text-foreground rounded-xl px-8 h-12 font-semibold text-sm hover:bg-card/90">
                Shop Now
              </Button>
            </Link>
            <a href="tel:7230009090">
              <Button size="lg" variant="outline" className="rounded-xl px-8 h-12 font-semibold text-sm border-secondary-foreground/30 text-secondary-foreground hover:bg-secondary-foreground/10">
                📞 7230009090
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="py-14 border-t border-border/40">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {trustBadges.map((badge) => (
              <div key={badge.label} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-muted/60 flex items-center justify-center flex-shrink-0">
                  <badge.icon className={`h-5 w-5 ${badge.color}`} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{badge.label}</p>
                  <p className="text-[11px] text-muted-foreground">{badge.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
