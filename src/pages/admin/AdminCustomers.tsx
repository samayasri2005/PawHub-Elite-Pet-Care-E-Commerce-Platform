import { useState, useEffect } from "react";
import { Users, Search, Crown, Mail, Phone, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import AdminLayout from "@/components/admin/AdminLayout";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { toast } from "sonner";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  totalSpent: number;
  totalOrders: number;
  membershipPlan?: string;
  joinedAt: string;
  role: string;
}

export default function AdminCustomers() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // Listen to the 'users' collection in real-time
    const q = query(collection(db, "users"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Customer[];
      setCustomers(usersData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching customers:", error);
      toast.error("Failed to load customers");
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCustomers = customers.filter(customer =>
    customer.name?.toLowerCase().includes(search.toLowerCase()) ||
    customer.email?.toLowerCase().includes(search.toLowerCase()) ||
    customer.phone?.includes(search)
  );

  const totalSpent = customers.reduce((sum, c) => sum + (c.totalSpent || 0), 0);
  const membersCount = customers.filter(c => c.membershipPlan).length;

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Customers</h1>
            <p className="text-muted-foreground">Manage your customer base</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Users className="h-8 w-8 text-primary mb-2" />
              <p className="text-2xl font-bold text-foreground">{customers.length}</p>
              <p className="text-xs text-muted-foreground">Total Customers</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <Crown className="h-8 w-8 text-secondary mb-2" />
              <p className="text-2xl font-bold text-foreground">{membersCount}</p>
              <p className="text-xs text-muted-foreground">Members</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-accent/10 flex items-center justify-center mb-2">
                <span className="text-accent text-lg">₹</span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{totalSpent.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mb-2">
                <span className="text-primary text-lg">📦</span>
              </div>
              <p className="text-2xl font-bold text-foreground">{customers.reduce((sum, c) => sum + (c.totalOrders || 0), 0)}</p>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card className="border-border/60 rounded-2xl mb-6">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search customers..." className="pl-10" />
            </div>
          </CardContent>
        </Card>

        {/* Customers Grid */}
        {loading ? (
          <div className="text-center py-12 text-muted-foreground">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            {search ? "No customers match your search." : "No customers registered yet. They'll appear here when users sign up."}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCustomers.map((customer) => (
              <Card key={customer.id} className="border-border/60 rounded-2xl">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/20 to-primary/30 flex items-center justify-center text-lg font-bold text-primary">
                        {(customer.name || "U").split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{customer.name || "Anonymous"}</p>
                        {customer.membershipPlan && (
                          <Badge variant="secondary" className="bg-primary/10 text-primary text-[10px] mt-1">
                            <Crown className="h-2.5 w-2.5 mr-1" />
                            {customer.membershipPlan}
                          </Badge>
                        )}
                        {customer.role === "admin" && (
                          <Badge className="bg-accent/10 text-accent text-[10px] mt-1 ml-1">Admin</Badge>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5" />
                      <span className="truncate">{customer.email}</span>
                    </div>
                    {customer.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5" />
                        <span>{customer.phone}</span>
                      </div>
                    )}
                    {customer.city && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5" />
                        <span>{customer.city}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-border/50">
                    <div>
                      <p className="text-lg font-bold text-foreground">{customer.totalOrders || 0}</p>
                      <p className="text-xs text-muted-foreground">Orders</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-foreground">₹{(customer.totalSpent || 0).toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">Spent</p>
                    </div>
                  </div>

                  {customer.joinedAt && (
                    <p className="text-xs text-muted-foreground mt-3">
                      Customer since {new Date(customer.joinedAt).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
