import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/shared/ProductCard";
import { products as initialProducts, type Product } from "@/data/mockData";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, where, orderBy } from "firebase/firestore";
import { toast } from "sonner";

const categories = ["All", "Dog", "Cat", "Fish", "Bird", "Small Pets"] as const;
const types = ["All", "Food", "Toys", "Accessories", "Medicines", "Wellness"] as const;

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlCategory = searchParams.get("category");
  const isNewArrivals = searchParams.get("new") === "true";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<string>("All");
  const [type, setType] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const urlType = searchParams.get("type");

  // Sync category state with URL
  useEffect(() => {
    if (urlCategory) {
      const found = categories.find(c => c.toLowerCase().replace(" ", "-") === urlCategory);
      setCategory(found || "All");
    } else {
      setCategory("All");
    }
  }, [urlCategory]);

  // Sync type state with URL
  useEffect(() => {
    if (urlType) {
      const found = types.find(t => t.toLowerCase() === urlType);
      setType(found || "All");
    } else {
      setType("All");
    }
  }, [urlType]);

  const handleCategoryChange = (c: string) => {
    setCategory(c);
    const newParams = new URLSearchParams(searchParams);
    if (c === "All") {
      newParams.delete("category");
    } else {
      newParams.set("category", c.toLowerCase().replace(" ", "-"));
    }
    setSearchParams(newParams);
  };

  const handleTypeChange = (t: string) => {
    setType(t);
    const newParams = new URLSearchParams(searchParams);
    if (t === "All") {
      newParams.delete("type");
    } else {
      newParams.set("type", t.toLowerCase());
    }
    setSearchParams(newParams);
  };


  useEffect(() => {
    // Listen to real-time updates from Firestore
    const q = query(collection(db, "products"), orderBy("name", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const productsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      setProducts(productsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products from database. Using offline data.");
      // Fallback to initialProducts if needed, but better to show error or empty state
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filtered = useMemo(() => {
    // Use Firestore data if available, otherwise fallback to local mock data for testing
    const dataToFilter = products.length > 0 ? products : (loading ? [] : initialProducts);

    return dataToFilter.filter((p) => {
      const catMatch = category === "All" || p.category === category.toLowerCase().replace(" ", "-");
      const typeMatch = type === "All" || p.type === type.toLowerCase();
      const searchMatch = !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.sku && p.sku.toLowerCase().includes(search.toLowerCase()));
      const newMatch = !isNewArrivals || p.isNewArrival;
      // Also filter out hidden products if they have visibility setting
      const visibilityMatch = p.visibility ? !p.visibility.hidden : true;

      return catMatch && typeMatch && searchMatch && newMatch && visibilityMatch;
    });
  }, [category, type, search, isNewArrivals, products, loading]);

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom">
        <div className="mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2">
            {isNewArrivals ? "New Arrivals" : "Products"}
          </h1>
          <p className="text-muted-foreground text-lg">
            {isNewArrivals ? "Fresh additions to our catalog" : "Premium products for every pet"}
          </p>
        </div>

        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 rounded-xl"
            />
          </div>
          <Button
            variant="outline"
            className="md:hidden rounded-xl"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal className="h-4 w-4 mr-2" /> Filters
          </Button>
        </div>

        <div className="flex gap-8">
          <aside className={`${showFilters ? "block" : "hidden"} md:block w-full md:w-56 flex-shrink-0 space-y-6`}>
            <div>
              <h3 className="font-display font-semibold text-sm text-foreground mb-3">Pet Category</h3>
              <div className="flex flex-col gap-1">
                {categories.map((c) => (
                  <button
                    key={c}
                    onClick={() => handleCategoryChange(c)}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${category === c ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted/50"
                      }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-display font-semibold text-sm text-foreground mb-3">Product Type</h3>
              <div className="flex flex-col gap-1">
                {types.map((t) => (
                  <button
                    key={t}
                    onClick={() => handleTypeChange(t)}
                    className={`text-left px-3 py-2 rounded-lg text-sm transition-colors ${type === t ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:bg-muted/50"
                      }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="flex-1">
            {loading ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground italic">Fetching premium products...</p>
              </div>
            ) : (
              <>
                <p className="text-sm text-muted-foreground mb-4">{filtered.length} products found</p>
                {filtered.length > 0 ? (
                  <motion.div layout className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 3xl:grid-cols-5 4xl:grid-cols-6 5xl:grid-cols-7 gap-4 md:gap-6">
                    {filtered.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </motion.div>
                ) : (
                  <div className="text-center py-20">
                    <p className="text-muted-foreground">No products found. Try adjusting your filters.</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
