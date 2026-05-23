import { Link } from "react-router-dom";
import { Heart, PawPrint, Phone } from "lucide-react";
import logoImg from "@/assets/pet-hub-logo.png";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background/70">
      <div className="container-custom py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <img src={logoImg} alt="The Pet Hub" className="w-10 h-10 object-contain" />
              <div className="flex items-baseline gap-0.5">
                <span className="brand-the text-sm !text-primary">The</span>
                <span className="brand-pet text-xl leading-none">Pet</span>
                <span className="brand-hub text-sm !text-secondary">Hub</span>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-background/40 mt-3">
              Premium pet care products and accessories — all in one place. Chittorgarh's trusted pet store.
            </p>
            <a href="tel:7230009090" className="flex items-center gap-2 mt-4 text-sm text-primary hover:text-primary/80 transition-colors">
              <Phone className="h-3.5 w-3.5" /> 7230009090
            </a>
          </div>
          <div>
            <h4 className="font-display font-semibold text-background mb-4 text-sm">Shop</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: "Dog Products", to: "/products?category=dog" },
                { label: "Cat Products", to: "/products?category=cat" },
                { label: "Fish Products", to: "/products?category=fish" },
                { label: "Bird Products", to: "/products?category=bird" },
                { label: "Small Pets", to: "/products?category=small-pets" },
              ].map((l) => (
                <Link key={l.label} to={l.to} className="text-sm text-background/40 hover:text-primary transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-background mb-4 text-sm">Quick Links</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: "All Products", to: "/products" },
                { label: "Offers", to: "/offers" },
                { label: "New Arrivals", to: "/products?new=true" },
                { label: "Pet Care Tips", to: "/pet-care" },
              ].map((l) => (
                <Link key={l.label} to={l.to} className="text-sm text-background/40 hover:text-primary transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-semibold text-background mb-4 text-sm">Company</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: "About Us", to: "/about" },
                { label: "Contact", to: "/contact" },
                { label: "Privacy Policy", to: "#" },
              ].map((l) => (
                <Link key={l.label} to={l.to} className="text-sm text-background/40 hover:text-primary transition-colors">{l.label}</Link>
              ))}
            </div>
          </div>
        </div>
        <div className="border-t border-background/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-background/35">© 2026 The Pet Hub, Chittorgarh. All rights reserved.</p>
          <p className="text-sm text-background/35 flex items-center gap-1.5">
            Made with <Heart className="h-3.5 w-3.5 text-accent fill-accent" /> for pets everywhere <PawPrint className="h-3.5 w-3.5 text-primary" />
          </p>
        </div>
      </div>
    </footer>
  );
}
