import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Package, Heart, User, MapPin, MessageSquare } from "lucide-react";
import BackButton from "@/components/BackButton";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalOrders: 0,
    activeOrders: 0,
    wishlistItems: 0,
  });
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const { data: { session: authSession } } = await supabase.auth.getSession(); const authUser = authSession?.user ?? null;
    if (!authUser) return;

    // Load profile
    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .single();

    setUser(profile);

    // Load stats
    const { data: orders } = await supabase
      .from("orders")
      .select("*", { count: "exact" })
      .eq("user_id", authUser.id);

    const { data: activeOrders } = await supabase
      .from("orders")
      .select("*", { count: "exact" })
      .eq("user_id", authUser.id)
      .in("status", ["pending", "confirmed", "processing", "shipped"]);

    const { data: wishlist } = await supabase
      .from("wishlists")
      .select("*", { count: "exact" })
      .eq("user_id", authUser.id);

    setStats({
      totalOrders: orders?.length || 0,
      activeOrders: activeOrders?.length || 0,
      wishlistItems: wishlist?.length || 0,
    });
  };

  const menuItems = [
    { icon: Package, title: "My Orders", description: "View and track your orders", link: "/dashboard/orders" },
    { icon: Heart, title: "My Wishlist", description: "View your saved items", link: "/dashboard/wishlist" },
    { icon: MessageSquare, title: "Support Tickets", description: "Get help and track tickets", link: "/dashboard/support" },
    { icon: User, title: "My Profile", description: "Edit your personal information", link: "/dashboard/profile" },
    { icon: MapPin, title: "My Addresses", description: "Manage saved addresses", link: "/dashboard/addresses" },
  ];

  // Admin menu items
  const adminMenuItems = user?.roles?.includes('admin') || user?.roles?.includes('inventory_manager') ? [
    { icon: Package, title: "Product Management", description: "Manage products and inventory", link: "/dashboard/products" },
  ] : [];

  const adminOrderItems = user?.roles?.includes('admin') ? [
    { icon: Package, title: "Order Management", description: "Manage all customer orders", link: "/dashboard/orders-admin" },
  ] : [];

  return (
    <>
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <BackButton className="mb-4" />
        <h1 className="text-3xl font-bold mb-2">Welcome, {user?.full_name || "User"}!</h1>
        <p className="text-muted-foreground mb-8">Manage your account and orders</p>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Orders</p>
                <p className="text-3xl font-bold">{stats.totalOrders}</p>
              </div>
              <Package className="h-12 w-12 text-primary opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Orders</p>
                <p className="text-3xl font-bold">{stats.activeOrders}</p>
              </div>
              <Package className="h-12 w-12 text-green-600 opacity-20" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wishlist Items</p>
                <p className="text-3xl font-bold">{stats.wishlistItems}</p>
              </div>
              <Heart className="h-12 w-12 text-destructive opacity-20" />
            </div>
          </Card>
        </div>

        {/* Menu Grid */}
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {menuItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <Link key={index} to={item.link}>
                  <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="flex items-center gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.description}</p>
                      </div>
                    </div>
                  </Card>
                </Link>
              );
            })}
          </div>

          {(adminMenuItems.length > 0 || adminOrderItems.length > 0) && (
            <>
              <div>
                <h2 className="text-2xl font-bold mb-4">Admin Panel</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[...adminMenuItems, ...adminOrderItems].map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <Link key={index} to={item.link}>
                        <Card className="p-6 hover:shadow-lg transition-shadow cursor-pointer border-primary/50">
                          <div className="flex items-center gap-4">
                            <div className="p-3 bg-primary/10 rounded-lg">
                              <Icon className="h-6 w-6 text-primary" />
                            </div>
                            <div>
                              <h3 className="font-semibold">{item.title}</h3>
                              <p className="text-sm text-muted-foreground">{item.description}</p>
                            </div>
                          </div>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Dashboard;