import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Phone, MessageCircle, ShieldCheck, Heart, CheckCircle2, Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { type LivePet } from "@/data/mockData";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { db } from "@/lib/firebase";
import { doc, onSnapshot, collection, query, where, limit, addDoc, serverTimestamp } from "firebase/firestore";

const availabilityConfig = {
  available: { label: "Available", class: "bg-primary/10 text-primary border-primary/20" },
  reserved: { label: "Reserved", class: "bg-secondary/10 text-secondary border-secondary/20" },
  sold: { label: "Sold", class: "bg-muted text-muted-foreground border-border" },
};

export default function PetDetail() {
  const { id } = useParams();
  const [pet, setPet] = useState<LivePet | null>(null);
  const [related, setRelated] = useState<LivePet[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    const unsub = onSnapshot(doc(db, "livePets", id), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data() as LivePet;
        setPet({ ...data, id: snapshot.id });

        // Fetch related pets
        const qRelated = query(
          collection(db, "livePets"),
          where("category", "==", data.category),
          limit(4)
        );
        const unsubRelated = onSnapshot(qRelated, (relSnapshot) => {
          setRelated(relSnapshot.docs
            .map(d => ({ ...d.data(), id: d.id } as LivePet))
            .filter(p => p.id !== id)
          );
        });
        return () => unsubRelated();
      } else {
        setPet(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast({ title: "Please fill required fields", description: "Name and phone are required", variant: "destructive" });
      return;
    }

    try {
      await addDoc(collection(db, "petEnquiries"), {
        ...form,
        petId: id,
        petName: pet?.name,
        petBreed: pet?.breed,
        status: "new",
        createdAt: serverTimestamp()
      });
      setSubmitted(true);
      toast({ title: "Enquiry Sent! ✅", description: "We'll contact you within 2 hours regarding " + (pet?.name || "this pet") });
    } catch (error) {
      console.error("Error submitting enquiry:", error);
      toast({ title: "Error", description: "Failed to send enquiry. Please try again.", variant: "destructive" });
    }
  };

  const whatsappMsg = encodeURIComponent(`Hi! I'm interested in ${pet?.name} (${pet?.breed}, ${pet?.age}). Is it still available?`);

  if (loading) {
    return (
      <div className="min-h-screen pt-36 text-center">
        <p className="text-muted-foreground animate-pulse">Loading pet details...</p>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="min-h-screen pt-36 text-center">
        <p className="text-muted-foreground">Pet not found.</p>
        <Link to="/#available-pets" className="text-primary text-sm mt-2 inline-block">Back to available pets</Link>
      </div>
    );
  }

  const badge = availabilityConfig[pet.availability as keyof typeof availabilityConfig] || availabilityConfig.available;

  return (
    <div className="min-h-screen pt-36 lg:pt-40 pb-20">
      <div className="container-custom">
        <Link to="/#available-pets" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="h-4 w-4" /> Back to available pets
        </Link>

        <div className="grid lg:grid-cols-2 gap-10 mb-20">
          {/* Pet Image */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <div className="aspect-square rounded-2xl bg-muted/30 overflow-hidden border border-border/40 relative">
              <img src={pet.image} alt={pet.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${badge.class}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current" />
                  {badge.label}
                </span>
              </div>
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/60 to-transparent p-6">
                <h1 className="font-display text-2xl md:text-3xl font-bold text-white">{pet.name}</h1>
                <p className="text-white/80 text-sm">{pet.breed}</p>
              </div>
            </div>
          </motion.div>

          {/* Pet Details & Enquiry */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Quick Info */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Breed", value: pet.breed },
                { label: "Age", value: pet.age },
                { label: "Gender", value: pet.gender },
                { label: "Category", value: pet.category.charAt(0).toUpperCase() + pet.category.slice(1).replace("-", " ") },
              ].map((item) => (
                <div key={item.label} className="card-premium p-3.5">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">{item.label}</p>
                  <p className="text-sm font-semibold text-foreground mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>

            <p className="text-muted-foreground leading-relaxed">{pet.description}</p>

            {/* Price */}
            <div className="card-premium p-4 bg-primary/5 border-primary/20">
              {pet.price ? (
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-3xl font-bold text-foreground">₹{pet.price.toLocaleString()}</span>
                  <span className="text-xs text-muted-foreground">onwards</span>
                </div>
              ) : (
                <p className="font-display text-xl font-bold text-primary">Contact for Price</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">Price may vary based on quality grading</p>
            </div>

            {/* Health & Vaccination */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-foreground">Health & Certification</h3>
              <div className="flex flex-wrap gap-2">
                {pet.vaccinated && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/8 border border-primary/15 px-3 py-1.5 text-xs font-medium text-primary">
                    <ShieldCheck className="h-3.5 w-3.5" /> Vaccinated
                  </span>
                )}
                {pet.healthChecked && (
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary/8 border border-primary/15 px-3 py-1.5 text-xs font-medium text-primary">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Health Checked
                  </span>
                )}
                {pet.traits.map((t) => (
                  <span key={t} className="inline-flex items-center rounded-lg bg-muted/50 border border-border/60 px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    {t}
                  </span>
                ))}
              </div>
              {pet.vaccinationDetails && (
                <p className="text-xs text-muted-foreground mt-1">💉 {pet.vaccinationDetails}</p>
              )}
            </div>

            {/* Contact Buttons */}
            <div className="flex gap-3">
              <a href={`https://wa.me/917230009090?text=${whatsappMsg}`} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button className="w-full bg-[hsl(142,70%,40%)] hover:bg-[hsl(142,70%,35%)] text-white rounded-xl h-12 font-semibold">
                  <MessageCircle className="h-4 w-4 mr-2" /> WhatsApp
                </Button>
              </a>
              <a href="tel:7230009090" className="flex-1">
                <Button variant="outline" className="w-full rounded-xl h-12 font-semibold border-primary/30 text-primary hover:bg-primary/5">
                  <Phone className="h-4 w-4 mr-2" /> Call Now
                </Button>
              </a>
            </div>

            {/* Enquiry Form */}
            <div className="card-premium p-6">
              <h3 className="font-display text-lg font-bold text-foreground mb-1">Send Enquiry</h3>
              <p className="text-xs text-muted-foreground mb-4">We'll get back to you within 2 hours</p>

              {submitted ? (
                <div className="text-center py-8">
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    <CheckCircle2 className="h-7 w-7 text-primary" />
                  </div>
                  <h4 className="font-display font-bold text-foreground mb-1">Enquiry Received!</h4>
                  <p className="text-sm text-muted-foreground">Our team will contact you shortly about {pet.name}.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Name *</Label>
                      <Input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs">Phone *</Label>
                      <Input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Email</Label>
                    <Input placeholder="Email (optional)" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label className="text-xs">Message</Label>
                    <Textarea placeholder={`I'm interested in ${pet.name}...`} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="mt-1" rows={3} />
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl h-11 font-semibold">
                    Submit Enquiry
                  </Button>
                </form>
              )}
            </div>

            {/* Trust */}
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { icon: ShieldCheck, label: "Verified Breeder" },
                { icon: Heart, label: "Health Guarantee" },
                { icon: Clock, label: "Post-Sale Support" },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="p-3 rounded-xl bg-muted/30 border border-border/40">
                  <Icon className="h-5 w-5 text-primary mx-auto mb-1" />
                  <p className="text-[10px] font-medium text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Related Pets */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display text-2xl font-bold text-foreground mb-6">More {pet.category.charAt(0).toUpperCase() + pet.category.slice(1).replace("-", " ")}s</h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {related.map((p) => (
                <Link key={p.id} to={`/pets/${p.id}`} className="card-premium overflow-hidden group hover-lift">
                  <div className="aspect-[4/3] bg-muted/30 overflow-hidden relative">
                    <img src={p.image} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute top-3 left-3">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-bold ${availabilityConfig[p.availability].class}`}>
                        {availabilityConfig[p.availability].label}
                      </span>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display font-semibold text-sm text-foreground">{p.name}</h3>
                    <p className="text-xs text-muted-foreground">{p.breed} · {p.age} · {p.gender}</p>
                    <p className="text-sm font-bold text-foreground mt-2">
                      {p.price ? `₹${p.price.toLocaleString()}` : "Contact for Price"}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
