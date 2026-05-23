import { useState, useEffect } from "react";
import { TrendingUp, Package, AlertTriangle, DollarSign, ShoppingCart, Users, Crown, Truck, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import AdminLayout from "@/components/admin/AdminLayout";
import StockBadge from "@/components/shared/StockBadge";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, limit, where, Timestamp } from "firebase/firestore";
import { type Product } from "@/data/mockData";
import { type Order, type Customer } from "@/data/adminData";

const PIE_COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted-foreground))"];

export default function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time products
    const unsubProducts = onSnapshot(collection(db, "products"), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    });

    // Real-time orders
    const unsubOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Order[]);
    });

    // Real-time customers (users)
    const unsubCustomers = onSnapshot(collection(db, "users"), (snapshot) => {
      setCustomers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Customer[]);
    });

    setLoading(false);
    return () => {
      unsubProducts();
      unsubOrders();
      unsubCustomers();
    };
  }, []);

  const lowStockProducts = products.filter(p => p.stock <= 10 && p.stock > 0);
  const pendingOrders = orders.filter(o => o.status === "pending" || o.status === "processing");
  const newOrdersCount = orders.length;

  // Calculate daily revenue (simple mock for today's orders if we had dates)
  // For now just sum all delivered orders as demo revenue
  const totalRevenue = orders
    .filter(o => o.status === "delivered")
    .reduce((sum, o) => sum + (o.total || 0), 0);

  const statCards = [
    { label: "Total Revenue", value: `₹${(totalRevenue || 0).toLocaleString()}`, icon: DollarSign, change: "+12%", color: "primary" },
    { label: "Total Orders", value: orders.length, icon: ShoppingCart, change: "+8%", color: "secondary" },
    { label: "Total Customers", value: customers.length, icon: Users, change: "+15%", color: "accent" },
    { label: "Low Stock Items", value: lowStockProducts.length, icon: AlertTriangle, change: "Needs attention", color: "destructive" },
  ];

  // Helper for Top Products (from orders)
  const productSalesMap: Record<string, number> = {};
  orders.forEach(order => {
    order.items?.forEach(item => {
      productSalesMap[item.productName] = (productSalesMap[item.productName] || 0) + item.quantity;
    });
  });
  const topProducts = Object.entries(productSalesMap)
    .map(([name, sold]) => ({ name, sold }))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 4);

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back! Here's your business overview.</p>
          </div>
          <div className="flex gap-2">
            <Link to="/admin/catalog">
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
                <Package className="h-4 w-4 mr-2" /> Manage Catalog
              </Button>
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s) => (
            <Card key={s.label} className="border-border/60 rounded-2xl">
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className={`w-10 h-10 rounded-xl bg-${s.color}/10 flex items-center justify-center`}>
                    <s.icon className={`h-5 w-5 text-${s.color}`} />
                  </div>
                  <span className={`text-xs font-medium ${s.color === "destructive" ? "text-destructive" : "text-secondary"} flex items-center gap-1`}>
                    {s.color !== "destructive" && <TrendingUp className="h-3 w-3" />} {s.change}
                  </span>
                </div>
                <p className="font-display text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Stats Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Crown className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{customers.filter(c => c.membershipPlan).length}</p>
                  <p className="text-xs text-muted-foreground">Members</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-secondary/5 to-secondary/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Package className="h-8 w-8 text-secondary" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{products.length}</p>
                  <p className="text-xs text-muted-foreground">Products</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Truck className="h-8 w-8 text-accent" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{pendingOrders.length}</p>
                  <p className="text-xs text-muted-foreground">Pending Orders</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-destructive/5 to-destructive/10">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <div>
                  <p className="text-2xl font-bold text-foreground">{lowStockProducts.length}</p>
                  <p className="text-xs text-muted-foreground">Stock Alerts</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          {/* Recent Orders List */}
          <Card className="lg:col-span-2 border-border/60 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-primary" /> Recent Orders
              </CardTitle>
              <Link to="/admin/orders">
                <Button variant="ghost" size="sm" className="text-xs text-primary hover:bg-primary/5">
                  View All <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <div key={order.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <div>
                      <p className="text-sm font-medium text-foreground">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">{order.customerName} • {order.city}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">₹{(order.total || 0).toLocaleString()}</p>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${order.status === "delivered" ? "bg-secondary/10 text-secondary"
                        : order.status === "shipped" ? "bg-primary/10 text-primary"
                          : order.status === "processing" ? "bg-accent/10 text-accent"
                            : "bg-muted text-muted-foreground"
                        }`}>{order.status}</span>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && <p className="text-center text-muted-foreground py-4">No orders yet.</p>}
              </div>
            </CardContent>
          </Card>

          {/* Top Products Pie Chart */}
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={topProducts} dataKey="sold" nameKey="name" cx="50%" cy="50%" innerRadius={40} outerRadius={70} paddingAngle={4}>
                      {topProducts.map((_, i) => (
                        <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-1.5 mt-2">
                {topProducts.map((s, i) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ background: PIE_COLORS[i] }} />
                      <span className="truncate max-w-[120px]">{s.name}</span>
                    </span>
                    <span className="font-medium">{s.sold} units</span>
                  </div>
                ))}
                {topProducts.length === 0 && <p className="text-center text-muted-foreground text-[10px]">No sales data yet.</p>}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Low Stock Alerts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card className="border-border/60 rounded-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-destructive" /> Inventory Alerts
              </CardTitle>
              <Link to="/admin/catalog">
                <Button variant="ghost" size="sm" className="text-xs text-primary hover:bg-primary/5">
                  Manage Catalog <ArrowRight className="h-3 w-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lowStockProducts.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <div>
                      <p className="text-sm font-medium text-foreground">{p.name}</p>
                      <p className="text-xs text-muted-foreground">{p.sku} • {p.brand}</p>
                    </div>
                    <StockBadge stock={p.stock} />
                  </div>
                ))}
                {lowStockProducts.length === 0 && <p className="text-center text-muted-foreground py-4">All stock levels healthy!</p>}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <Users className="h-5 w-5 text-accent" /> Customer Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <p className="text-center text-muted-foreground py-12 italic text-sm">Real-time customer metrics active.</p>
                <div className="flex justify-around items-center">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-foreground">{customers.length}</p>
                    <p className="text-xs text-muted-foreground">Total Users</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-primary">{customers.filter(c => c.membershipPlan).length}</p>
                    <p className="text-xs text-muted-foreground">Premium Members</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
