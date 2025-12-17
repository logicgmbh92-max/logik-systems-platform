import { upsertLead } from './server/agi/leadScoringEngine';
import { triggerNurturingSequence } from './server/agi/emailNurturing';

const demoLeads = [
  {
    email: 'ceo@dax-enterprise.de',
    name: 'Dr. Klaus Müller',
    company: 'DAX Enterprise GmbH',
    companySize: 5000,
    industry: 'AI/ML',
    country: 'DE',
    source: 'organic',
    role: 'CEO'
  },
  {
    email: 'compliance@tech-startup.com',
    name: 'Sarah Schmidt',
    company: 'Tech Startup AG',
    companySize: 150,
    industry: 'Technology',
    country: 'DE',
    source: 'referral',
    role: 'Compliance Officer'
  },
  {
    email: 'cto@healthcare-ai.fr',
    name: 'Jean Dupont',
    company: 'Healthcare AI Solutions',
    companySize: 800,
    industry: 'Healthcare',
    country: 'FR',
    source: 'organic',
    role: 'CTO'
  },
  {
    email: 'legal@finance-corp.nl',
    name: 'Anna van der Berg',
    company: 'Finance Corp',
    companySize: 2500,
    industry: 'Finance',
    country: 'NL',
    source: 'paid',
    role: 'Legal Director'
  },
  {
    email: 'innovation@manufacturing.es',
    name: 'Carlos Rodriguez',
    company: 'Manufacturing Innovators',
    companySize: 1200,
    industry: 'Manufacturing',
    country: 'ES',
    source: 'organic',
    role: 'Innovation Manager'
  },
  {
    email: 'risk@insurance-group.it',
    name: 'Marco Rossi',
    company: 'Insurance Group Italia',
    companySize: 3500,
    industry: 'Finance',
    country: 'IT',
    source: 'organic',
    role: 'Risk Manager'
  },
  {
    email: 'data@retail-chain.de',
    name: 'Lisa Weber',
    company: 'Retail Chain Deutschland',
    companySize: 600,
    industry: 'Retail',
    country: 'DE',
    source: 'referral',
    role: 'Data Protection Officer'
  },
  {
    email: 'ai@automotive.de',
    name: 'Thomas Becker',
    company: 'Automotive Innovation GmbH',
    companySize: 4200,
    industry: 'Automotive',
    country: 'DE',
    source: 'organic',
    role: 'AI Director'
  }
];

async function createDemoLeads() {
  console.log('🎯 Creating demo leads for automation testing...');
  console.log('');
  
  let created = 0;
  let errors = 0;
  
  for (const lead of demoLeads) {
    try {
      console.log(`📝 Creating lead: ${lead.name} (${lead.company})`);
      
      // Create lead
      const result = await upsertLead(lead);
      
      console.log(`   ✅ Lead created with score: ${result.score} (Grade ${result.grade})`);
      console.log(`   📊 Qualification: ${result.qualification}`);
      
      // Trigger welcome sequence
      await triggerNurturingSequence(lead.email, 'welcome');
      console.log(`   📧 Welcome email sequence triggered`);
      
      created++;
      console.log('');
      
      // Small delay to avoid overwhelming the system
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.error(`   ❌ Error creating lead ${lead.email}:`, error);
      errors++;
    }
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 Demo Leads Creation Summary:');
  console.log(`   ✅ Created: ${created}`);
  console.log(`   ❌ Errors: ${errors}`);
  console.log(`   📧 Email sequences triggered: ${created}`);
  console.log('');
  console.log('🚀 Automation will process these leads in the next cycle (every 5 minutes)');
  console.log('');
  console.log('📈 Monitor at:');
  console.log('   - /admin/lead-intelligence (Hot Leads)');
  console.log('   - /admin/automation-control (Automation Metrics)');
  console.log('   - /admin/referrals (Viral Growth)');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

createDemoLeads().then(() => {
  console.log('✅ Demo leads created successfully!');
  process.exit(0);
}).catch((error) => {
  console.error('❌ Failed to create demo leads:', error);
  process.exit(1);
});
