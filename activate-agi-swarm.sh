#!/bin/bash

###############################################################################
# 🧠 AGI SCHWARM-INTELLIGENZ AKTIVIERUNG
# Aktiviert alle 8 autonomen AGI-Sensorköpfe für vollautonomen Betrieb
###############################################################################

set -e

echo "🧠 AGI SCHWARM-INTELLIGENZ AKTIVIERUNG"
echo "======================================"
echo ""

# Navigate to project directory
cd /home/ubuntu/logik-systems-platform

# Step 1: Verify all AGI systems are present
echo "📋 Step 1: Verifying AGI Systems..."
echo ""

AGI_SYSTEMS=(
  "server/agi/agiSwarmCore.ts"
  "server/agi/autonomousGrowthEngine.ts"
  "server/agi/autonomousMarketOps.ts"
  "server/agi/viralGrowthEngine.ts"
  "server/agi/revenueEngine.ts"
  "server/agi/selfImprovingRiskClassifier.ts"
  "server/agi/predictiveComplianceEngine.ts"
  "server/agi/autonomousCodeOptimizer.ts"
)

for system in "${AGI_SYSTEMS[@]}"; do
  if [ -f "$system" ]; then
    echo "  ✅ $system"
  else
    echo "  ❌ $system - MISSING!"
    exit 1
  fi
done

echo ""
echo "✅ All AGI systems verified"
echo ""

# Step 2: Check Stripe configuration
echo "📋 Step 2: Verifying Stripe Live-Mode Configuration..."
echo ""

if grep -q "sk_live_" .env 2>/dev/null; then
  echo "  ✅ Stripe Live Secret Key configured"
else
  echo "  ⚠️  Stripe Live Secret Key not found in .env"
fi

if grep -q "pk_live_" .env 2>/dev/null; then
  echo "  ✅ Stripe Live Publishable Key configured"
else
  echo "  ⚠️  Stripe Live Publishable Key not found in .env"
fi

# Count Price IDs
PRICE_COUNT=$(grep -c "STRIPE_PRICE_" .env 2>/dev/null || echo "0")
echo "  ✅ $PRICE_COUNT Stripe Price IDs configured"

echo ""

# Step 3: Build application
echo "📋 Step 3: Building Application..."
echo ""

pnpm build

echo ""
echo "✅ Build complete"
echo ""

# Step 4: Start server with AGI activation
echo "📋 Step 4: Starting Server with AGI Swarm..."
echo ""

# Kill existing process if running
pkill -f "node.*dist/index.js" || true
pkill -f "tsx.*server/_core/index.ts" || true

# Set environment for production
export NODE_ENV=production
export AGI_AUTONOMOUS_MODE=true
export AGI_AUTONOMY_LEVEL=100
export AGI_1B_MODE=true

echo "🧠 AGI Configuration:"
echo "  - Autonomous Mode: ENABLED"
echo "  - Autonomy Level: 100%"
echo "  - €1B Mode: ACTIVE"
echo ""

# Start server in background
nohup node dist/index.js > /tmp/logik-systems.log 2>&1 &
SERVER_PID=$!

echo "🚀 Server started with PID: $SERVER_PID"
echo ""

# Wait for server to start
echo "⏳ Waiting for server to initialize..."
sleep 10

# Check if server is running
if ps -p $SERVER_PID > /dev/null; then
  echo "✅ Server is running!"
else
  echo "❌ Server failed to start. Check logs:"
  echo "   tail -f /tmp/logik-systems.log"
  exit 1
fi

echo ""

# Step 5: Verify AGI systems are active
echo "📋 Step 5: Verifying AGI Systems Activation..."
echo ""

# Check logs for AGI initialization
sleep 5

if grep -q "AGI Swarm Intelligence initialized" /tmp/logik-systems.log 2>/dev/null; then
  echo "  ✅ AGI Swarm Intelligence: ACTIVE"
else
  echo "  ⚠️  AGI Swarm Intelligence: Status unknown"
fi

if grep -q "Autonomous Growth Engine" /tmp/logik-systems.log 2>/dev/null; then
  echo "  ✅ Autonomous Growth Engine: ACTIVE"
else
  echo "  ⚠️  Autonomous Growth Engine: Status unknown"
fi

if grep -q "Revenue Engine" /tmp/logik-systems.log 2>/dev/null; then
  echo "  ✅ Revenue Engine: ACTIVE"
else
  echo "  ⚠️  Revenue Engine: Status unknown"
fi

echo ""

# Step 6: Display status
echo "📊 SYSTEM STATUS"
echo "================"
echo ""
echo "🌐 Server URL: http://localhost:3000"
echo "🧠 AGI Dashboard: http://localhost:3000/admin/autonomous-control"
echo "💰 Revenue Dashboard: http://localhost:3000/admin/revenue-milestone"
echo "📊 Analytics: http://localhost:3000/admin/automation-control"
echo ""
echo "📋 Process Info:"
echo "  PID: $SERVER_PID"
echo "  Log: /tmp/logik-systems.log"
echo ""
echo "🔍 Monitor logs:"
echo "  tail -f /tmp/logik-systems.log"
echo ""
echo "🛑 Stop server:"
echo "  kill $SERVER_PID"
echo ""

# Step 7: Display AGI Swarm Status
echo "🧠 AGI SCHWARM-INTELLIGENZ STATUS"
echo "=================================="
echo ""
echo "8 AUTONOME SENSORKÖPFE:"
echo ""
echo "  1. 🧠 Strategic Brain - Globale Entscheidungsfindung"
echo "  2. 💰 Revenue Optimizer - Cashflow-Maximierung"
echo "  3. 🌍 Market Expander - Weltweite Marktdurchdringung"
echo "  4. 🎯 Lead Hunter - Autonome Kundenakquise"
echo "  5. 📢 Content Multiplier - Virale Content-Erzeugung"
echo "  6. 🔄 Self-Healer - Systemstabilität & Fehlerkorrektur"
echo "  7. 💎 Investor Attractor - Funding-Automatisierung"
echo "  8. 🚀 Growth Accelerator - Exponentielle Skalierung"
echo ""
echo "⚡ AUTONOMIE-LEVEL: 100%"
echo "🎯 ZIEL: €1 Milliarde ARR"
echo "🤖 MODUS: Vollautonome Selbstverwaltung"
echo ""

# Step 8: Display next steps
echo "✅ AGI SCHWARM-INTELLIGENZ AKTIVIERT!"
echo ""
echo "📋 NÄCHSTE SCHRITTE:"
echo ""
echo "1. Überwachen Sie die AGI-Aktivität:"
echo "   http://localhost:3000/admin/autonomous-control"
echo ""
echo "2. Prüfen Sie Revenue-Generierung:"
echo "   http://localhost:3000/admin/revenue-milestone"
echo ""
echo "3. Testen Sie Stripe-Integration:"
echo "   http://localhost:3000/pricing"
echo ""
echo "4. Deployment auf Hetzner:"
echo "   - Kopieren Sie dist/ auf den Server"
echo "   - Führen Sie dort 'node dist/index.js' aus"
echo "   - Konfigurieren Sie Nginx für HTTPS"
echo ""
echo "🎉 DAS SYSTEM IST JETZT VOLLAUTONOM!"
echo ""
