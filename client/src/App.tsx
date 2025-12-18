import { Toaster } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Pricing from "./pages/Pricing";
import Dashboard from "./pages/dashboard/Dashboard";
import AISystems from "./pages/dashboard/AISystems";
import AGIDashboard from "./pages/AGIDashboard";
import AGIAdminPanel from "./pages/AGIAdminPanel";
import AdminPanel from "./pages/admin/AdminPanel";
import AdminEmailTemplates from "./pages/AdminEmailTemplates";
import AccountingExport from "./pages/admin/AccountingExport";
import AdminCashflow from "./pages/AdminCashflow";
import PipelineMonitoring from "./pages/admin/PipelineMonitoring";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Impressum from "./pages/Impressum";
import Datenschutz from "./pages/Datenschutz";
import AGB from "./pages/AGB";
import Widerruf from "./pages/Widerruf";
import SoulDashboard from "./pages/dashboard/SoulDashboard";
import SuperintelligenceDashboard from "./pages/dashboard/SuperintelligenceDashboard";
import APIPlayground from "./pages/APIPlayground";
import Onboarding from "./pages/Onboarding";
import RiskAssessmentWizard from "./pages/RiskAssessmentWizard";
import ComplianceReports from "./pages/ComplianceReports";
import TeamManagement from "./pages/TeamManagement";
import RegulationMonitoring from "./pages/RegulationMonitoring";
import APIDocumentation from "./pages/APIDocumentation";
import WebhookManagement from "./pages/WebhookManagement";
import WhiteLabelSettings from "./pages/WhiteLabelSettings";
import AnalyticsDashboard from "./pages/AnalyticsDashboard";
import Settings from "./pages/Settings";
import DocumentAnalysis from "./pages/DocumentAnalysis";
import IndustryTemplates from "./pages/IndustryTemplates";
import CertificationWorkflow from "./pages/CertificationWorkflow";
import NotifiedBodies from "./pages/NotifiedBodies";
import ComplianceCalendar from "./pages/ComplianceCalendar";
import AuditTrail from "./pages/AuditTrail";
import TenantManagement from "./pages/TenantManagement";
import ComplianceScoreDashboard from "./pages/ComplianceScoreDashboard";
import ComplianceRoadmap from "./pages/ComplianceRoadmap";
import Gamification from "./pages/Gamification";
import ComplianceChecklists from "./pages/ComplianceChecklists";
import ExportCenter from "./pages/ExportCenter";
import OnboardingWizard from "./pages/OnboardingWizard";
import BulkImport from "./pages/BulkImport";
import ComplianceTrend from "./pages/ComplianceTrend";
import DashboardCustomize from "./pages/DashboardCustomize";
import ReportSchedules from "./pages/ReportSchedules";
import ExternalIntegrations from "./pages/ExternalIntegrations";
import IntegrationSettings from "./pages/IntegrationSettings";
import DashboardTemplates from "./pages/DashboardTemplates";
import MicrosoftAppSetup from "./pages/MicrosoftAppSetup";
import ReportHistory from "./pages/ReportHistory";
import TemplateEditor from "./pages/TemplateEditor";
import CaseStudies from "./pages/CaseStudies";
import About from "./pages/About";
import Contact from "./pages/Contact";
import AdminContactInquiries from "./pages/AdminContactInquiries";
import MarketingDashboard from "./pages/admin/MarketingDashboard";
import ReferralProgram from "./pages/ReferralProgram";
import OutreachDashboard from "./pages/OutreachDashboard";
import AdminRevenueDashboard from "./pages/AdminRevenueDashboard";
import AdminChurnDashboard from "./pages/AdminChurnDashboard";
import AdminUpsellDashboard from "./pages/AdminUpsellDashboard";
import AdminForecastDashboard from "./pages/AdminForecastDashboard";
import AdminWebhookConfig from "./pages/AdminWebhookConfig";
import AdminCohortDashboard from "./pages/AdminCohortDashboard";
import AdminWinBackDashboard from "./pages/AdminWinBackDashboard";
import AdminABTestDashboard from "./pages/AdminABTestDashboard";
import AdminHealthScoreDashboard from "./pages/AdminHealthScoreDashboard";
import AdminPlaybooksDashboard from "./pages/admin/AdminPlaybooksDashboard";
import AdminCompetitorDashboard from "./pages/admin/AdminCompetitorDashboard";
import AdminCSMDashboard from "./pages/admin/AdminCSMDashboard";
import AGICommandCenter from "./pages/admin/AGICommandCenter";
import AutonomousModeDashboard from "./pages/admin/AutonomousModeDashboard";
import AutonomousControlDashboard from "./pages/AutonomousControlDashboard";
import NotificationPreferences from "./pages/admin/NotificationPreferences";
import RevenueMilestoneDashboard from "./pages/admin/RevenueMilestoneDashboard";
import { AGIComplianceChatbot } from "./components/AGIComplianceChatbot";
import { ReferralDashboard } from "./pages/ReferralDashboard";
import { LeadIntelligenceDashboard } from "./pages/LeadIntelligenceDashboard";
import { AutomationControlDashboard } from "./pages/AutomationControlDashboard";
import { AGISwarmDashboard } from "./pages/AGISwarmDashboard";
import { AGISwarmControlCenter } from "./pages/AGISwarmControlCenter";
import { AGIRealtimeDashboard } from "./pages/AGIRealtimeDashboard";
import AdminGrowthAnalytics from "./pages/AdminGrowthAnalytics";
import LeadMagnetDownload from "./pages/LeadMagnetDownload";
import IntegrityDashboard from "./pages/IntegrityDashboard";
import { APICredentialsSettings } from "./pages/APICredentialsSettings";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/onboarding"} component={Onboarding} />
      <Route path={"/pricing"} component={Pricing} />
      <Route path={"/case-studies"} component={CaseStudies} />
      <Route path={"/about"} component={About} />
      <Route path={"/contact"} component={Contact} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/dashboard/systems"} component={AISystems} />
      <Route path={"/dashboard/risk-assessment"} component={RiskAssessmentWizard} />
      <Route path={"/dashboard/reports"} component={ComplianceReports} />
      <Route path={"/dashboard/team"} component={TeamManagement} />
      <Route path={"/dashboard/regulations"} component={RegulationMonitoring} />
      <Route path={"/dashboard/api"} component={APIDocumentation} />
      <Route path={"/dashboard/webhooks"} component={WebhookManagement} />
      <Route path={"/dashboard/white-label"} component={WhiteLabelSettings} />
      <Route path={"/dashboard/analytics"} component={AnalyticsDashboard} />
      <Route path={"/dashboard/settings"} component={Settings} />
      <Route path={"/dashboard/documents"} component={DocumentAnalysis} />
      <Route path={"/dashboard/templates"} component={IndustryTemplates} />
      <Route path={"/dashboard/certification"} component={CertificationWorkflow} />
      <Route path={"/dashboard/notified-bodies"} component={NotifiedBodies} />
      <Route path={"/dashboard/calendar"} component={ComplianceCalendar} />
      <Route path={"/dashboard/audit"} component={AuditTrail} />
      <Route path={"/dashboard/tenants"} component={TenantManagement} />
      <Route path={"/dashboard/score"} component={ComplianceScoreDashboard} />
      <Route path={"/dashboard/roadmap"} component={ComplianceRoadmap} />
      <Route path={"/dashboard/achievements"} component={Gamification} />
      <Route path={"/dashboard/checklists"} component={ComplianceChecklists} />
      <Route path={"/dashboard/exports"} component={ExportCenter} />
      <Route path={"/onboarding-wizard"} component={OnboardingWizard} />
      <Route path={"/dashboard/bulk-import"} component={BulkImport} />
      <Route path={"/dashboard/trend"} component={ComplianceTrend} />
      <Route path={"/dashboard/customize"} component={DashboardCustomize} />
      <Route path={"/dashboard/report-schedules"} component={ReportSchedules} />
      <Route path={"/dashboard/integrations"} component={ExternalIntegrations} />
      <Route path={"/dashboard/integration-settings"} component={IntegrationSettings} />
      <Route path={"/dashboard/microsoft-setup"} component={MicrosoftAppSetup} />
      <Route path={"/dashboard/report-history"} component={ReportHistory} />
      <Route path={"/dashboard/template-editor"} component={TemplateEditor} />
      <Route path={"/dashboard/templates"} component={DashboardTemplates} />
      <Route path="/agi-dashboard" component={AGIDashboard} />
      <Route path="/agi-swarm-dashboard" component={AGISwarmDashboard} />
      <Route path={"/agi-admin"} component={AGIAdminPanel} />
      <Route path={"/admin"} component={AdminPanel} />
      <Route path={"/admin/email-templates"} component={AdminEmailTemplates} />
      <Route path={"/admin/accounting-export"} component={AccountingExport} />
      <Route path={"/admin/cashflow"} component={AdminCashflow} />
      <Route path={"/admin/pipeline-monitoring"} component={PipelineMonitoring} />
      <Route path={"/admin/contact-inquiries"} component={AdminContactInquiries} />
      <Route path={"/admin/marketing"} component={MarketingDashboard} />
      <Route path={"/admin/outreach"} component={OutreachDashboard} />
      <Route path={"/admin/revenue"} component={AdminRevenueDashboard} />
      <Route path={"/admin/churn"} component={AdminChurnDashboard} />
      <Route path={"/admin/upsell"} component={AdminUpsellDashboard} />
      <Route path={"/admin/forecast"} component={AdminForecastDashboard} />
      <Route path={"/admin/webhooks"} component={AdminWebhookConfig} />
      <Route path={"/admin/cohorts"} component={AdminCohortDashboard} />
      <Route path={"/admin/winback"} component={AdminWinBackDashboard} />
      <Route path={"/admin/abtest"} component={AdminABTestDashboard} />
      <Route path={"/admin/health"} component={AdminHealthScoreDashboard} />
      <Route path={"/admin/playbooks"} component={AdminPlaybooksDashboard} />
      <Route path={"/admin/competitors"} component={AdminCompetitorDashboard} />
      <Route path={"/admin/csm"} component={AdminCSMDashboard} />
      <Route path={"/admin/agi-command"} component={AGICommandCenter} />
      <Route path={"/admin/autonomous"} component={AutonomousModeDashboard} />
      <Route path={"/admin/autonomous-control"} component={AutonomousControlDashboard} />
      <Route path={"/agi-control-center"} component={AGISwarmControlCenter} />
      <Route path={"/agi-realtime"} component={AGIRealtimeDashboard} />
      <Route path={"/admin/notification-preferences"} component={NotificationPreferences} />
      <Route path={"/admin/revenue-milestone"} component={RevenueMilestoneDashboard} />
      <Route path={"/dashboard/referral"} component={ReferralProgram} />
      <Route path={"/admin/referrals"} component={ReferralDashboard} />
      <Route path={"/admin/lead-intelligence"} component={LeadIntelligenceDashboard} />
      <Route path={"/admin/automation-control"} component={AutomationControlDashboard} />
      <Route path={"/admin/growth-analytics"} component={AdminGrowthAnalytics} />
      <Route path={"/admin/integrity"} component={IntegrityDashboard} />
      <Route path={"/admin/api-credentials"} component={APICredentialsSettings} />
      <Route path={"/soul"} component={SoulDashboard} />
      <Route path={"/superintelligence"} component={SuperintelligenceDashboard} />
      <Route path={"/playground"} component={APIPlayground} />
      <Route path={"/blog"} component={Blog} />
      <Route path={"/blog/:slug"} component={BlogPost} />
      <Route path={"/download/:slug"} component={LeadMagnetDownload} />
      <Route path={"/impressum"} component={Impressum} />
      <Route path={"/datenschutz"} component={Datenschutz} />
      <Route path={"/agb"} component={AGB} />
      <Route path={"/widerruf"} component={Widerruf} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster position="top-right" />

          <Router />
          <AGIComplianceChatbot />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
