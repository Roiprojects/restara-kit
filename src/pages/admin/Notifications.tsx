import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Plus, Send, Bell } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  send_email: boolean;
  send_sms: boolean;
  sent_at: string | null;
  created_at: string;
}

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "promotional",
    send_email: false,
    send_sms: false,
    target_type: "all",
  });

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const { data, error } = await supabase
        .from("notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      setNotifications(data || []);
    } catch (error) {
      console.error("Error loading notifications:", error);
      toast.error("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      let userIds: string[] = [];

      // Get target users based on selection
      if (formData.target_type === "all") {
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id");
        userIds = profiles?.map(p => p.id) || [];
      } else if (formData.target_type === "customers") {
        const { data: orders } = await supabase
          .from("orders")
          .select("user_id");
        const uniqueUserIds = new Set(orders?.map(o => o.user_id).filter(Boolean));
        userIds = Array.from(uniqueUserIds) as string[];
      }

      // Create notification for each user
      if (userIds.length > 0) {
        const notificationsToCreate = userIds.map(userId => ({
          user_id: userId,
          title: formData.title,
          message: formData.message,
          type: formData.type,
          send_email: formData.send_email,
          send_sms: formData.send_sms,
          sent_at: new Date().toISOString(),
        }));

        const { error } = await supabase
          .from("notifications")
          .insert(notificationsToCreate);

        if (error) throw error;
        toast.success(`Notification sent to ${userIds.length} users`);
      } else {
        // General notification (no specific user)
        const { error } = await supabase
          .from("notifications")
          .insert([{
            user_id: null,
            title: formData.title,
            message: formData.message,
            type: formData.type,
            send_email: formData.send_email,
            send_sms: formData.send_sms,
            sent_at: new Date().toISOString(),
          }]);

        if (error) throw error;
        toast.success("Notification created successfully");
      }

      setDialogOpen(false);
      setFormData({
        title: "",
        message: "",
        type: "promotional",
        send_email: false,
        send_sms: false,
        target_type: "all",
      });
      loadNotifications();
    } catch (error: any) {
      console.error("Error sending notification:", error);
      toast.error(error.message || "Failed to send notification");
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Notification Center</h2>
          <p className="text-muted-foreground">Send notifications to users via in-app, email, or SMS</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Send Notification
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send New Notification</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  rows={4}
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Type</Label>
                <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="promotional">Promotional</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                    <SelectItem value="order_status">Order Status</SelectItem>
                    <SelectItem value="stock_alert">Stock Alert</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="target">Target Audience</Label>
                <Select value={formData.target_type} onValueChange={(value) => setFormData({ ...formData, target_type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Users</SelectItem>
                    <SelectItem value="customers">All Customers</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Delivery Methods</Label>
                <div className="flex items-center gap-2">
                  <Switch
                    id="send_email"
                    checked={formData.send_email}
                    onCheckedChange={(checked) => setFormData({ ...formData, send_email: checked })}
                  />
                  <Label htmlFor="send_email">Send Email</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="send_sms"
                    checked={formData.send_sms}
                    onCheckedChange={(checked) => setFormData({ ...formData, send_sms: checked })}
                  />
                  <Label htmlFor="send_sms">Send SMS</Label>
                </div>
                <p className="text-xs text-muted-foreground">Note: Email and SMS delivery requires configuration</p>
              </div>
              <Button type="submit" className="w-full">
                <Send className="h-4 w-4 mr-2" />
                Send Notification
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {notifications.map((notification) => (
          <Card key={notification.id}>
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Bell className="h-4 w-4 text-primary" />
                    <h3 className="font-medium">{notification.title}</h3>
                    <Badge variant="outline" className="capitalize">{notification.type.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
                  <div className="flex items-center gap-2">
                    {notification.send_email && <Badge variant="secondary">Email</Badge>}
                    {notification.send_sms && <Badge variant="secondary">SMS</Badge>}
                    <span className="text-xs text-muted-foreground">
                      {notification.sent_at ? `Sent: ${new Date(notification.sent_at).toLocaleString()}` : `Created: ${new Date(notification.created_at).toLocaleString()}`}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

        {notifications.length === 0 && (
          <Card>
            <CardContent className="py-8 text-center">
              <p className="text-muted-foreground">No notifications sent yet</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Notifications;