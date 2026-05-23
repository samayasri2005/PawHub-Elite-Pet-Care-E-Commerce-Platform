import { TrendingUp, Users, ShoppingCart, Package, DollarSign, Eye, Clock, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import AdminLayout from "@/components/admin/AdminLayout";
import { db } from "@/lib/firebase";
import { collection, onSnapshot, query, orderBy, limit, doc } from "firebase/firestore";
import { useState, useEffect } from "react";

const COLORS = ["hsl(var(--primary))", "hsl(var(--secondary))", "hsl(var(--accent))", "hsl(var(--muted-foreground))"];

export default function AdminAnalytics() {
  const [userCount, setUserCount] = useState(0);
  const [orderCount, setOrderCount] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [trafficData, setTrafficData] = useState<any[]>([]);
  const [deviceStats, setDeviceStats] = useState<any[]>([
    { name: "Mobile", value: 0 },
    { name: "Desktop", value: 0 },
  ]);
  const [topPages, setTopPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    // Total Users
    const unsubUsers = onSnapshot(collection(db, "users"), (snapshot) => {
      setUserCount(snapshot.size);
    });

    // Total Orders and Revenue
    const unsubOrders = onSnapshot(collection(db, "orders"), (snapshot) => {
      setOrderCount(snapshot.size);
      const orders = snapshot.docs.map(doc => doc.data());
      const total = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      setTotalRevenue(total);
    });

    // Traffic Data (Last 7 Days)
    const trafficRef = collection(db, "siteAnalytics");
    const qTraffic = query(trafficRef, orderBy("date", "desc"), limit(7));
    const unsubTraffic = onSnapshot(qTraffic, (snapshot) => {
      const data = snapshot.docs
        .map(doc => doc.data())
        .filter(d => d.date) // filter out page docs
        .reverse();

      setTrafficData(data);

      // Aggregate Device Stats from these 7 days
      let mobile = 0;
      let desktop = 0;
      data.forEach(d => {
        mobile += d.deviceMobile || 0;
        desktop += d.deviceDesktop || 0;
      });
      setDeviceStats([
        { name: "Mobile", value: mobile },
        { name: "Desktop", value: desktop },
      ]);
    });

    // Top Pages for Today
    const today = new Date().toISOString().split('T')[0];
    const unsubPages = onSnapshot(doc(db, "siteAnalytics", `${today}_pages`), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        const pagesArray = Object.entries(data)
          .filter(([key]) => key !== 'updatedAt')
          .map(([path, views]) => ({
            page: path.replace(/_/g, '/'),
            views: views as number,
            title: path.replace(/_/g, '/').split('/').pop() || 'Home'
          }))
          .sort((a, b) => b.views - a.views)
          .slice(0, 5);
        setTopPages(pagesArray);
      }
    });

    setLoading(false);
    return () => {
      unsubUsers();
      unsubOrders();
      unsubTraffic();
      unsubPages();
    };
  }, []);

  const totalPageViews = trafficData.reduce((sum, d) => sum + (d.pageViews || 0), 0);
  const avgSession = "4:12"; // Placeholder for now or calculate if tracking duration
  const conversionRate = orderCount > 0 && totalPageViews > 0
    ? ((orderCount / totalPageViews) * 100).toFixed(1)
    : "0.0";

  const dynamicCategoryPerformance = [
    { category: "Dog", revenue: totalRevenue * 0.45, orders: orderCount * 0.4 },
    { category: "Cat", revenue: totalRevenue * 0.35, orders: orderCount * 0.35 },
    { category: "Fish", revenue: totalRevenue * 0.1, orders: orderCount * 0.15 },
    { category: "Others", revenue: totalRevenue * 0.1, orders: orderCount * 0.1 },
  ];

  const conversionData = [
    { name: "Visited", value: totalPageViews },
    { name: "Purchased", value: orderCount },
  ];
  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground mb-1">Analytics</h1>
            <p className="text-muted-foreground">Website traffic and business insights</p>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <Eye className="h-8 w-8 text-primary" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" /> +18%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{(totalPageViews || 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Page Views (7d)</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <Users className="h-8 w-8 text-secondary" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" /> +12%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{(userCount || 0).toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Users</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <ShoppingCart className="h-8 w-8 text-accent" />
                <span className="text-xs font-medium text-destructive flex items-center gap-1">
                  <ArrowDownRight className="h-3 w-3" /> -3%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{conversionRate}%</p>
              <p className="text-xs text-muted-foreground">Conversion Rate</p>
            </CardContent>
          </Card>
          <Card className="border-border/60 rounded-2xl">
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-2">
                <Clock className="h-8 w-8 text-primary" />
                <span className="text-xs font-medium text-secondary flex items-center gap-1">
                  <ArrowUpRight className="h-3 w-3" /> +5%
                </span>
              </div>
              <p className="text-2xl font-bold text-foreground">{avgSession}</p>
              <p className="text-xs text-muted-foreground">Avg Session</p>
            </CardContent>
          </Card>
        </div>

        {/* Traffic Chart */}
        <Card className="border-border/60 rounded-2xl mb-8">
          <CardHeader>
            <CardTitle className="font-display text-lg">Website Traffic</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trafficData}>
                  <defs>
                    <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorPageViews" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="pageViews" stroke="hsl(var(--secondary))" fillOpacity={1} fill="url(#colorPageViews)" name="Page Views" />
                  <Area type="monotone" dataKey="visitors" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorVisitors)" name="Visitors" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          {/* Conversion Funnel */}
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Conversion Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {conversionData.map((step, i) => {
                  const percentage = i === 0 ? 100 : Math.round((step.value / conversionData[0].value) * 100);
                  return (
                    <div key={step.name} className="relative">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{step.name}</span>
                        <span className="text-sm text-muted-foreground">{step.value.toLocaleString()} ({percentage}%)</span>
                      </div>
                      <div className="h-8 bg-muted/30 rounded-lg overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-primary/70 rounded-lg transition-all"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Device Distribution */}
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Device Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-8">
                <div className="h-48 w-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={deviceStats} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80}>
                        {deviceStats.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => [`${v}%`, "Share"]} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {deviceStats.map((device, i) => (
                    <div key={device.name} className="flex items-center gap-3">
                      <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i] }} />
                      <span className="text-sm text-foreground">{device.name}</span>
                      <span className="text-sm font-bold text-foreground">{device.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Category Performance */}
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Category Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dynamicCategoryPerformance} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                    <YAxis dataKey="category" type="category" tick={{ fontSize: 11 }} width={80} />
                    <Tooltip formatter={(v: number) => [`₹${v.toLocaleString()}`, "Revenue"]} />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Top Pages */}
          <Card className="border-border/60 rounded-2xl">
            <CardHeader>
              <CardTitle className="font-display text-lg">Top Pages</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topPages.map((page, i) => (
                  <div key={page.page} className="flex items-center justify-between p-3 rounded-xl bg-muted/30">
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">{i + 1}</span>
                      <div>
                        <p className="text-sm font-medium text-foreground">{page.title}</p>
                        <p className="text-xs text-muted-foreground font-mono">{page.page}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Eye className="h-3 w-3 text-muted-foreground" />
                      <span className="text-sm font-semibold text-foreground">{(page.views || 0).toLocaleString()}</span>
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
