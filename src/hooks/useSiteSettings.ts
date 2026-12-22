import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export function useSiteSettings(settingKey?: string) {
  return useQuery({
    queryKey: ['site-settings', settingKey],
    queryFn: async () => {
      if (settingKey) {
        const { data, error } = await supabase
          .from('site_settings')
          .select('*')
          .eq('setting_key', settingKey)
          .maybeSingle();
        
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('site_settings')
          .select('*');
        
        if (error) throw error;
        return data;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });
}

export function useSocialMedia() {
  const { data, isLoading } = useSiteSettings('social_media_links');
  
  const socialMedia = (data && typeof data === 'object' && 'setting_value' in data ? data.setting_value : {}) as any;
  
  const getEnabledLinks = (location: 'header' | 'footer') => {
    const links: Array<{ platform: string; url: string; number?: string }> = [];
    
    if (socialMedia && typeof socialMedia === 'object') {
      Object.entries(socialMedia).forEach(([platform, config]: [string, any]) => {
        if (config?.enabled && config[`show_${location}`]) {
          links.push({
            platform,
            url: config.url || '',
            number: config.number,
          });
        }
      });
    }
    
    return links;
  };
  
  return {
    headerLinks: getEnabledLinks('header'),
    footerLinks: getEnabledLinks('footer'),
    isLoading,
  };
}

export function useContactInfo(location: 'header' | 'footer') {
  const { data, isLoading } = useSiteSettings(`contact_${location}`);
  
  return {
    contactInfo: (data && typeof data === 'object' && 'setting_value' in data ? data.setting_value : {}) as any,
    isLoading,
  };
}
