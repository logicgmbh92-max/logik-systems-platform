// PM2 Ecosystem Configuration for LOGIK SYSTEMS Production
// Server: 46.224.32.137 (Hetzner)
// Domain: www.logik-systems.com

module.exports = {
  apps: [{
    name: 'logik-systems',
    script: './dist/index.js',
    instances: 1,
    exec_mode: 'fork',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      
      // Database
      DATABASE_URL: 'mysql://logik:LogikSystems2025!@localhost:3306/logik_systems',
      
      // JWT
      JWT_SECRET: 'LogikSystemsSecretKey2025ProductionServer',
      
      // App Info
      VITE_APP_TITLE: 'LOGIK SYSTEMS - EU AI Act Compliance Platform',
      VITE_APP_LOGO: '/logo.png',
      VITE_APP_ID: 'logik-systems-production',
      
      // OAuth (Manus) - REQUIRED
      OAUTH_SERVER_URL: 'https://api.manus.im',
      VITE_OAUTH_PORTAL_URL: 'https://portal.manus.im',
      
      // Stripe - REQUIRED FOR PAYMENTS
      // Get these from: https://dashboard.stripe.com/apikeys
      STRIPE_SECRET_KEY: 'sk_live_YOUR_STRIPE_SECRET_KEY_HERE',
      VITE_STRIPE_PUBLISHABLE_KEY: 'pk_live_YOUR_STRIPE_PUBLISHABLE_KEY_HERE',
      
      // Stripe Price IDs (create products in Stripe Dashboard first)
      STRIPE_PRICE_STARTER_MONTHLY: 'price_YOUR_STARTER_PRICE_ID',
      STRIPE_PRICE_PROFESSIONAL_MONTHLY: 'price_YOUR_PROFESSIONAL_PRICE_ID',
      STRIPE_PRICE_ENTERPRISE_MONTHLY: 'price_YOUR_ENTERPRISE_PRICE_ID',
      STRIPE_PRICE_ULTIMATE_MONTHLY: 'price_YOUR_ULTIMATE_PRICE_ID',
      
      // Stripe Webhook Secret (for webhook verification)
      STRIPE_WEBHOOK_SECRET: 'whsec_YOUR_WEBHOOK_SECRET_HERE',
      
      // Email (Resend) - REQUIRED FOR EMAIL SENDING
      // Get from: https://resend.com/api-keys
      RESEND_API_KEY: 're_YOUR_RESEND_API_KEY_HERE',
      FROM_EMAIL: 'noreply@logik-systems.com',
      
      // Owner Info
      OWNER_NAME: 'LOGIK SYSTEMS',
      OWNER_OPEN_ID: 'admin',
      
      // Analytics (optional)
      VITE_ANALYTICS_ENDPOINT: '',
      VITE_ANALYTICS_WEBSITE_ID: '',
      
      // Calendly (optional)
      VITE_CALENDLY_URL: '',
      
      // Intercom (optional)
      VITE_INTERCOM_APP_ID: '',
      
      // GA4 (optional)
      VITE_GA4_MEASUREMENT_ID: '',
      
      // LinkedIn (optional)
      VITE_LINKEDIN_PARTNER_ID: '',
      
      // VAPID Keys for Push Notifications (generate with: npx web-push generate-vapid-keys)
      VAPID_PUBLIC_KEY: 'YOUR_VAPID_PUBLIC_KEY',
      VAPID_PRIVATE_KEY: 'YOUR_VAPID_PRIVATE_KEY',
      VITE_VAPID_PUBLIC_KEY: 'YOUR_VAPID_PUBLIC_KEY',
    }
  }],
  
  deploy: {
    production: {
      user: 'root',
      host: '46.224.32.137',
      ref: 'origin/main',
      repo: 'git@github.com:your-username/logik-systems.git',
      path: '/var/www/logik-systems',
      'post-deploy': 'pnpm install && pnpm build && pm2 reload ecosystem.production.config.js --env production'
    }
  }
};
