import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, Users, AlertCircle, TrendingUp, DollarSign } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  newEnquiries: number;
  lowStockProducts: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    newEnquiries: 0,
    lowStockProducts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardStats();
  }, []);

  const loadDashboardStats = async () => {
    try {
      const [productsResult, ordersResult, enquiriesResult] = await Promise.all([
        supabase.from("products").select("*", { count: "exact" }),
        supabase.from("orders").select("total_amount, status", { count: "exact" }),
        supabase.from("enquiries").select("*", { count: "exact" }).eq("status", "new"),
      ]);

      const totalRevenue = ordersResult.data?.reduce((sum, order) => 
        sum + (Number(order.total_amount) || 0), 0
      ) || 0;

      const pendingOrders = ordersResult.data?.filter(o => o.status === "pending").length || 0;

      setStats({
        totalProducts: productsResult.count || 0,
        totalOrders: ordersResult.count || 0,
        pendingOrders,
        totalRevenue,
        newEnquiries: enquiriesResult.count || 0,
        lowStockProducts: 0, // TODO: Implement low stock check
      });
    } catch (error) {
      console.error("Error loading dashboard stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    { title: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign,
      iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400" },
    { title: "Total Orders", value: stats.totalOrders, icon: ShoppingCart,
      iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400" },
    { title: "Pending Orders", value: stats.pendingOrders, icon: AlertCircle,
      iconBg: "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400" },
    { title: "Total Products", value: stats.totalProducts, icon: Package,
      iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400" },
    { title: "New Enquiries", value: stats.newEnquiries, icon: Users,
      iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-500/15 dark:text-orange-400" },
    { title: "Low Stock", value: stats.lowStockProducts, icon: TrendingUp,
      iconBg: "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="rounded-xl">
            <CardHeader>
              <Skeleton className="h-4 w-32" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-20" />
            </CardContent>
          </Card>
        ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Welcome to your admin dashboard</p>
      </div>

      <div className="grid gap-4 sm:gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((stat) => (
          <Card
            key={stat.title}
            className="rounded-xl border-border/60 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 h-full"
          >
            <CardHeader className="flex flex-row items-center justify-between gap-3 pb-2 space-y-0">
              <CardTitle className="text-xs sm:text-sm font-medium text-muted-foreground truncate">
                {stat.title}
              </CardTitle>
              <span className={`shrink-0 inline-flex h-9 w-9 items-center justify-center rounded-lg ${stat.iconBg}`}>
                <stat.icon className="h-4 w-4" />
              </span>
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight break-words">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
        <Card className="rounded-xl border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">No recent activity</p>
          </CardContent>
        </Card>

        <Card className="rounded-xl border-border/60 shadow-sm">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-sm text-muted-foreground">
              Use the sidebar to manage products, orders, enquiries, and more.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;