import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Mail, Phone, Calendar, MapPin, Heart, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  created_at: string;
}

interface Address {
  id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
}

interface WishlistItem {
  id: string;
  product_id: string;
  products: {
    name: string;
    price: number;
    images: string[];
  };
}

interface Order {
  id: string;
  order_number: string;
  created_at: string;
  status: string;
  total_amount: number;
}

const UserDetail = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    try {
      // Load profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();
      setProfile(profileData);

      // Load addresses
      const { data: addressData } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", userId)
        .order("is_default", { ascending: false });
      setAddresses(addressData || []);

      // Load wishlist
      const { data: wishlistData } = await supabase
        .from("wishlists")
        .select("*, products(name, price, images)")
        .eq("user_id", userId);
      setWishlist(wishlistData || []);

      // Load orders
      const { data: ordersData } = await supabase
        .from("orders")
        .select("id, order_number, created_at, status, total_amount")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      setOrders(ordersData || []);
    } catch (error) {
      console.error("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: "bg-yellow-500",
      confirmed: "bg-blue-500",
      processing: "bg-purple-500",
      shipped: "bg-indigo-500",
      delivered: "bg-green-500",
      cancelled: "bg-red-500",
    };
    return colors[status] || "bg-gray-500";
  };

  const totalSpent = orders.reduce((sum, order) => sum + Number(order.total_amount), 0);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!profile) {
    return <div>User not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" onClick={() => navigate("/admin/users")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Users
        </Button>
      </div>

      {/* User Profile */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold mb-4">User Profile</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">Email:</span>
              <span>{profile.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">Phone:</span>
              <span>{profile.phone || "N/A"}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">Joined:</span>
              <span>{new Date(profile.created_at).toLocaleDateString()}</span>
            </div>
          </div>
          <div className="space-y-3">
            <div>
              <span className="font-semibold">Total Orders:</span>
              <span className="ml-2">{orders.length}</span>
            </div>
            <div>
              <span className="font-semibold">Total Spent:</span>
              <span className="ml-2">₹{totalSpent.toLocaleString()}</span>
            </div>
            <div>
              <span className="font-semibold">Wishlist Items:</span>
              <span className="ml-2">{wishlist.length}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Saved Addresses */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Saved Addresses ({addresses.length})
        </h2>
        {addresses.length === 0 ? (
          <p className="text-muted-foreground">No saved addresses</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {addresses.map((addr) => (
              <div key={addr.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-semibold">{addr.full_name}</h4>
                  {addr.is_default && (
                    <Badge variant="secondary">Default</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {addr.address_line1}
                  {addr.address_line2 && `, ${addr.address_line2}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {addr.city}, {addr.state} - {addr.pincode}
                </p>
                <p className="text-sm mt-2">{addr.phone}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Wishlist */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Wishlist ({wishlist.length})
        </h2>
        {wishlist.length === 0 ? (
          <p className="text-muted-foreground">No items in wishlist</p>
        ) : (
          <div className="grid md:grid-cols-3 gap-4">
            {wishlist.map((item) => (
              <div key={item.id} className="border rounded-lg p-4">
                {item.products.images?.[0] && (
                  <img
                    src={item.products.images[0]}
                    alt={item.products.name}
                    className="w-full h-32 object-cover rounded mb-2"
                  />
                )}
                <h4 className="font-semibold text-sm">{item.products.name}</h4>
                <p className="text-primary font-bold">
                  ₹{item.products.price.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Order History */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Package className="h-5 w-5" />
          Order History ({orders.length})
        </h2>
        {orders.length === 0 ? (
          <p className="text-muted-foreground">No orders placed</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="border rounded-lg p-4 flex items-center justify-between hover:bg-accent cursor-pointer"
                onClick={() => navigate(`/admin/orders/${order.id}`)}
              >
                <div className="space-y-1">
                  <p className="font-semibold">{order.order_number}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <Badge className={getStatusColor(order.status)}>
                    {order.status}
                  </Badge>
                  <p className="font-bold">₹{Number(order.total_amount).toLocaleString()}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default UserDetail;
