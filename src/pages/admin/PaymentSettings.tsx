import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePaymentSettings } from "@/hooks/usePaymentSettings";
import { useQueryClient } from "@tanstack/react-query";
import { Save, Loader2, Eye, EyeOff, CreditCard, Truck } from "lucide-react";

export default function PaymentSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: settings, isLoading } = usePaymentSettings();
  const [saving, setSaving] = useState(false);
  const [showKeyId, setShowKeyId] = useState(false);

  const [form, setForm] = useState({
    razorpay_key_id: '',
    razorpay_enabled: false,
    cod_enabled: true,
    company_name: 'Restara',
    theme_color: '#528d3e',
  });

  useEffect(() => {
    if (settings) {
      setForm({
        razorpay_key_id: settings.razorpay_key_id || '',
        razorpay_enabled: settings.razorpay_enabled ?? false,
        cod_enabled: settings.cod_enabled ?? true,
        company_name: settings.company_name || 'Restara',
        theme_color: settings.theme_color || '#528d3e',
      });
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: existing } = await supabase
        .from('site_settings')
        .select('id')
        .eq('setting_key', 'payment_settings')
        .maybeSingle();

      const settingValue = { ...form };

      if (existing) {
        await supabase
          .from('site_settings')
          .update({ setting_value: settingValue as any, updated_at: new Date().toISOString() })
          .eq('setting_key', 'payment_settings');
      } else {
        await supabase
          .from('site_settings')
          .insert({ setting_key: 'payment_settings', setting_value: settingValue as any });
      }

      queryClient.invalidateQueries({ queryKey: ['payment-settings'] });
      toast({ title: "Saved", description: "Payment settings updated successfully." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment Settings</h1>
        <p className="text-muted-foreground">Configure payment methods for your store</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Razorpay Payment Gateway
          </CardTitle>
          <CardDescription>Accept online payments via Razorpay (UPI, Cards, Net Banking, Wallets)</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="razorpay-enabled">Enable Razorpay</Label>
            <Switch
              id="razorpay-enabled"
              checked={form.razorpay_enabled}
              onCheckedChange={(checked) => setForm({ ...form, razorpay_enabled: checked })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="razorpay-key">Razorpay Key ID (Publishable)</Label>
            <div className="relative">
              <Input
                id="razorpay-key"
                type={showKeyId ? "text" : "password"}
                placeholder="rzp_live_xxxxxxxxxxxxx"
                value={form.razorpay_key_id}
                onChange={(e) => setForm({ ...form, razorpay_key_id: e.target.value })}
              />
              <Button
                variant="ghost"
                size="icon"
                type="button"
                className="absolute right-0 top-0"
                onClick={() => setShowKeyId(!showKeyId)}
              >
                {showKeyId ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              This is the publishable key starting with <code>rzp_live_</code> or <code>rzp_test_</code>
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="company-name">Company Name (shown on Razorpay popup)</Label>
            <Input
              id="company-name"
              value={form.company_name}
              onChange={(e) => setForm({ ...form, company_name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="theme-color">Theme Color</Label>
            <div className="flex gap-2 items-center">
              <Input
                id="theme-color"
                type="color"
                value={form.theme_color}
                onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                className="w-16 h-10 p-1"
              />
              <Input
                value={form.theme_color}
                onChange={(e) => setForm({ ...form, theme_color: e.target.value })}
                className="flex-1"
                placeholder="#528d3e"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Cash on Delivery
          </CardTitle>
          <CardDescription>Allow customers to pay when the order is delivered</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <Label htmlFor="cod-enabled">Enable Cash on Delivery</Label>
            <Switch
              id="cod-enabled"
              checked={form.cod_enabled}
              onCheckedChange={(checked) => setForm({ ...form, cod_enabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} size="lg" disabled={saving}>
          {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
          Save Payment Settings
        </Button>
      </div>
    </div>
  );
}
