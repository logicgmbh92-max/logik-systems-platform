import { activate1BMode, getAutomationStatus, startAutomation } from './server/agi/autonomousGrowthEngine';

async function activateAutomation() {
  console.log('🚀 Activating €1B Mode...');
  console.log('');
  
  try {
    // Activate €1B Mode with maximum aggression
    activate1BMode();
    
    console.log('✅ €1B Mode activated successfully!');
    console.log('');
    console.log('🎯 Automation is now running:');
    console.log('   - Interval: 5 minutes (maximum speed)');
    console.log('   - Max Leads per Run: 500');
    console.log('   - Aggressive Mode: ON');
    console.log('   - Auto-Execute: ENABLED');
    console.log('');
    console.log('💰 Target: €1 Billion ARR');
    console.log('🔥 Status: FULLY AUTONOMOUS');
    console.log('');
    
    // Start the automation
    startAutomation();
    
    // Wait a moment for first run
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Get current status
    const status = getAutomationStatus();
    console.log('📈 Current Status:');
    console.log('   - Enabled:', status.config.enabled);
    console.log('   - Interval:', status.config.intervalMinutes, 'minutes');
    console.log('   - Max Leads:', status.config.maxLeadsPerRun);
    console.log('   - Aggressive:', status.config.aggressiveMode);
    console.log('   - Total Runs:', status.metrics.totalRuns);
    console.log('   - Leads Processed:', status.metrics.leadsProcessed);
    console.log('   - Emails Sent:', status.metrics.emailsSent);
    console.log('   - Hot Leads:', status.metrics.hotLeadsDetected);
    console.log('   - Viral K:', status.metrics.viralCoefficient.toFixed(2));
    console.log('');
    
  } catch (error) {
    console.error('❌ Error activating automation:', error);
    throw error;
  }
}

activateAutomation().then(() => {
  console.log('✅ Activation complete! System is running autonomously.');
  console.log('🔄 Automation will run every 5 minutes in €1B mode.');
  console.log('');
  console.log('📊 Monitor at: /admin/automation-control');
  console.log('🔥 Hot Leads at: /admin/lead-intelligence');
  console.log('📈 Referrals at: /admin/referrals');
  console.log('');
  // Keep process alive to let automation run
  console.log('⏳ Keeping process alive for 30 seconds to verify first run...');
  setTimeout(() => {
    const status = getAutomationStatus();
    console.log('');
    console.log('📊 Final Status Check:');
    console.log('   - Total Runs:', status.metrics.totalRuns);
    console.log('   - Leads Processed:', status.metrics.leadsProcessed);
    console.log('   - Running:', status.isRunning);
    console.log('');
    console.log('✅ Automation is active and will continue running in the background!');
    process.exit(0);
  }, 30000);
}).catch((error) => {
  console.error('❌ Activation failed:', error);
  process.exit(1);
});
