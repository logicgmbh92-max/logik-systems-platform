# Domain Configuration Guide: sk-compliance.de

## Overview

This document provides step-by-step instructions for configuring the custom domain **sk-compliance.de** for the LOGIK SYSTEMS EU AI Act Compliance Platform.

---

## Prerequisites

- Access to Manus Management UI (Settings → Domains)
- Domain registrar access for sk-compliance.de
- SSL certificate will be automatically provisioned by Manus

---

## Configuration Steps

### Step 1: Access Domain Settings in Manus

1. Open the Manus Management UI (right panel in the project interface)
2. Navigate to **Settings** → **Domains**
3. You will see the current auto-generated domain: `logikaiact-7dvrvsuw.manus.space`

### Step 2: Add Custom Domain

1. In the Domains panel, click **"Add Custom Domain"**
2. Enter the domain name: `sk-compliance.de`
3. Click **"Add Domain"**

### Step 3: Configure DNS Records

Manus will provide you with DNS configuration values. You need to add these records at your domain registrar (where sk-compliance.de is registered):

#### Option A: CNAME Record (Recommended)

```
Type: CNAME
Name: @ (or leave empty for root domain)
Value: [Provided by Manus, typically: logikaiact-7dvrvsuw.manus.space]
TTL: 3600 (or Auto)
```

#### Option B: A Record (Alternative)

```
Type: A
Name: @ (or leave empty for root domain)
Value: [IP address provided by Manus]
TTL: 3600 (or Auto)
```

#### WWW Subdomain (Optional but Recommended)

```
Type: CNAME
Name: www
Value: sk-compliance.de
TTL: 3600 (or Auto)
```

### Step 4: Verify DNS Propagation

1. Wait 5-15 minutes for DNS propagation (can take up to 48 hours in some cases)
2. Check DNS propagation status using tools like:
   - https://dnschecker.org
   - https://www.whatsmydns.net
3. In Manus Domains panel, click **"Verify DNS"** to check configuration

### Step 5: Enable SSL Certificate

1. Once DNS is verified, Manus will automatically provision an SSL certificate
2. This process typically takes 5-10 minutes
3. The certificate will be automatically renewed before expiration

### Step 6: Set as Primary Domain (Optional)

1. In the Domains panel, you can set sk-compliance.de as the primary domain
2. This will redirect all traffic from the manus.space subdomain to your custom domain

---

## Current Domain Status

- **Auto-generated domain**: `logikaiact-7dvrvsuw.manus.space` ✅ Active
- **Custom domain**: `sk-compliance.de` ⏳ Pending configuration
- **SSL Status**: Automatic (Let's Encrypt)

---

## Testing the Configuration

After DNS propagation and SSL provisioning are complete:

1. Visit https://sk-compliance.de
2. Verify SSL certificate is valid (green padlock in browser)
3. Test all major features:
   - Homepage loading
   - User authentication
   - Dashboard access
   - AGI Swarm Dashboard: https://sk-compliance.de/agi-swarm-dashboard
   - API endpoints

---

## Troubleshooting

### DNS Not Propagating

- **Issue**: Domain not resolving after 24 hours
- **Solution**: 
  - Double-check DNS records at registrar
  - Ensure no conflicting records exist
  - Try flushing local DNS cache: `ipconfig /flushdns` (Windows) or `sudo dscacheutil -flushcache` (Mac)

### SSL Certificate Not Provisioning

- **Issue**: Certificate stuck in "Pending" status
- **Solution**:
  - Ensure DNS is fully propagated
  - Check that port 80 and 443 are accessible
  - Contact Manus support if issue persists

### Mixed Content Warnings

- **Issue**: Browser shows "Not Secure" despite SSL certificate
- **Solution**:
  - Ensure all assets (images, scripts, stylesheets) use HTTPS URLs
  - Check for hardcoded HTTP URLs in the codebase
  - Update `VITE_APP_URL` environment variable if needed

---

## Alternative: Purchase Domain Through Manus

Manus also offers the ability to purchase domains directly within the platform:

1. Navigate to **Settings** → **Domains**
2. Click **"Purchase New Domain"**
3. Search for available domains
4. Complete purchase and automatic configuration

This option simplifies the process as DNS and SSL are configured automatically.

---

## Environment Variables

After domain configuration, you may need to update environment variables:

```bash
# Frontend
VITE_APP_URL=https://sk-compliance.de

# Backend (if needed)
APP_URL=https://sk-compliance.de
CORS_ORIGIN=https://sk-compliance.de
```

Update these through **Settings** → **Secrets** in the Manus Management UI.

---

## Support

For assistance with domain configuration:

- **Manus Support**: https://help.manus.im
- **Documentation**: Check Manus official documentation for latest DNS configuration guides

---

## Summary Checklist

- [ ] Access Manus Management UI → Settings → Domains
- [ ] Add custom domain: sk-compliance.de
- [ ] Configure DNS records at domain registrar
- [ ] Verify DNS propagation (5-15 minutes)
- [ ] Wait for automatic SSL provisioning (5-10 minutes)
- [ ] Test domain: https://sk-compliance.de
- [ ] Set as primary domain (optional)
- [ ] Update environment variables if needed
- [ ] Test all features including AGI Swarm Dashboard

---

**Last Updated**: December 17, 2025  
**Project**: LOGIK SYSTEMS - EU AI Act Compliance Platform  
**Version**: 1.0
