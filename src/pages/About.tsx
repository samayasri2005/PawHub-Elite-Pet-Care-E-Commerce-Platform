import { Link } from "react-router-dom";
import { Heart, PawPrint, ShieldCheck, Users } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom max-w-4xl">
        <div className="text-center mb-12">
          <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-accent mb-3">Our Story</span>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">About The Pet Hub</h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Founded by passionate pet parents, The Pet Hub brings together premium healthcare, curated nutrition, and beautiful accessories — because every pet deserves the best.
          </p>
        </div>
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {[
            { icon: Heart, label: "Our Mission", description: "To make premium pet care accessible to every pet parent in India.", color: "text-accent" },
            { icon: ShieldCheck, label: "Vet Approved", description: "Every product and service is verified by certified veterinarians.", color: "text-primary" },
            { icon: PawPrint, label: "50,000+ Happy Pets", description: "Trusted by a growing community of pet parents across the country.", color: "text-secondary" },
            { icon: Users, label: "Expert Team", description: "Our team includes vets, nutritionists, and certified groomers.", color: "text-primary" },
          ].map((item) => (
            <div key={item.label} className="card-premium p-6">
              <item.icon className={`h-8 w-8 ${item.color} mb-3`} />
              <h3 className="font-display font-semibold text-lg text-foreground mb-1">{item.label}</h3>
              <p className="text-sm text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
