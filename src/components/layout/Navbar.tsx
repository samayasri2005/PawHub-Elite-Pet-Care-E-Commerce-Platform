import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Menu, X, Heart, Search, User, MapPin, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import logoImg from "@/assets/pet-hub-logo.png";

const categoryNav = [
  { label: "Dogs", path: "/products?category=dog" },
  { label: "Cats", path: "/products?category=cat" },
  { label: "Fish", path: "/products?category=fish" },
  { label: "Small Pets", path: "/products?category=small-pets" },
  { label: "Offers", path: "/offers" },
  { label: "New Arrivals", path: "/products?new=true" },
  { label: "Membership", path: "/membership" },
  { label: "Pet Care", path: "/pet-care" },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { itemCount } = useCart();
  const { user, profile, logout } = useAuth();
  const location = useLocation();

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-b border-border/30">
        {/* Top strip */}
        <div className="bg-foreground text-background/70 text-[11px] py-1.5 hidden md:block">
          <div className="container-custom flex items-center justify-between">
            <span>🐾 Free shipping on orders above ₹999 | Chittorgarh's #1 Pet Store</span>
            <div className="flex items-center gap-4">
              <Link to="/about" className="hover:text-background transition-colors">About</Link>
              <Link to="/contact" className="hover:text-background transition-colors">Contact</Link>
              <a href="tel:7230009090" className="hover:text-background transition-colors">📞 7230009090</a>
            </div>
          </div>
        </div>

        {/* Main header row */}
        <div className="container-custom flex items-center gap-4 h-16 md:h-[68px]">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0 group">
            <img src={logoImg} alt="The Pet Hub" className="w-9 h-9 object-contain transition-transform group-hover:scale-105" />
            <div className="flex items-baseline gap-0.5 hidden sm:flex">
              <span className="brand-the text-xs">The</span>
              <span className="brand-pet text-lg leading-none">Pet</span>
              <span className="brand-hub text-xs">Hub</span>
            </div>
          </Link>

          {/* Location */}
          <button className="hidden lg:flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors border border-border/50 rounded-lg px-3 py-2">
            <MapPin className="h-3.5 w-3.5 text-primary" />
            <span className="font-medium text-foreground">Chittorgarh</span>
            <ChevronDown className="h-3 w-3" />
          </button>

          {/* Search Bar */}
          <div className="flex-1 max-w-4xl hidden md:block">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for dog food, toys, medicines..."
                className="pl-10 h-10 rounded-xl bg-muted/40 border-border/40 focus:bg-card focus:border-primary/40 text-sm"
              />
            </div>
          </div>

          {/* Action icons */}
          <div className="flex items-center gap-0.5 ml-auto md:ml-0">
            <Button variant="ghost" size="icon" className="md:hidden text-foreground/55 hover:text-primary h-9 w-9">
              <Search className="h-[18px] w-[18px]" />
            </Button>

            <Link to={user ? "/account" : "/login"}>
              <Button variant="ghost" size="sm" className="hidden md:flex items-center gap-1.5 text-foreground/60 hover:text-foreground hover:bg-muted/50 h-9 px-3 text-xs">
                <User className="h-4 w-4" />
                <span className="font-medium">{user ? (profile?.displayName || "Profile") : "Account"}</span>
              </Button>
            </Link>

            <Link to="/wishlist">
              <Button variant="ghost" size="icon" className="text-foreground/55 hover:text-accent hover:bg-accent/5 h-9 w-9">
                <Heart className="h-[18px] w-[18px]" />
              </Button>
            </Link>

            <Link to="/cart">
              <Button variant="ghost" size="icon" className="relative text-foreground/55 hover:text-primary hover:bg-primary/5 h-9 w-9">
                <ShoppingCart className="h-[18px] w-[18px]" />
                {itemCount > 0 && (
                  <Badge className="absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] p-0 flex items-center justify-center text-[9px] bg-accent text-accent-foreground border-0 rounded-full">
                    {itemCount}
                  </Badge>
                )}
              </Button>
            </Link>

            <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Category navigation row */}
        <div className="hidden lg:block border-t border-border/20">
          <div className="container-custom flex items-center gap-1 h-11">
            <Link
              to="/products"
              className={`flex items-center px-4 py-2 rounded-lg text-sm font-semibold transition-all ${location.pathname === "/products" && !location.search
                ? "text-primary bg-primary/8"
                : "text-foreground/70 hover:text-foreground hover:bg-muted/50"
                }`}
            >
              All Products
            </Link>
            <span className="w-px h-5 bg-border/50 mx-1" />
            {categoryNav.map((item) => {
              const isActive = location.pathname + location.search === item.path ||
                (item.path.startsWith("/products?category=") && location.search.includes(item.path.split("?")[1]));
              return (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`flex items-center px-3.5 py-2 rounded-lg text-sm font-medium transition-all ${isActive
                    ? "text-primary bg-primary/8"
                    : "text-foreground/60 hover:text-foreground hover:bg-muted/50"
                    }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden border-t border-border/30 bg-card/95 backdrop-blur-xl"
            >
              <div className="container-custom py-3 space-y-1">
                <div className="relative mb-3">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search products..." className="pl-10 h-10 rounded-xl bg-muted/40 text-sm" />
                </div>
                <Link to="/products" onClick={() => setMobileOpen(false)}
                  className="flex items-center px-3 py-2.5 rounded-xl text-sm font-semibold text-foreground/70 hover:bg-muted/50">
                  All Products
                </Link>
                {categoryNav.map((item) => (
                  <Link key={item.label} to={item.path} onClick={() => setMobileOpen(false)}
                    className="flex items-center px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/70 hover:bg-muted/50"
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="border-t border-border/30 pt-2 mt-2 space-y-1">
                  <Link to={user ? "/account" : "/login"} onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/70 hover:bg-muted/50">
                    <User className="h-4 w-4" /> {user ? (profile?.displayName || "Profile") : "Account"}
                  </Link>
                  <Link to="/contact" onClick={() => setMobileOpen(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-foreground/70 hover:bg-muted/50">
                    Contact
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </>
  );
}
