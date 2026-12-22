import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Search, Package, FileText, Truck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import ShippingDialog from "@/components/admin/ShippingDialog";

const OrderManagement = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [gstFilter, setGstFilter] = useState("all");
  const [shippingDialogOpen, setShippingDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const { toast } = useToast();
  const navigate = useNavigate();


  useEffect(() => {
    loadOrders();
  }, [statusFilter, gstFilter]);

  const loadOrders = async () => {
    try {
      let query = supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (statusFilter !== "all") {
        query = query.eq("status", statusFilter);
      }

      if (gstFilter === "gst") {
        query = query.eq("is_gst_invoice", true);
      } else if (gstFilter === "non-gst") {
        query = query.eq("is_gst_invoice", false);
      }

      const { data, error } = await query;

      if (error) throw error;
      setOrders(data || []);
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const updateData: any = { status: newStatus };
      
      // Auto-set actual delivery date when marked as delivered
      if (newStatus === "delivered") {
        updateData.actual_delivery_date = new Date().toISOString().split('T')[0];
      }

      const { error } = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", orderId);

      if (error) throw error;

      toast({ title: "Order status updated successfully" });
      
      // Trigger notification (will be handled by database trigger in future)
      await createNotification(orderId, newStatus);
      
      loadOrders();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const createNotification = async (orderId: string, status: string) => {
    try {
      const order = orders.find(o => o.id === orderId);
      if (!order) return;

      const orderNum = order.order_number;
      const trackingId = order.tracking_id || 'N/A';

      const statusMessages: Record<string, string> = {
        confirmed: `Thank you for shopping with Restara Mattress. Your order ${orderNum} has been successfully placed. We will notify you once your order is dispatched.`,
        pending: `Thank you for shopping with Restara Mattress. Your order ${orderNum} has been successfully placed. We will notify you once your order is dispatched.`,
        processing: `Your Restara Mattress order ${orderNum} is being processed. We will notify you once your order is dispatched.`,
        shipped: `Good news! Your Restara Mattress order ${orderNum} has been dispatched. Tracking ID: ${trackingId}. You can track your order for delivery updates.`,
        delivered: `Your Restara Mattress order ${orderNum} has been delivered successfully. We hope you enjoy a comfortable sleep experience with us.`,
        cancelled: `Your Restara Mattress order ${orderNum} has been cancelled. If you have any questions, please contact our support team.`,
      };

      await supabase.from("notifications").insert({
        user_id: order.user_id,
        type: "order_update",
        title: `Order ${orderNum} - ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: statusMessages[status] || `Order ${orderNum} status updated to ${status}`,
        related_order_id: orderId,
        send_email: true,
        send_sms: status === "shipped" || status === "delivered" || status === "confirmed",
      });

      // Send DLT-approved SMS via Nettyfish for confirmed/delivered statuses
      const phone = order.phone;
      if (phone) {
        if (status === "confirmed") {
          await supabase.functions.invoke("send-sms", {
            body: { to: phone, template: "order_confirmation", variable: orderNum },
          });
        } else if (status === "delivered") {
          await supabase.functions.invoke("send-sms", {
            body: { to: phone, template: "delivery", variable: orderNum },
          });
        }
      }
    } catch (error) {
      console.error("Error creating notification:", error);
    }
  };

  const handleShippingUpdate = async (shippingData: any) => {
    try {
      const { error } = await supabase
        .from("orders")
        .update(shippingData)
        .eq("id", selectedOrder.id);

      if (error) throw error;

      toast({ title: "Shipping details updated successfully" });
      setShippingDialogOpen(false);
      setSelectedOrder(null);
      loadOrders();
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const openShippingDialog = (order: any) => {
    setSelectedOrder(order);
    setShippingDialogOpen(true);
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

  const filteredOrders = orders.filter((order) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      order.order_number.toLowerCase().includes(searchLower) ||
      order.email.toLowerCase().includes(searchLower) ||
      order.phone.includes(searchTerm)
    );
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Order Management</h1>
        <p className="text-muted-foreground mt-1">Track and manage customer orders</p>
      </div>

      {/* Filters */}
      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search by order number, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Orders</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipped">Shipped</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={gstFilter} onValueChange={setGstFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by GST" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Invoices</SelectItem>
            <SelectItem value="gst">GST Invoices</SelectItem>
            <SelectItem value="non-gst">Regular Invoices</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.map((order) => (
          <Card key={order.id} className="p-4 sm:p-6 overflow-hidden">
            <div className="flex flex-wrap justify-between items-start gap-3 mb-4">
              <div className="min-w-0">
                <p className="font-semibold text-base sm:text-lg break-all">{order.order_number}</p>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {format(new Date(order.created_at), "PPP")}
                </p>
              </div>
              <Badge className={`${getStatusColor(order.status)} shrink-0`}>
                {order.status}
              </Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-3 mb-4">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">Email</p>
                <p className="font-medium text-sm break-all leading-snug">{order.email}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">Phone</p>
                <p className="font-medium text-sm break-all leading-snug">{order.phone}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">Payment</p>
                <p className="font-medium text-sm uppercase">{order.payment_method}</p>
              </div>
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground mb-0.5">Total</p>
                <p className="font-medium text-sm">₹{order.total_amount.toLocaleString()}</p>
              </div>
            </div>

            {order.is_gst_invoice && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <Badge variant="secondary" className="mb-2">GST Invoice</Badge>
                <p className="text-sm"><span className="font-semibold">Company:</span> {order.gst_company_name}</p>
                <p className="text-sm"><span className="font-semibold">GSTIN:</span> {order.gst_number}</p>
                <p className="text-sm"><span className="font-semibold">Subtotal:</span> ₹{(order.subtotal || 0).toLocaleString()}</p>
                <p className="text-sm"><span className="font-semibold">GST (18%):</span> ₹{(order.gst_amount || 0).toLocaleString()}</p>
              </div>
            )}

            {order.tracking_number && (
              <div className="mb-4 p-3 bg-muted rounded-lg">
                <div className="flex items-center gap-2 text-sm">
                  <Truck className="h-4 w-4" />
                  <span className="font-medium">Tracking:</span>
                  <span>{order.tracking_number}</span>
                  <span className="text-muted-foreground">via {order.courier_partner}</span>
                </div>
                {order.expected_delivery_date && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Expected delivery: {format(new Date(order.expected_delivery_date), "PPP")}
                  </p>
                )}
              </div>
            )}

            <div className="flex gap-2">
              <Select
                value={order.status}
                onValueChange={(value) => updateOrderStatus(order.id, value)}
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="processing">Processing</SelectItem>
                  <SelectItem value="shipped">Shipped</SelectItem>
                  <SelectItem value="delivered">Delivered</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                onClick={() => openShippingDialog(order)}
              >
                <Package className="h-4 w-4 mr-2" />
                Shipping
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/admin/orders/${order.id}`)}
              >
                <FileText className="h-4 w-4 mr-2" />
                Details
              </Button>
            </div>
          </Card>
        ))}

        {filteredOrders.length === 0 && (
          <Card className="p-12 text-center">
            <p className="text-muted-foreground">No orders found.</p>
          </Card>
        )}
      </div>

      <ShippingDialog
        open={shippingDialogOpen}
        onOpenChange={setShippingDialogOpen}
        order={selectedOrder}
        onUpdate={handleShippingUpdate}
      />
    </div>
  );
};

export default OrderManagement;
