import { drizzle } from "drizzle-orm/mysql2";
import { sql } from "drizzle-orm";
import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL not found in environment");
  process.exit(1);
}

async function getMetrics() {
  let connection;
  try {
    connection = await mysql.createConnection(DATABASE_URL);
    const db = drizzle(connection);
    
    // Get user count
    const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');
    
    // Get new signups in last 24h
    const [newSignups] = await connection.execute('SELECT COUNT(*) as count FROM users WHERE createdAt >= DATE_SUB(NOW(), INTERVAL 24 HOUR)');
    
    // Get subscription counts by tier
    const [subscriptionsByTier] = await connection.execute(`
      SELECT tier, COUNT(*) as count 
      FROM subscriptions 
      WHERE status = 'active' 
      GROUP BY tier
    `);
    
    // Get total active subscriptions
    const [activeSubscriptions] = await connection.execute('SELECT COUNT(*) as count FROM subscriptions WHERE status = \'active\'');
    
    // Get MRR calculation
    const [mrrData] = await connection.execute(`
      SELECT 
        SUM(CASE 
          WHEN tier = 'starter' THEN 49
          WHEN tier = 'professional' THEN 149
          WHEN tier = 'enterprise' THEN 499
          WHEN tier = 'ultimate' THEN 999
          ELSE 0
        END) as mrr
      FROM subscriptions 
      WHERE status = 'active'
    `);
    
    // Get AI systems count
    const [aiSystemsCount] = await connection.execute('SELECT COUNT(*) as count FROM aiSystems');
    
    // Get compliance checks count
    const [complianceChecksCount] = await connection.execute('SELECT COUNT(*) as count FROM complianceChecks');
    
    // Get contact inquiries count
    const [contactInquiriesCount] = await connection.execute('SELECT COUNT(*) as count FROM contactInquiries');
    
    // Get payments total
    const [paymentsTotal] = await connection.execute('SELECT SUM(amount) as total FROM payments WHERE status = \'succeeded\'');
    
    const metrics = {
      users: {
        total: userCount[0]?.count || 0,
        newLast24h: newSignups[0]?.count || 0
      },
      subscriptions: {
        total: activeSubscriptions[0]?.count || 0,
        byTier: subscriptionsByTier || []
      },
      revenue: {
        mrr: mrrData[0]?.mrr || 0,
        arr: (mrrData[0]?.mrr || 0) * 12,
        totalPayments: paymentsTotal[0]?.total || 0
      },
      engagement: {
        aiSystems: aiSystemsCount[0]?.count || 0,
        complianceChecks: complianceChecksCount[0]?.count || 0
      },
      leads: {
        contactInquiries: contactInquiriesCount[0]?.count || 0
      }
    };
    
    console.log(JSON.stringify(metrics, null, 2));
    
    await connection.end();
  } catch (error) {
    console.error("Error fetching metrics:", error);
    if (connection) await connection.end();
    process.exit(1);
  }
}

getMetrics();
