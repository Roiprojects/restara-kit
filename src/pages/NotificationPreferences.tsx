import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import BackButton from "@/components/BackButton";

interface Preferences {
  order_confirmed: boolean;
  order_dispatched: boolean;
  order_delivered: boolean;
  order_cancelled: boolean;
  enquiry_response: boolean;
  promotional_email: boolean;
  promotional_sms: boolean;
}

export default function NotificationPreferences() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useState<Preferences>({
    order_confirmed: true,
    order_dispatched: true,
    order_delivered: true,
    order_cancelled: true,
    enquiry_response: true,
    promotional_email: true,
    promotional_sms: false,
  });

  useEffect(() => {
    loadPreferences();
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('notification_preferences')
      .select('*')
      .eq('user_id', user.id)
      .single();

    if (data) {
      setPreferences({
        order_confirmed: data.order_confirmed,
        order_dispatched: data.order_dispatched,
        order_delivered: data.order_delivered,
        order_cancelled: data.order_cancelled,
        enquiry_response: data.enquiry_response,
        promotional_email: data.promotional_email,
        promotional_sms: data.promotional_sms,
      });
    }
    setLoading(false);
  };

  const updatePreference = async (key: keyof Preferences, value: boolean) => {
    if (!user) return;

    setPreferences((prev) => ({ ...prev, [key]: value }));

    const { error } = await supabase
      .from('notification_preferences')
      .upsert({
        user_id: user.id,
        [key]: value,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update preferences",
        variant: "destructive",
      });
      setPreferences((prev) => ({ ...prev, [key]: !value }));
    } else {
      toast({
        title: "Success",
        description: "Preferences updated successfully",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <BackButton className="mb-4" />
      <h1 className="text-3xl font-bold mb-2">Notification Preferences</h1>
      <p className="text-muted-foreground mb-8">
        Manage how you receive updates about your orders and promotions
      </p>

      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>📧 Email Notifications</CardTitle>
            <CardDescription>
              Receive order updates and promotional emails
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="order_confirmed" className="flex-1 cursor-pointer">
                Order Confirmation
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when your order is confirmed
                </p>
              </Label>
              <Switch
                id="order_confirmed"
                checked={preferences.order_confirmed}
                onCheckedChange={(checked) => updatePreference('order_confirmed', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="order_dispatched" className="flex-1 cursor-pointer">
                Order Dispatched
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when your order is shipped
                </p>
              </Label>
              <Switch
                id="order_dispatched"
                checked={preferences.order_dispatched}
                onCheckedChange={(checked) => updatePreference('order_dispatched', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="order_delivered" className="flex-1 cursor-pointer">
                Order Delivered
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when your order is delivered
                </p>
              </Label>
              <Switch
                id="order_delivered"
                checked={preferences.order_delivered}
                onCheckedChange={(checked) => updatePreference('order_delivered', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="promotional_email" className="flex-1 cursor-pointer">
                Promotional Offers
                <p className="text-sm text-muted-foreground font-normal">
                  Receive exclusive deals and new product launches
                </p>
              </Label>
              <Switch
                id="promotional_email"
                checked={preferences.promotional_email}
                onCheckedChange={(checked) => updatePreference('promotional_email', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="enquiry_response" className="flex-1 cursor-pointer">
                Enquiry Responses
                <p className="text-sm text-muted-foreground font-normal">
                  Get notified when support responds to your enquiries
                </p>
              </Label>
              <Switch
                id="enquiry_response"
                checked={preferences.enquiry_response}
                onCheckedChange={(checked) => updatePreference('enquiry_response', checked)}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>📱 SMS Notifications</CardTitle>
            <CardDescription>
              Receive important order updates via SMS
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="order_dispatched_sms" className="flex-1 cursor-pointer">
                Order Dispatched (Important)
                <p className="text-sm text-muted-foreground font-normal">
                  Critical notification when your order ships
                </p>
              </Label>
              <Switch
                id="order_dispatched_sms"
                checked={preferences.order_dispatched}
                onCheckedChange={(checked) => updatePreference('order_dispatched', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="order_delivered_sms" className="flex-1 cursor-pointer">
                Order Delivered
                <p className="text-sm text-muted-foreground font-normal">
                  Know when your order has been delivered
                </p>
              </Label>
              <Switch
                id="order_delivered_sms"
                checked={preferences.order_delivered}
                onCheckedChange={(checked) => updatePreference('order_delivered', checked)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <Label htmlFor="promotional_sms" className="flex-1 cursor-pointer">
                Promotional Offers
                <p className="text-sm text-muted-foreground font-normal">
                  SMS charges may apply for promotional messages
                </p>
              </Label>
              <Switch
                id="promotional_sms"
                checked={preferences.promotional_sms}
                onCheckedChange={(checked) => updatePreference('promotional_sms', checked)}
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
