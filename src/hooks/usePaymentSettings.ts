import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface PaymentSettings {
  razorpay_key_id: string;
  razorpay_enabled: boolean;
  cod_enabled: boolean;
  company_name: string;
  theme_color: string;
}

const defaultSettings: PaymentSettings = {
  razorpay_key_id: '',
  razorpay_enabled: false,
  cod_enabled: true,
  company_name: 'Restara',
  theme_color: '#528d3e',
};

export function usePaymentSettings() {
  return useQuery({
    queryKey: ['payment-settings'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('setting_value')
        .eq('setting_key', 'payment_settings')
        .maybeSingle();

      if (error) throw error;
      if (!data?.setting_value) return defaultSettings;
      return { ...defaultSettings, ...(data.setting_value as object) } as PaymentSettings;
    },
    staleTime: 5 * 60 * 1000,
  });
}
