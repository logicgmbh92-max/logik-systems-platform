import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { X, Zap, TrendingUp, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'wouter';

interface UpgradePrompt {
  show: boolean;
  message?: string;
  recommendedTier?: string;
  discount?: number;
}

export function UpgradeBanner() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(0);

  // Fetch upgrade prompt from backend
  const { data: upgradePrompt } = trpc.upsell.getUpgradePrompt.useQuery(
    undefined,
    {
      enabled: !!user,
      refetchInterval: 300000, // Check every 5 minutes
      staleTime: 60000,
    }
  );

  // Initialize countdown timer for discount
  useEffect(() => {
    if (upgradePrompt?.discount && upgradePrompt.show) {
      // Set 24-hour countdown
      const savedExpiry = localStorage.getItem('upgrade_discount_expiry');
      if (savedExpiry) {
        const remaining = Math.max(0, Math.floor((parseInt(savedExpiry) - Date.now()) / 1000));
        setCountdownSeconds(remaining);
      } else {
        const expiry = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
        localStorage.setItem('upgrade_discount_expiry', expiry.toString());
        setCountdownSeconds(24 * 60 * 60);
      }
    }
  }, [upgradePrompt]);

  // Countdown timer
  useEffect(() => {
    if (countdownSeconds <= 0) return;

    const timer = setInterval(() => {
      setCountdownSeconds(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [countdownSeconds]);

  // Format countdown
  const formatCountdown = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Check if banner was dismissed recently
  useEffect(() => {
    const dismissedUntil = localStorage.getItem('upgrade_banner_dismissed');
    if (dismissedUntil && parseInt(dismissedUntil) > Date.now()) {
      setDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    // Dismiss for 24 hours
    const dismissUntil = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem('upgrade_banner_dismissed', dismissUntil.toString());
    setDismissed(true);
  };

  // Don't show if no prompt, dismissed, or user not logged in
  if (!upgradePrompt?.show || dismissed || !user) {
    return null;
  }

  const tierNames: Record<string, string> = {
    starter: 'Starter',
    professional: 'Professional',
    enterprise: 'Enterprise',
    ultimate: 'Ultimate',
  };

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white">
      {/* Animated background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yLjIgMS44LTQgNC00czQgMS44IDQgNC0xLjggNC00IDQtNC0xLjgtNC00eiIvPjwvZz48L2c+PC9zdmc+')] animate-pulse" />
      </div>

      <div className="relative container py-3 px-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Left: Message */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className="flex-shrink-0 p-2 bg-white/20 rounded-full">
              <Zap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm md:text-base truncate">
                {upgradePrompt.message || 'Maximieren Sie Ihr Potenzial!'}
              </p>
              <p className="text-xs md:text-sm text-white/80 truncate">
                Upgrade auf {tierNames[upgradePrompt.recommendedTier || 'professional']} für mehr Funktionen
              </p>
            </div>
          </div>

          {/* Center: Discount & Countdown */}
          {upgradePrompt.discount && countdownSeconds > 0 && (
            <div className="flex items-center gap-3 bg-white/20 rounded-lg px-4 py-2">
              <div className="text-center">
                <p className="text-2xl font-bold">{upgradePrompt.discount}%</p>
                <p className="text-xs uppercase tracking-wide">Rabatt</p>
              </div>
              <div className="h-10 w-px bg-white/30" />
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <div>
                  <p className="font-mono text-lg font-bold">{formatCountdown(countdownSeconds)}</p>
                  <p className="text-xs">verbleibend</p>
                </div>
              </div>
            </div>
          )}

          {/* Right: CTA & Dismiss */}
          <div className="flex items-center gap-2">
            <Link href="/pricing">
              <Button 
                variant="secondary" 
                size="sm"
                className="bg-white text-purple-600 hover:bg-white/90 font-semibold"
              >
                <TrendingUp className="h-4 w-4 mr-1" />
                Jetzt upgraden
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
            <button
              onClick={handleDismiss}
              className="p-1 hover:bg-white/20 rounded-full transition-colors"
              aria-label="Banner schließen"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Progress bar for countdown */}
      {upgradePrompt.discount && countdownSeconds > 0 && (
        <div className="h-1 bg-white/20">
          <div 
            className="h-full bg-white/60 transition-all duration-1000"
            style={{ width: `${(countdownSeconds / (24 * 60 * 60)) * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Compact upgrade prompt for sidebar/dashboard
 */
export function UpgradePromptCard() {
  const { user } = useAuth();
  const [dismissed, setDismissed] = useState(false);

  const { data: upgradePrompt } = trpc.upsell.getUpgradePrompt.useQuery(
    undefined,
    {
      enabled: !!user,
      refetchInterval: 300000,
      staleTime: 60000,
    }
  );

  useEffect(() => {
    const dismissedUntil = localStorage.getItem('upgrade_card_dismissed');
    if (dismissedUntil && parseInt(dismissedUntil) > Date.now()) {
      setDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    const dismissUntil = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
    localStorage.setItem('upgrade_card_dismissed', dismissUntil.toString());
    setDismissed(true);
  };

  if (!upgradePrompt?.show || dismissed || !user) {
    return null;
  }

  const tierNames: Record<string, string> = {
    starter: 'Starter',
    professional: 'Professional',
    enterprise: 'Enterprise',
    ultimate: 'Ultimate',
  };

  return (
    <div className="relative bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg p-4 text-white shadow-lg">
      <button
        onClick={handleDismiss}
        className="absolute top-2 right-2 p-1 hover:bg-white/20 rounded-full"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3">
        <div className="p-2 bg-white/20 rounded-lg">
          <Zap className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h4 className="font-semibold mb-1">Upgrade verfügbar!</h4>
          <p className="text-sm text-white/80 mb-3">
            {upgradePrompt.message || `Wechseln Sie zu ${tierNames[upgradePrompt.recommendedTier || 'professional']}`}
          </p>
          
          {upgradePrompt.discount && (
            <div className="inline-flex items-center gap-1 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full mb-3">
              <Zap className="h-3 w-3" />
              {upgradePrompt.discount}% Rabatt
            </div>
          )}

          <Link href="/pricing">
            <Button size="sm" variant="secondary" className="w-full">
              Pläne vergleichen
              <ArrowRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

/**
 * Usage limit warning component
 */
export function UsageLimitWarning({ 
  resource, 
  current, 
  limit, 
  unit = '' 
}: { 
  resource: string; 
  current: number; 
  limit: number;
  unit?: string;
}) {
  const percentage = limit > 0 ? (current / limit) * 100 : 0;
  
  // Only show warning at 80% or above
  if (percentage < 80 || limit === -1) {
    return null;
  }

  const isAtLimit = percentage >= 100;
  const bgColor = isAtLimit ? 'bg-red-50 border-red-200' : 'bg-yellow-50 border-yellow-200';
  const textColor = isAtLimit ? 'text-red-800' : 'text-yellow-800';
  const progressColor = isAtLimit ? 'bg-red-500' : 'bg-yellow-500';

  return (
    <div className={`${bgColor} border rounded-lg p-3 mb-4`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-sm font-medium ${textColor}`}>
          {isAtLimit ? `${resource}-Limit erreicht!` : `${resource}-Limit fast erreicht`}
        </span>
        <span className={`text-sm ${textColor}`}>
          {current}{unit} / {limit}{unit}
        </span>
      </div>
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full ${progressColor} transition-all`}
          style={{ width: `${Math.min(100, percentage)}%` }}
        />
      </div>
      {isAtLimit && (
        <Link href="/pricing">
          <Button size="sm" variant="link" className={`${textColor} p-0 h-auto mt-2`}>
            Jetzt upgraden für mehr {resource}
            <ArrowRight className="h-3 w-3 ml-1" />
          </Button>
        </Link>
      )}
    </div>
  );
}

export default UpgradeBanner;
