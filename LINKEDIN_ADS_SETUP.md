# LinkedIn Ads Integration Setup

This guide explains how to set up LinkedIn Ads integration with conversion tracking for B2B retargeting.

## Prerequisites

- LinkedIn Campaign Manager account
- LinkedIn Insight Tag Partner ID

## Step 1: Get LinkedIn Insight Tag Partner ID

1. Go to [LinkedIn Campaign Manager](https://www.linkedin.com/campaignmanager)
2. Click on **Account Assets** → **Insight Tag**
3. Click **Install my Insight Tag**
4. Copy your **Partner ID** (format: `1234567`)

## Step 2: Add Partner ID to Environment Variables

Add the LinkedIn Partner ID to your environment variables:

**In Management UI:**

1. Go to **Settings** → **Secrets**
2. Click **Add Secret**
3. Add:
   - **Key:** `VITE_LINKEDIN_PARTNER_ID`
   - **Value:** Your LinkedIn Partner ID (e.g., `1234567`)

**Or via `.env` file:**

```env
VITE_LINKEDIN_PARTNER_ID=1234567
```

## Step 3: Verify Insight Tag Installation

1. Go back to LinkedIn Campaign Manager
2. Navigate to **Account Assets** → **Insight Tag**
3. Click **Verify Installation**
4. Enter your website URL (e.g., `https://your-domain.com`)
5. Click **Verify**

You should see: ✅ **"Insight Tag detected on your website"**

## Step 4: Set Up Conversion Tracking

### Create Conversion Events

1. In LinkedIn Campaign Manager, go to **Account Assets** → **Conversions**
2. Click **Create Conversion**

### Conversion 1: Trial Start

- **Name:** Trial Start
- **Type:** Sign-up
- **Value:** €0 (or your trial value)
- **Conversion Window:** 30 days
- **Attribution Model:** Last touch

### Conversion 2: Subscription Purchase

- **Name:** Subscription Purchase
- **Type:** Purchase
- **Value:** Dynamic (from transaction)
- **Conversion Window:** 30 days
- **Attribution Model:** Last touch

## Step 5: Track Conversions in Code

The LinkedIn Insight Tag is already integrated in `client/index.html`. To track conversions, use the `trackLinkedInConversion` function from `client/src/lib/analytics.ts`:

### Track Trial Start

```typescript
import { trackLinkedInConversion } from '@/lib/analytics';

// When user starts trial
trackLinkedInConversion('trial_start');
```

### Track Subscription Purchase

```typescript
import { trackLinkedInConversion } from '@/lib/analytics';

// When user completes subscription purchase
trackLinkedInConversion('subscription_purchase', {
  value: 99.00, // Subscription price
  currency: 'EUR'
});
```

## Step 6: Create LinkedIn Ad Campaigns

### Campaign 1: Retargeting Website Visitors

1. Create a new campaign in LinkedIn Campaign Manager
2. **Objective:** Website Conversions
3. **Audience:** Website Retargeting
   - **Retargeting List:** All website visitors (last 90 days)
   - **Exclude:** Users who completed "Trial Start" conversion
4. **Ad Format:** Single Image Ad or Carousel Ad
5. **Budget:** €50/day (adjust based on your budget)
6. **Conversion Tracking:** Select "Trial Start" conversion

**Ad Copy Example:**

**Headline:** EU AI Act Compliance in 60 Seconds

**Description:** Automate your EU AI Act compliance with our AI-powered platform. Start your free 14-day trial today.

**CTA:** Start Free Trial

### Campaign 2: Retargeting Trial Users

1. Create a new campaign
2. **Objective:** Website Conversions
3. **Audience:** Website Retargeting
   - **Retargeting List:** Users who completed "Trial Start" (last 30 days)
   - **Exclude:** Users who completed "Subscription Purchase" conversion
4. **Ad Format:** Message Ad (LinkedIn InMail)
5. **Budget:** €30/day
6. **Conversion Tracking:** Select "Subscription Purchase" conversion

**Message Ad Example:**

**Subject:** Your trial ends in 3 days – Upgrade now!

**Body:** Hi [First Name], your LOGIK SYSTEMS trial ends in 3 days. Upgrade now and save 20% on your first year. Click below to unlock full access.

**CTA:** Upgrade Now

### Campaign 3: Lookalike Audience

1. Create a new campaign
2. **Objective:** Website Conversions
3. **Audience:** Lookalike Audience
   - **Source:** Users who completed "Subscription Purchase" conversion
   - **Expansion:** 5% (narrow) to 10% (broad)
4. **Ad Format:** Sponsored Content
5. **Budget:** €100/day
6. **Conversion Tracking:** Select "Trial Start" conversion

## Step 7: Monitor Performance

### Key Metrics to Track

1. **Click-Through Rate (CTR):** Aim for 0.5%+ (B2B average)
2. **Cost Per Click (CPC):** Expect €5-€15 (B2B average)
3. **Conversion Rate:** Aim for 2%+ (trial starts)
4. **Cost Per Conversion:** Aim for <€200 (trial start)
5. **Return on Ad Spend (ROAS):** Aim for 3:1 or higher

### Optimization Tips

1. **A/B Test Ad Creatives:** Test different headlines, images, and CTAs
2. **Refine Targeting:** Exclude low-performing job titles or industries
3. **Adjust Bids:** Increase bids for high-converting audiences
4. **Retarget Engaged Users:** Create custom audiences for users who watched 50%+ of video ads
5. **Use Lead Gen Forms:** LinkedIn Lead Gen Forms have 2-3x higher conversion rates than landing pages

## Step 8: Integration with GA4

LinkedIn conversions are automatically tracked in Google Analytics 4 via the `trackLinkedInConversion` function, which also calls `trackEvent` from `client/src/lib/analytics.ts`.

You can view LinkedIn conversion data in GA4:

1. Go to **Reports** → **Acquisition** → **Traffic Acquisition**
2. Filter by **Source/Medium:** `linkedin / cpc`
3. View conversions by **Event Name:** `trial_start`, `subscription_purchase`

## Troubleshooting

### Insight Tag Not Detected

- **Solution:** Clear browser cache and try again
- **Solution:** Check that `VITE_LINKEDIN_PARTNER_ID` is set correctly
- **Solution:** Ensure the website is publicly accessible (not localhost)

### Conversions Not Tracking

- **Solution:** Verify that `trackLinkedInConversion` is called after user action
- **Solution:** Check browser console for errors
- **Solution:** Ensure conversion window is set to 30 days (not 7 days)

### Low Conversion Rate

- **Solution:** Improve landing page (add social proof, testimonials)
- **Solution:** Simplify trial signup (reduce form fields)
- **Solution:** Add urgency (limited-time offer, countdown timer)

## Best Practices

1. **Target Decision-Makers:** Focus on job titles like CTO, VP of Engineering, Compliance Officer
2. **Use Company Size Filters:** Target companies with 50-1000 employees (mid-market)
3. **Industry Targeting:** Focus on regulated industries (finance, healthcare, automotive)
4. **Retargeting Windows:** 90 days for website visitors, 30 days for trial users
5. **Ad Frequency:** Cap at 3 impressions per user per week to avoid ad fatigue

## Cost Estimates

| Campaign Type | Budget | Expected Results |
|---------------|--------|------------------|
| Retargeting Website Visitors | €50/day | 10 clicks/day, 2 trial starts/week |
| Retargeting Trial Users | €30/day | 6 clicks/day, 1 subscription/week |
| Lookalike Audience | €100/day | 20 clicks/day, 4 trial starts/week |
| **Total** | **€180/day** | **7 trial starts/week, 1 subscription/week** |

**Monthly Investment:** €5,400  
**Expected Monthly Results:** 28 trial starts, 4 subscriptions  
**Cost Per Subscription:** €1,350  
**Break-Even:** 2 months (assuming €99/month subscription)

## Next Steps

1. ✅ Add `VITE_LINKEDIN_PARTNER_ID` to environment variables
2. ✅ Verify Insight Tag installation
3. ✅ Create conversion events in LinkedIn Campaign Manager
4. ✅ Launch retargeting campaigns
5. ✅ Monitor performance and optimize

**Need help?** Contact our marketing team at marketing@logik-systems.com
