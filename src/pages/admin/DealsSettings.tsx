import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Timer } from "lucide-react";

interface DealSettings {
  title: string;
  discount_text: string;
  end_date: string;
  end_time: string;
  enabled: boolean;
}

const defaultSettings: DealSettings = {
  title: "Limited Time Only Deals",
  discount_text: "Get 20% OFF Accessories",
  end_date: "",
  end_time: "23:59",
  enabled: false,
};

const DealsSettings = () => {
  const [settings, setSettings] = useState<DealSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [existingId, setExistingId] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("setting_key", "deals_countdown")
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setExistingId(data.id);
        const val = data.setting_value as any;
        setSettings({
          title: val.title || defaultSettings.title,
          discount_text: val.discount_text || defaultSettings.discount_text,
          end_date: val.end_date || "",
          end_time: val.end_time || "23:59",
          enabled: val.enabled ?? false,
        });
      }
    } catch (error) {
      console.error("Error loading deal settings:", error);
      toast.error("Failed to load deal settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (settings.enabled && !settings.end_date) {
      toast.error("Please select an end date");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        setting_key: "deals_countdown",
        category: "deals",
        setting_value: settings as any,
      };

      if (existingId) {
        const { error } = await supabase
          .from("site_settings")
          .update({ setting_value: settings as any, updated_at: new Date().toISOString() })
          .eq("id", existingId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("site_settings")
          .insert(payload)
          .select()
          .single();
        if (error) throw error;
        setExistingId(data.id);
      }

      toast.success("Deal settings saved successfully");
    } catch (error) {
      console.error("Error saving deal settings:", error);
      toast.error("Failed to save deal settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-2xl font-bold">Deals Settings</h2>
        <p className="text-muted-foreground">
          Configure the homepage countdown deal section
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5" />
            Countdown Timer Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable / Disable */}
          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label className="text-base font-medium">Enable Deal</Label>
              <p className="text-sm text-muted-foreground">
                Show the countdown deal section on the homepage
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(checked) =>
                setSettings((s) => ({ ...s, enabled: checked }))
              }
            />
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="deal-title">Deal Title</Label>
            <Input
              id="deal-title"
              value={settings.title}
              onChange={(e) =>
                setSettings((s) => ({ ...s, title: e.target.value }))
              }
              placeholder="Limited Time Only Deals"
            />
          </div>

          {/* Discount Text */}
          <div className="space-y-2">
            <Label htmlFor="discount-text">Discount Text</Label>
            <Input
              id="discount-text"
              value={settings.discount_text}
              onChange={(e) =>
                setSettings((s) => ({ ...s, discount_text: e.target.value }))
              }
              placeholder="Get 20% OFF Accessories"
            />
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={settings.end_date}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, end_date: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="end-time">End Time</Label>
              <Input
                id="end-time"
                type="time"
                value={settings.end_time}
                onChange={(e) =>
                  setSettings((s) => ({ ...s, end_time: e.target.value }))
                }
              />
            </div>
          </div>

          {/* Preview */}
          {settings.enabled && settings.end_date && (
            <div className="rounded-lg bg-muted/50 p-4 space-y-1">
              <p className="text-sm font-medium">Preview</p>
              <p className="text-sm text-muted-foreground">
                Deal ends:{" "}
                <span className="font-semibold text-foreground">
                  {new Date(
                    `${settings.end_date}T${settings.end_time}`
                  ).toLocaleString()}
                </span>
              </p>
            </div>
          )}

          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Save Deal Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default DealsSettings;
