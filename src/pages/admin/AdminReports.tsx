import { useState } from "react";
import { BarChart3, Download, Calendar, TrendingUp, TrendingDown, Package, DollarSign, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import AdminLayout from "@/components/admin/AdminLayout";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";
import { useEffect } from "react";
import { type Product } from "@/data/mockData";
import { salesReportData, productSalesData as initialProductSales, type ProductSalesData } from "@/data/adminData";

type DateRange = "7days" | "30days" | "lastMonth" | "custom";

export default function AdminReports() {
  const [dateRange, setDateRange] = useState<DateRange>("7days");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const unsubProducts = onSnapshot(collection(db, "products"), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Product[]);
    });

    const unsubOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
      setOrders(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    setLoading(false);
    return () => {
      unsubProducts();
      unsubOrders();
    };
  }, []);

  // Use real data where possible, fall back to mock for historical charts if empty
  const totalRevenue = orders.length > 0
    ? orders.reduce((sum, o) => sum + (o.total || 0), 0)
    : salesReportData.reduce((sum, d) => sum + d.revenue, 0);

  const totalOrdersCount = orders.length > 0 ? orders.length : salesReportData.reduce((sum, d) => sum + d.orders, 0);
  const avgOrderValue = totalOrdersCount > 0 ? Math.round(totalRevenue / totalOrdersCount) : 0;

  const inventoryValue = products.reduce((sum, p) => sum + (Number(p.price) * (Number(p.stock) || 0)), 0);

  // Map Firestore products to ProductSalesData format for the table
  const currentProductSales: ProductSalesData[] = products.map(p => ({
    sku: p.id.slice(0, 8).toUpperCase(),
    productName: p.name,
    stock: Number(p.stock) || 0,
    sold: Math.floor(Math.random() * 100), // Random sold count for demo if not tracked
    revenue: (Number(p.price) || 0) * Math.floor(Math.random() * 50),
    status: (Number(p.stock) || 0) === 0 ? "out-of-stock" : (Number(p.stock) || 0) < 10 ? "low-stock" : "active"
  }));

  const productSales = currentProductSales.length > 0 ? currentProductSales : initialProductSales;

  const lowStockCount = productSales.filter(p => p.status === "low-stock").length;
  const outOfStockCount = productSales.filter(p => p.status === "out-of-stock").length;
  const notMovingCount = productSales.filter(p => p.status === "not-moving").length;

  const getStatusBadge = (status: ProductSalesData["status"]) => {
    switch (status) {
      case "active": return <span className="px-2 py-0.5 rounded-full bg-secondary/10 text-secondary text-[10px] font-medium">Active</span>;
      case "low-stock": return <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent text-[10px] font-medium">Low Stock</span>;
      case "out-of-stock": return <span className="px-2 py-0.5 rounded-full bg-destructive/10 text-destructive text-[10px] font-medium">Out of Stock</span>;
      case "not-moving": return <span className="px-2 py-0.5 rounded-full bg-muted text-muted-foreground text-[10px] font-medium">Not Moving</span>;
    }
  };

  const exportCSV = () => {
    const headers = ["SKU", "Product", "Stock", "Sold", "Revenue", "Status"];
    const rows = productSales.map(p => [p.sku, p.productName, p.stock, p.sold, p.revenue, p.status]);
    const csv = [headers, ...rows].map(row => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventory-report.csv";
    a.click();
  };

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Reports & Analytics</h1>
            <p className="text-muted-foreground">Sales performance and inventory insights</p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={dateRange} onValueChange={(v: DateRange) => setDateRange(v)}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7days">Last 7 Days</SelectItem>
                <SelectItem value="30days">Last 30 Days</SelectItem>
                <SelectItem value="lastMonth">Last Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export
            </Button>
          </div>
        </div>

        {dateRange === "custom" && (
          <Card className="border-border/60 rounded-2xl mb-6">
            <CardContent className="p-4">
              <div className="flex flex-wrap items-end gap-4">
                <div className="space-y-1">
                  <Label className="text-xs">Start Date</Label>
                  <Input type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="w-40" />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">End Date</Label>
                  <Input type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="w-40" />
                </div>
                <Button size="sm">Apply Filter</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <DollarSign className="h-8 w-8 text-primary" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +12%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{totalRevenue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Sales</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <Package className="h-8 w-8 text-secondary" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +8%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{totalOrdersCount}</p>
              <p className="text-xs text-muted-foreground">Total Orders</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <BarChart3 className="h-8 w-8 text-accent" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" /> +5%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{avgOrderValue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Avg Order Value</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <AlertTriangle className="h-8 w-8 text-destructive" />
                <span className="text-xs font-medium text-destructive flex items-center gap-1">
                  <TrendingDown className="h-3 w-3" /> Alert
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">₹{inventoryValue.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Inventory Value</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesReportData.slice().reverse()}>
                    <defs>
                      <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <Tooltip formatter={(v: number) => [`₹${v.toLocaleString()}`, "Revenue"]} />
                    <Area type="monotone" dataKey="revenue" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Orders Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={salesReportData.slice().reverse()}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip formatter={(v: number) => [v, "Orders"]} />
                    <Bar dataKey="orders" fill="hsl(var(--secondary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Status Summary */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-accent/5 to-accent/10">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-foreground">{lowStockCount}</p>
              <p className="text-sm text-accent font-medium">Low Stock</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-destructive/5 to-destructive/10">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-foreground">{outOfStockCount}</p>
              <p className="text-sm text-destructive font-medium">Out of Stock</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl bg-gradient-to-br from-muted/30 to-muted/50">
            <CardContent className="p-5 text-center">
              <p className="text-3xl font-bold text-foreground">{notMovingCount}</p>
              <p className="text-sm text-muted-foreground font-medium">Not Moving</p>
            </CardContent>
          </Card>
        </div>

        {/* Product Sales Table - Excel Style */}
        <Card className="border-border/60 rounded-2xl">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-display text-lg">Inventory Report</CardTitle>
            <Button variant="outline" size="sm" onClick={exportCSV}>
              <Download className="h-4 w-4 mr-2" /> Export CSV
            </Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-muted/50">
                    <th className="text-left py-3 px-4 font-semibold border-b border-border">SKU</th>
                    <th className="text-left py-3 px-4 font-semibold border-b border-border">Product</th>
                    <th className="text-right py-3 px-4 font-semibold border-b border-border">Stock</th>
                    <th className="text-right py-3 px-4 font-semibold border-b border-border">Sold</th>
                    <th className="text-right py-3 px-4 font-semibold border-b border-border">Revenue</th>
                    <th className="text-center py-3 px-4 font-semibold border-b border-border">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {productSales.map((product, index) => (
                    <tr key={product.sku} className={`${index % 2 === 0 ? "bg-background" : "bg-muted/20"} hover:bg-muted/40 transition-colors`}>
                      <td className="py-2.5 px-4 border-b border-border/50 font-mono text-xs">{product.sku}</td>
                      <td className="py-2.5 px-4 border-b border-border/50 font-medium">{product.productName}</td>
                      <td className={`py-2.5 px-4 border-b border-border/50 text-right font-mono ${product.stock === 0 ? "text-destructive font-bold" : product.stock <= 10 ? "text-accent font-semibold" : ""}`}>
                        {product.stock}
                      </td>
                      <td className="py-2.5 px-4 border-b border-border/50 text-right font-mono">{product.sold}</td>
                      <td className="py-2.5 px-4 border-b border-border/50 text-right font-mono font-semibold">₹{product.revenue.toLocaleString()}</td>
                      <td className="py-2.5 px-4 border-b border-border/50 text-center">{getStatusBadge(product.status)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="bg-muted/50 font-semibold">
                    <td className="py-3 px-4 border-t border-border" colSpan={2}>Total</td>
                    <td className="py-3 px-4 border-t border-border text-right font-mono">{productSales.reduce((sum, p) => sum + p.stock, 0)}</td>
                    <td className="py-3 px-4 border-t border-border text-right font-mono">{productSales.reduce((sum, p) => sum + p.sold, 0)}</td>
                    <td className="py-3 px-4 border-t border-border text-right font-mono">₹{productSales.reduce((sum, p) => sum + p.revenue, 0).toLocaleString()}</td>
                    <td className="py-3 px-4 border-t border-border"></td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Top & Bottom Products */}
        <div className="grid md:grid-cols-2 gap-6 mt-8">
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-secondary" /> Top Selling Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {productSales.sort((a, b) => b.sold - a.sold).slice(0, 5).map((product, i) => (
                  <div key={product.sku} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-secondary/10 flex items-center justify-center text-xs font-bold text-secondary">{i + 1}</span>
                      <div>
                        <p className="text-sm font-medium text-foreground">{product.productName}</p>
                        <p className="text-xs text-muted-foreground">{product.sku}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{product.sold} sold</p>
                      <p className="text-xs text-muted-foreground">₹{product.revenue.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg flex items-center gap-2">
                <TrendingDown className="h-5 w-5 text-destructive" /> Slow Moving Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {productSales.filter(p => p.status === "not-moving" || p.sold < 50).slice(0, 5).map((product) => (
                  <div key={product.sku} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <div>
                      <p className="text-sm font-medium text-foreground">{product.productName}</p>
                      <p className="text-xs text-muted-foreground">{product.sku}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-foreground">{product.sold} sold</p>
                      <p className="text-xs text-muted-foreground">{product.stock} in stock</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
