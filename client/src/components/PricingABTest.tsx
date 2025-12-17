/**
 * A/B-Testing für Pricing-Page
 * 
 * Variante A: Monatliche Preise prominent
 * Variante B: Jährliche Preise prominent (20% Rabatt)
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Building2, Rocket } from "lucide-react";
import { useLocation } from "wouter";
import { trackEvent } from "@/lib/analytics";

// A/B-Test-Variante aus LocalStorage oder zufällig zuweisen
function getABTestVariant(): 'A' | 'B' {
  const stored = localStorage.getItem('pricing_ab_variant');
  if (stored === 'A' || stored === 'B') {
    return stored;
  }
  
  // Zufällig zuweisen (50/50)
  const variant = Math.random() < 0.5 ? 'A' : 'B';
  localStorage.setItem('pricing_ab_variant', variant);
  
  // Track Varianten-Zuweisung
  trackEvent('ab_test_assigned', {
    test_name: 'pricing_page',
    variant,
  });
  
  return variant;
}

interface PricingTier {
  name: string;
  icon: any;
  monthlyPrice: number;
  yearlyPrice: number;
  description: string;
  features: string[];
  popular: boolean;
}

const tiers: PricingTier[] = [
  {
    name: "Starter",
    icon: Rocket,
    monthlyPrice: 2997,
    yearlyPrice: 2397, // 20% Rabatt
    description: "Perfect for startups and small businesses beginning their EU AI Act compliance journey.",
    features: [
      "Up to 5 AI Systems",
      "Automatic Risk Classification",
      "Daily Monitoring",
      "Standard Documentation",
      "Email Support (48h Response)",
      "Compliance Dashboard",
      "Monthly Reports",
    ],
    popular: false,
  },
  {
    name: "Professional",
    icon: Sparkles,
    monthlyPrice: 8997,
    yearlyPrice: 7197, // 20% Rabatt
    description: "Ideal for growing companies with multiple AI systems and advanced requirements.",
    features: [
      "Up to 25 AI Systems",
      "Real-time Monitoring (24/7)",
      "Advanced Documentation",
      "Priority Support (12h Response)",
      "Analytics Dashboard",
      "API Access (10,000 Calls/Month)",
      "Audit-Ready Export",
      "Dedicated Onboarding",
    ],
    popular: true,
  },
  {
    name: "Enterprise",
    icon: Building2,
    monthlyPrice: 24997,
    yearlyPrice: 19997, // 20% Rabatt
    description: "For large organizations with extensive AI portfolios and highest compliance requirements.",
    features: [
      "Unlimited AI Systems",
      "Real-time Monitoring (24/7)",
      "White-Label Documentation",
      "Dedicated Support (2h Response)",
      "Custom Analytics",
      "Unlimited API Access",
      "On-Premise Deployment Option",
      "Dedicated Account Manager",
      "Custom Integrations",
      "SLA Guarantee (99.9%)",
    ],
    popular: false,
  },
];

export function PricingABTest() {
  const [variant, setVariant] = useState<'A' | 'B'>('A');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');
  const [, navigate] = useLocation();

  useEffect(() => {
    const testVariant = getABTestVariant();
    setVariant(testVariant);
    
    // Variante B zeigt jährliche Preise als Standard
    if (testVariant === 'B') {
      setBillingPeriod('yearly');
    }
  }, []);

  const handleSelectPlan = (tier: PricingTier) => {
    const price = billingPeriod === 'monthly' ? tier.monthlyPrice : tier.yearlyPrice;
    
    // Track A/B-Test-Conversion
    trackEvent('ab_test_conversion', {
      test_name: 'pricing_page',
      variant,
      plan_name: tier.name,
      billing_period: billingPeriod,
      price,
    });
    
    // Track Checkout-Start
    trackEvent('begin_checkout', {
      currency: 'EUR',
      value: price / 100,
      items: [{
        item_id: tier.name.toLowerCase(),
        item_name: tier.name,
        item_category: 'subscription',
        price: price / 100,
        quantity: 1,
      }],
    });
    
    navigate('/checkout');
  };

  return (
    <div className="container py-24">
      {/* Header */}
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold mb-4 text-foreground">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Choose the perfect plan for your EU AI Act compliance needs. All plans include a 14-day free trial.
        </p>
      </div>

      {/* Billing Period Toggle */}
      <div className="flex justify-center mb-12">
        <div className="inline-flex items-center gap-4 bg-muted p-1 rounded-lg">
          <button
            onClick={() => {
              setBillingPeriod('monthly');
              trackEvent('pricing_toggle', { period: 'monthly', variant });
            }}
            className={`px-6 py-2 rounded-md transition-all ${
              billingPeriod === 'monthly'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => {
              setBillingPeriod('yearly');
              trackEvent('pricing_toggle', { period: 'yearly', variant });
            }}
            className={`px-6 py-2 rounded-md transition-all relative ${
              billingPeriod === 'yearly'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Yearly
            <Badge className="ml-2 bg-green-500 text-white">Save 20%</Badge>
          </button>
        </div>
      </div>

      {/* Pricing Cards */}
      <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
        {tiers.map((tier) => {
          const Icon = tier.icon;
          const price = billingPeriod === 'monthly' ? tier.monthlyPrice : tier.yearlyPrice;
          const formattedPrice = (price / 100).toLocaleString('de-DE', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });

          return (
            <Card
              key={tier.name}
              className={`relative flex flex-col ${
                tier.popular
                  ? 'border-primary shadow-lg scale-105'
                  : 'border-border'
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              <CardHeader>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="text-2xl">{tier.name}</CardTitle>
                </div>
                <CardDescription className="text-base">
                  {tier.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-bold text-foreground">
                      €{formattedPrice}
                    </span>
                    <span className="text-muted-foreground">
                      /{billingPeriod === 'monthly' ? 'month' : 'year'}
                    </span>
                  </div>
                  {billingPeriod === 'yearly' && (
                    <p className="text-sm text-green-600 mt-1">
                      Save €{((tier.monthlyPrice - tier.yearlyPrice) / 100).toFixed(2)}/month
                    </p>
                  )}
                </div>

                <ul className="space-y-3">
                  {tier.features.map((feature, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                      <span className="text-sm text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardFooter>
                <Button
                  onClick={() => handleSelectPlan(tier)}
                  className="w-full"
                  variant={tier.popular ? 'default' : 'outline'}
                  size="lg"
                >
                  Start Free Trial
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      {/* Trust Signals */}
      <div className="mt-16 text-center">
        <p className="text-sm text-muted-foreground mb-4">
          ✓ 14-day free trial &nbsp;&nbsp;•&nbsp;&nbsp; ✓ No credit card required &nbsp;&nbsp;•&nbsp;&nbsp; ✓ Cancel anytime
        </p>
        <p className="text-xs text-muted-foreground">
          All prices exclude VAT. Enterprise custom pricing available.
        </p>
      </div>

      {/* A/B-Test-Indikator (nur für Entwicklung) */}
      {import.meta.env.MODE === 'development' && (
        <div className="fixed bottom-4 right-4 bg-black text-white px-4 py-2 rounded-lg text-sm">
          A/B-Test: Variante {variant} ({billingPeriod})
        </div>
      )}
    </div>
  );
}
