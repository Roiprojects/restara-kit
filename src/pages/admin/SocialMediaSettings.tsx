import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Facebook, Instagram, Twitter, Linkedin, Youtube, MessageCircle } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface SocialPlatform {
  url: string;
  enabled: boolean;
  show_header: boolean;
  show_footer: boolean;
  number?: string;
}

interface SocialMediaLinks {
  facebook: SocialPlatform;
  instagram: SocialPlatform;
  twitter: SocialPlatform;
  linkedin: SocialPlatform;
  youtube: SocialPlatform;
  whatsapp: SocialPlatform;
}

const defaultSocialLinks: SocialMediaLinks = {
  facebook: { url: "", enabled: false, show_header: false, show_footer: false },
  instagram: { url: "", enabled: false, show_header: false, show_footer: false },
  twitter: { url: "", enabled: false, show_header: false, show_footer: false },
  linkedin: { url: "", enabled: false, show_header: false, show_footer: false },
  youtube: { url: "", enabled: false, show_header: false, show_footer: false },
  whatsapp: { number: "", url: "", enabled: false, show_header: false, show_footer: false },
};

const SocialMediaSettings = () => {
  const [socialLinks, setSocialLinks] = useState<SocialMediaLinks>(defaultSocialLinks);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .select("*")
        .eq("setting_key", "social_media_links")
        .single();

      if (error) throw error;

      if (data && data.setting_value) {
        setSocialLinks({ ...defaultSocialLinks, ...(data.setting_value as any) });
      }
    } catch (error) {
      console.error("Error loading settings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      const { error } = await supabase
        .from("site_settings")
        .upsert({
          setting_key: "social_media_links",
          setting_value: socialLinks as any,
          category: "social",
          updated_by: user?.id,
        }, {
          onConflict: 'setting_key'
        });

      if (error) throw error;

      toast({
        title: "Settings saved",
        description: "Social media settings have been updated successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const updatePlatform = (platform: keyof SocialMediaLinks, field: keyof SocialPlatform, value: any) => {
    setSocialLinks((prev) => ({
      ...prev,
      [platform]: {
        ...prev[platform],
        [field]: value,
      },
    }));
  };

  const platforms = [
    { key: "facebook", name: "Facebook", icon: Facebook, urlPlaceholder: "https://facebook.com/yourpage" },
    { key: "instagram", name: "Instagram", icon: Instagram, urlPlaceholder: "https://instagram.com/yourpage" },
    { key: "twitter", name: "Twitter/X", icon: Twitter, urlPlaceholder: "https://twitter.com/yourpage" },
    { key: "linkedin", name: "LinkedIn", icon: Linkedin, urlPlaceholder: "https://linkedin.com/company/yourcompany" },
    { key: "youtube", name: "YouTube", icon: Youtube, urlPlaceholder: "https://youtube.com/@yourchannel" },
    { key: "whatsapp", name: "WhatsApp", icon: MessageCircle, urlPlaceholder: "+919876543210" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Social Media Settings</h1>
        <p className="text-muted-foreground">
          Manage your social media links and their visibility across the website
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Social Media Platforms</CardTitle>
          <CardDescription>
            Configure your social media profiles and choose where to display them
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {platforms.map(({ key, name, icon: Icon, urlPlaceholder }) => (
            <div key={key} className="space-y-4 p-4 border rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Icon className="h-5 w-5 text-primary" />
                  <h3 className="font-semibold">{name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Label htmlFor={`${key}-enabled`} className="text-sm">Enabled</Label>
                  <Switch
                    id={`${key}-enabled`}
                    checked={socialLinks[key as keyof SocialMediaLinks].enabled}
                    onCheckedChange={(checked) =>
                      updatePlatform(key as keyof SocialMediaLinks, "enabled", checked)
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`${key}-url`}>
                  {key === "whatsapp" ? "Phone Number" : "Profile URL"}
                </Label>
                <Input
                  id={`${key}-url`}
                  type="text"
                  placeholder={urlPlaceholder}
                  value={key === "whatsapp" ? socialLinks[key].number || "" : socialLinks[key].url}
                  onChange={(e) =>
                    updatePlatform(
                      key as keyof SocialMediaLinks,
                      key === "whatsapp" ? "number" : "url",
                      e.target.value
                    )
                  }
                  disabled={!socialLinks[key as keyof SocialMediaLinks].enabled}
                />
              </div>

              <div className="flex gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    id={`${key}-header`}
                    checked={socialLinks[key as keyof SocialMediaLinks].show_header}
                    onCheckedChange={(checked) =>
                      updatePlatform(key as keyof SocialMediaLinks, "show_header", checked)
                    }
                    disabled={!socialLinks[key as keyof SocialMediaLinks].enabled}
                  />
                  <Label htmlFor={`${key}-header`} className="text-sm">Show in Header</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id={`${key}-footer`}
                    checked={socialLinks[key as keyof SocialMediaLinks].show_footer}
                    onCheckedChange={(checked) =>
                      updatePlatform(key as keyof SocialMediaLinks, "show_footer", checked)
                    }
                    disabled={!socialLinks[key as keyof SocialMediaLinks].enabled}
                  />
                  <Label htmlFor={`${key}-footer`} className="text-sm">Show in Footer</Label>
                </div>
              </div>

              <Separator />
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving}>
          {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save Changes
        </Button>
      </div>
    </div>
  );
};

export default SocialMediaSettings;
