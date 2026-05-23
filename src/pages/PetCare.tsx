import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Heart, Shield, Utensils, Home, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, where } from "firebase/firestore";
import { type BlogPost } from "@/data/adminData";
import { blogPosts as mockArticles } from "@/data/mockData";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.1, duration: 0.5 } }),
};

const categories = ["All", "Healthcare", "Nutrition", "Lifestyle", "Behavior"];

const blogCategoryColors: Record<string, string> = {
  Healthcare: "text-primary bg-primary/10",
  Nutrition: "text-secondary bg-secondary/10",
  Lifestyle: "text-accent bg-accent/10",
  Behavior: "text-accent bg-accent/10",
};

export default function PetCare() {
  const [articles, setArticles] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "blogPosts"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setArticles(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[]);
      } else {
        // Fallback to mock data with proper types
        setArticles(mockArticles.map(a => ({
          ...a,
          content: "",
          image: "",
          createdAt: null
        })) as unknown as BlogPost[]);
      }
      setLoading(false);
    }, (error) => {
      console.error("Error fetching articles:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredArticles = activeCategory === "All"
    ? articles
    : articles.filter(a => a.category === activeCategory);

  const getIcon = (category: string) => {
    switch (category) {
      case "Healthcare": return Stethoscope;
      case "Nutrition": return Utensils;
      case "Lifestyle": return Home;
      case "Behavior": return Heart;
      default: return BookOpen;
    }
  };

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom">
        {/* Header */}
        <div className="mb-12 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-secondary mb-3">
            <BookOpen className="h-3.5 w-3.5" /> Expert Guidance
          </span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3">Pet Care Resources</h1>
          <p className="text-muted-foreground text-lg">Expert tips, veterinary advice, and guides to keep your pets healthy, happy, and thriving.</p>
        </div>

        {/* Category filters */}
        <div className="flex flex-wrap gap-2 mb-10">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeCategory === cat
                ? "bg-primary/10 text-primary border border-primary/20"
                : "text-muted-foreground hover:bg-muted/50 border border-border/50"
                }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-[16/9] rounded-2xl bg-muted animate-pulse" />
            ))
          ) : filteredArticles.length > 0 ? (
            filteredArticles.map((article, i) => {
              const Icon = getIcon(article.category);
              return (
                <motion.article
                  key={article.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i}
                  className="card-premium overflow-hidden group cursor-pointer"
                >
                  <div className="aspect-[16/9] bg-muted/30 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/6 via-secondary/4 to-accent/4" />
                    {article.image ? (
                      <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Icon className="h-12 w-12 text-muted-foreground/20" />
                      </div>
                    )}
                    <span className={`absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${blogCategoryColors[article.category] || "bg-muted text-foreground"}`}>
                      {article.category}
                    </span>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mb-2">
                      <span>{article.date}</span><span>·</span><span>{article.readTime} read</span>
                    </div>
                    <h3 className="font-display font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {article.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{article.excerpt}</p>
                  </div>
                </motion.article>
              );
            })
          ) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-muted-foreground italic">No articles found in this category.</p>
            </div>
          )}
        </div>

        {/* Brand Trust Section */}
        <div className="rounded-2xl bg-gradient-to-br from-primary/5 via-secondary/3 to-accent/5 border border-border/40 p-8 md:p-12 text-center">
          <h2 className="font-display text-2xl font-bold text-foreground mb-3">Trusted by 10,000+ Pet Parents</h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-6">
            Our guides are reviewed by certified veterinarians and pet nutritionists. We're committed to bringing you the most accurate and helpful pet care information.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/products">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl px-6 h-11 font-semibold text-sm">
                Shop Products <ArrowRight className="h-4 w-4 ml-1.5" />
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" className="rounded-xl px-6 h-11 font-semibold text-sm border-primary/30 text-primary hover:bg-primary/5">
                Talk to an Expert
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
