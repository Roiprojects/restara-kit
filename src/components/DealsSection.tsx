import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import dealsMattressImage from "@/assets/deals-mattress-banner.jpg";

interface DealSettings {
  title: string;
  discount_text: string;
  end_date: string;
  end_time: string;
  enabled: boolean;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getTimeLeft(endDate: string, endTime: string): TimeLeft | null {
  const end = new Date(`${endDate}T${endTime}`).getTime();
  const now = Date.now();
  const diff = end - now;
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const TimerBox = ({ value, label }: { value: string; label: string }) => (
  <div className="flex flex-col items-center gap-1.5">
    <div className="relative bg-destructive text-white rounded-lg w-[64px] h-[56px] flex items-center justify-center overflow-hidden shadow-lg">
      <span
        className="text-2xl font-bold tabular-nums transition-all duration-300 ease-out"
        key={value}
        style={{ animation: "ticker 0.35s ease-out" }}
      >
        {value}
      </span>
    </div>
    <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
      {label}
    </span>
  </div>
);

const DealsSection = () => {
  const { data: settings, isLoading } = useQuery({
    queryKey: ["deals_countdown"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", "deals_countdown")
        .maybeSingle();
      if (error) throw error;
      if (!data) return null;
      return data.setting_value as unknown as DealSettings;
    },
    refetchInterval: 30000, // re-check every 30s for admin changes
  });

  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);

  const endDate = settings?.end_date;
  const endTime = settings?.end_time || "23:59";
  const enabled = settings?.enabled;

  useEffect(() => {
    if (!endDate || !enabled) {
      setTimeLeft(null);
      return;
    }

    const tick = () => setTimeLeft(getTimeLeft(endDate, endTime));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endDate, endTime, enabled]);

  // Don't render if loading, disabled, no settings, or expired
  if (isLoading || !settings || !enabled || !timeLeft) return null;

  return (
    <section className="container mx-auto px-4 py-16">
      <style>{`
        @keyframes ticker {
          0% { transform: translateY(-100%); opacity: 0; }
          60% { transform: translateY(6%); opacity: 1; }
          100% { transform: translateY(0); }
        }
      `}</style>

      <div className="text-center mb-8">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          {settings.title}
        </h2>
        <p className="text-muted-foreground mb-8">{settings.discount_text}</p>

        {/* Countdown Timer */}
        <div className="flex justify-center gap-3 sm:gap-5">
          <TimerBox value={String(timeLeft.days)} label="Days" />
          <TimerBox value={String(timeLeft.hours).padStart(2, "0")} label="Hrs" />
          <TimerBox value={String(timeLeft.minutes).padStart(2, "0")} label="Min" />
          <TimerBox value={String(timeLeft.seconds).padStart(2, "0")} label="Sec" />
        </div>
      </div>

      {/* Deal banner */}
      <div className="grid md:grid-cols-2 bg-gradient-to-r from-pink-400 to-pink-500 rounded-lg overflow-hidden mb-12">
        <div className="p-12 flex flex-col justify-center text-white">
          <p className="text-lg mb-2">Get up to</p>
          <h3 className="text-5xl font-bold mb-6">₹20,000 OFF MATTRESSES</h3>
          <Button className="bg-white hover:bg-gray-100 text-foreground w-fit px-8">
            SHOP NOW
          </Button>
        </div>
        <div className="min-h-[300px] overflow-hidden">
          <img
            src={dealsMattressImage}
            alt="Premium Mattress Deal"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    </section>
  );
};

export default DealsSection;
