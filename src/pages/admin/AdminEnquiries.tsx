import { useState } from "react";
import { PawPrint, Phone, Mail, MessageSquare, Check, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type PetEnquiry } from "@/data/adminData";
import { type LivePet } from "@/data/mockData";
import AdminLayout from "@/components/admin/AdminLayout";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  query,
  orderBy,
  serverTimestamp
} from "firebase/firestore";
import { useEffect } from "react";

export default function AdminEnquiries() {
  const [enquiries, setEnquiries] = useState<PetEnquiry[]>([]);
  const [livePets, setLivePets] = useState<LivePet[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all");

  useEffect(() => {
    setLoading(true);
    // Real-time enquiries
    const q = query(collection(db, "petEnquiries"), orderBy("createdAt", "desc"));
    const unsubEnquiries = onSnapshot(q, (snapshot) => {
      setEnquiries(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as PetEnquiry[]);
    });

    // Real-time pets for the summary
    const unsubPets = onSnapshot(collection(db, "livePets"), (snapshot) => {
      setLivePets(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as LivePet[]);
    });

    setLoading(false);
    return () => {
      unsubEnquiries();
      unsubPets();
    };
  }, []);

  const filteredEnquiries = enquiries.filter(e => statusFilter === "all" || e.status === statusFilter);

  const updateStatus = async (id: string, status: PetEnquiry["status"]) => {
    try {
      await updateDoc(doc(db, "petEnquiries", id), {
        status,
        updatedAt: serverTimestamp()
      });
      toast.success("Enquiry status updated");
    } catch (error) {
      console.error("Error updating enquiry:", error);
      toast.error("Failed to update status");
    }
  };

  const getStatusColor = (status: PetEnquiry["status"]) => {
    switch (status) {
      case "new": return "bg-primary/10 text-primary";
      case "contacted": return "bg-secondary/10 text-secondary";
      case "interested": return "bg-accent/10 text-accent";
      case "sold": return "bg-secondary/10 text-secondary";
      case "closed": return "bg-muted text-muted-foreground";
    }
  };

  const stats = {
    total: enquiries.length,
    new: enquiries.filter(e => e.status === "new").length,
    contacted: enquiries.filter(e => e.status === "contacted").length,
    interested: enquiries.filter(e => e.status === "interested").length,
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Pet Enquiries</h1>
            <p className="text-muted-foreground">Manage live pet enquiries from customers</p>
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Enquiries</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="interested">Interested</SelectItem>
              <SelectItem value="sold">Sold</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <PawPrint className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{stats.total}</p>
              <p className="text-xs text-muted-foreground">Total Enquiries</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-primary/5">
            <CardContent className="p-5">
              <MessageSquare className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-primary">{stats.new}</p>
              <p className="text-xs text-muted-foreground">New</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-secondary/5">
            <CardContent className="p-5">
              <Phone className="h-8 w-8 text-secondary mb-2" />
              <p className="text-2xl font-bold text-secondary">{stats.contacted}</p>
              <p className="text-xs text-muted-foreground">Contacted</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-accent/5">
            <CardContent className="p-5">
              <Check className="h-8 w-8 text-accent mb-2" />
              <p className="text-2xl font-bold text-accent">{stats.interested}</p>
              <p className="text-xs text-muted-foreground">Interested</p>
            </CardContent>
          </Card>
        </div>

        {/* Available Pets Summary */}
        <Card className="border-border/60 rounded-2xl mb-6">
          <CardHeader>
            <CardTitle className="font-display text-lg">Available Pets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {livePets.filter(p => p.availability === "available").map((pet) => (
                <div key={pet.id} className="px-4 py-2 rounded-xl bg-muted/30 border border-border/50">
                  <p className="text-sm font-medium text-foreground">{pet.name}</p>
                  <p className="text-xs text-muted-foreground">{pet.breed}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Enquiries List */}
        <div className="space-y-4">
          {filteredEnquiries.map((enquiry) => (
            <Card key={enquiry.id} className="border-border/60 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/30 flex items-center justify-center">
                        <PawPrint className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{enquiry.petName}</p>
                        <p className="text-sm text-muted-foreground">{enquiry.petBreed}</p>
                      </div>
                      <Badge className={getStatusColor(enquiry.status)}>{enquiry.status}</Badge>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-4">
                      <div className="p-3 rounded-xl bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Customer</p>
                        <p className="font-medium text-foreground">{enquiry.customerName}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{enquiry.customerPhone}</span>
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">{enquiry.customerEmail}</span>
                        </div>
                      </div>
                      <div className="p-3 rounded-xl bg-muted/30">
                        <p className="text-xs text-muted-foreground mb-1">Message</p>
                        <p className="text-sm text-foreground">{enquiry.message}</p>
                      </div>
                    </div>

                    <p className="text-xs text-muted-foreground">
                      Received: {new Date(enquiry.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2">
                    <a href={`tel:${enquiry.customerPhone}`}>
                      <Button size="sm" className="w-full bg-secondary hover:bg-secondary/90">
                        <Phone className="h-3 w-3 mr-1" /> Call
                      </Button>
                    </a>
                    <a href={`https://wa.me/91${enquiry.customerPhone}`} target="_blank" rel="noopener noreferrer">
                      <Button size="sm" variant="outline" className="w-full">
                        <MessageSquare className="h-3 w-3 mr-1" /> WhatsApp
                      </Button>
                    </a>
                    <Select value={enquiry.status} onValueChange={(v: PetEnquiry["status"]) => updateStatus(enquiry.id, v)}>
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new">New</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="interested">Interested</SelectItem>
                        <SelectItem value="sold">Sold</SelectItem>
                        <SelectItem value="closed">Closed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
