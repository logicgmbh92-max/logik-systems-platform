#!/usr/bin/env node

/**
 * Stripe Products & Prices Setup Script
 * Creates the 4 pricing tiers for LOGIK SYSTEMS EU AI Act Compliance Platform
 */

import Stripe from 'stripe';

// Initialize Stripe with secret key from environment
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

const PRODUCTS = [
  {
    name: 'Starter',
    description: 'Perfect for startups and small businesses beginning their EU AI Act compliance journey.',
    monthlyPrice: 29900, // €299.00 in cents
    yearlyPrice: 299000, // €2,990.00 in cents
    features: [
      'Up to 5 AI Systems',
      'Automatic Risk Classification',
      'Daily Monitoring',
      'Standard Documentation',
      'Email Support (48h Response)',
      'Compliance Dashboard',
      'Monthly Reports',
    ],
  },
  {
    name: 'Professional',
    description: 'Ideal for growing companies with multiple AI systems and advanced requirements.',
    monthlyPrice: 79900, // €799.00 in cents
    yearlyPrice: 799000, // €7,990.00 in cents
    features: [
      'Up to 25 AI Systems',
      'Real-time Monitoring (24/7)',
      'Advanced Documentation',
      'Priority Support (12h Response)',
      'Analytics Dashboard',
      'API Access (10,000 Calls/Month)',
      'Audit-Ready Export',
      'Dedicated Onboarding',
    ],
  },
  {
    name: 'Enterprise',
    description: 'For large organizations with extensive AI portfolios and highest compliance requirements.',
    monthlyPrice: 249900, // €2,499.00 in cents
    yearlyPrice: 2499000, // €24,990.00 in cents
    features: [
      'Up to 100 AI Systems',
      'Custom Risk Classification',
      'Predictive Alerts & Monitoring',
      'Premium Support (4h SLA, 24/7)',
      'Advanced Analytics & Custom Dashboards',
      'Unlimited API Access',
      'Multi-Tenant Management',
      'SSO & Advanced Security',
      'Dedicated Customer Success Manager',
      'Quarterly Compliance Reviews',
    ],
  },
  {
    name: 'Ultimate',
    description: 'Tailored solution for corporations, banks, and regulated industries with highest demands.',
    monthlyPrice: 799900, // €7,999.00 in cents
    yearlyPrice: 7999000, // €79,990.00 in cents
    features: [
      'Unlimited AI Systems',
      'White-Label Solution Available',
      'AI-powered Compliance Assistant',
      '24/7 Premium Support (1h SLA)',
      'Dedicated Compliance Team (3-5 People)',
      'Custom Development & Features',
      'On-Premise Deployment Option',
      'Multi-Region Support',
      'Monthly Executive Reviews',
      'Training & Workshops',
      'Legal Advisory Support',
      'Regulatory Update Service',
    ],
  },
];

async function setupStripeProducts() {
  console.log('🚀 Starting Stripe Products Setup...\n');

  const results = {
    products: [],
    prices: [],
  };

  for (const productData of PRODUCTS) {
    console.log(`📦 Creating product: ${productData.name}`);

    try {
      // Create product
      const product = await stripe.products.create({
        name: `LOGIK SYSTEMS ${productData.name} Plan`,
        description: productData.description,
        metadata: {
          tier: productData.name.toLowerCase(),
          features: JSON.stringify(productData.features),
        },
      });

      console.log(`   ✅ Product created: ${product.id}`);
      results.products.push(product);

      // Create monthly price
      const monthlyPrice = await stripe.prices.create({
        product: product.id,
        unit_amount: productData.monthlyPrice,
        currency: 'eur',
        recurring: {
          interval: 'month',
        },
        metadata: {
          tier: productData.name.toLowerCase(),
          billing_period: 'monthly',
        },
      });

      console.log(`   💳 Monthly price created: ${monthlyPrice.id} (€${productData.monthlyPrice / 100}/month)`);
      results.prices.push(monthlyPrice);

      // Create yearly price
      const yearlyPrice = await stripe.prices.create({
        product: product.id,
        unit_amount: productData.yearlyPrice,
        currency: 'eur',
        recurring: {
          interval: 'year',
        },
        metadata: {
          tier: productData.name.toLowerCase(),
          billing_period: 'yearly',
        },
      });

      console.log(`   💳 Yearly price created: ${yearlyPrice.id} (€${productData.yearlyPrice / 100}/year)`);
      results.prices.push(yearlyPrice);

      console.log('');
    } catch (error) {
      console.error(`   ❌ Error creating ${productData.name}:`, error.message);
    }
  }

  console.log('✅ Stripe Products Setup Complete!\n');
  console.log('📊 Summary:');
  console.log(`   Products created: ${results.products.length}`);
  console.log(`   Prices created: ${results.prices.length}`);
  console.log('');
  console.log('📋 Price IDs for configuration:');
  
  for (let i = 0; i < PRODUCTS.length; i++) {
    const productName = PRODUCTS[i].name;
    const monthlyPriceId = results.prices[i * 2]?.id || 'N/A';
    const yearlyPriceId = results.prices[i * 2 + 1]?.id || 'N/A';
    
    console.log(`\n${productName}:`);
    console.log(`   STRIPE_PRICE_${productName.toUpperCase()}_MONTHLY=${monthlyPriceId}`);
    console.log(`   STRIPE_PRICE_${productName.toUpperCase()}_YEARLY=${yearlyPriceId}`);
  }

  return results;
}

// Run the setup
setupStripeProducts()
  .then(() => {
    console.log('\n🎉 All done! Your Stripe products are ready for autonomous management.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n❌ Setup failed:', error);
    process.exit(1);
  });
