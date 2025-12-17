/**
 * Scheduled Export Service
 * Automatic exports (daily/weekly) sent via email
 */

import * as exportCenter from "./exportCenter";

export type ExportFrequency = 'daily' | 'weekly' | 'monthly' | 'once';
export type ExportDay = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export interface ScheduledExport {
  id: string;
  userId: number;
  name: string;
  description?: string;
  exportType: exportCenter.ExportType;
  format: exportCenter.ExportFormat;
  frequency: ExportFrequency;
  dayOfWeek?: ExportDay; // For weekly exports
  dayOfMonth?: number; // For monthly exports (1-28)
  timeOfDay: string; // HH:MM format
  recipients: string[]; // Email addresses
  filters?: exportCenter.ExportFilters;
  enabled: boolean;
  lastRun?: Date;
  nextRun?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduledExportRun {
  id: string;
  scheduledExportId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt: Date;
  completedAt?: Date;
  fileUrl?: string;
  fileSize?: number;
  error?: string;
  emailsSent: number;
}

// Generate unique ID
function generateId(): string {
  return `sch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Create scheduled export
export function createScheduledExport(
  userId: number,
  config: Omit<ScheduledExport, 'id' | 'userId' | 'lastRun' | 'nextRun' | 'createdAt' | 'updatedAt'>
): ScheduledExport {
  const now = new Date();
  const nextRun = calculateNextRun(config.frequency, config.timeOfDay, config.dayOfWeek, config.dayOfMonth);
  
  return {
    id: generateId(),
    userId,
    ...config,
    lastRun: undefined,
    nextRun,
    createdAt: now,
    updatedAt: now,
  };
}

// Calculate next run time
export function calculateNextRun(
  frequency: ExportFrequency,
  timeOfDay: string,
  dayOfWeek?: ExportDay,
  dayOfMonth?: number
): Date {
  const now = new Date();
  const [hours, minutes] = timeOfDay.split(':').map(Number);
  
  const nextRun = new Date(now);
  nextRun.setHours(hours, minutes, 0, 0);
  
  // If time has passed today, start from tomorrow
  if (nextRun <= now) {
    nextRun.setDate(nextRun.getDate() + 1);
  }
  
  switch (frequency) {
    case 'daily':
      // Already set to next occurrence
      break;
      
    case 'weekly':
      if (dayOfWeek) {
        const dayMap: Record<ExportDay, number> = {
          sunday: 0, monday: 1, tuesday: 2, wednesday: 3,
          thursday: 4, friday: 5, saturday: 6
        };
        const targetDay = dayMap[dayOfWeek];
        const currentDay = nextRun.getDay();
        const daysUntilTarget = (targetDay - currentDay + 7) % 7;
        if (daysUntilTarget === 0 && nextRun <= now) {
          nextRun.setDate(nextRun.getDate() + 7);
        } else {
          nextRun.setDate(nextRun.getDate() + daysUntilTarget);
        }
      }
      break;
      
    case 'monthly':
      if (dayOfMonth) {
        nextRun.setDate(dayOfMonth);
        if (nextRun <= now) {
          nextRun.setMonth(nextRun.getMonth() + 1);
        }
      }
      break;
      
    case 'once':
      // No recurrence
      break;
  }
  
  return nextRun;
}

// Update scheduled export
export function updateScheduledExport(
  schedule: ScheduledExport,
  updates: Partial<Omit<ScheduledExport, 'id' | 'userId' | 'createdAt'>>
): ScheduledExport {
  const updated = { ...schedule, ...updates, updatedAt: new Date() };
  
  // Recalculate next run if schedule changed
  if (updates.frequency || updates.timeOfDay || updates.dayOfWeek || updates.dayOfMonth) {
    updated.nextRun = calculateNextRun(
      updated.frequency,
      updated.timeOfDay,
      updated.dayOfWeek,
      updated.dayOfMonth
    );
  }
  
  return updated;
}

// Toggle scheduled export enabled/disabled
export function toggleScheduledExport(schedule: ScheduledExport): ScheduledExport {
  return {
    ...schedule,
    enabled: !schedule.enabled,
    updatedAt: new Date(),
  };
}

// Mark export as run
export function markExportRun(schedule: ScheduledExport): ScheduledExport {
  const now = new Date();
  return {
    ...schedule,
    lastRun: now,
    nextRun: schedule.frequency !== 'once' 
      ? calculateNextRun(schedule.frequency, schedule.timeOfDay, schedule.dayOfWeek, schedule.dayOfMonth)
      : undefined,
    updatedAt: now,
  };
}

// Create export run record
export function createExportRun(scheduledExportId: string): ScheduledExportRun {
  return {
    id: generateId(),
    scheduledExportId,
    status: 'pending',
    startedAt: new Date(),
    emailsSent: 0,
  };
}

// Get frequency name in German
export function getFrequencyName(frequency: ExportFrequency): string {
  const names: Record<ExportFrequency, string> = {
    daily: 'Täglich',
    weekly: 'Wöchentlich',
    monthly: 'Monatlich',
    once: 'Einmalig',
  };
  return names[frequency];
}

// Get day name in German
export function getDayName(day: ExportDay): string {
  const names: Record<ExportDay, string> = {
    monday: 'Montag',
    tuesday: 'Dienstag',
    wednesday: 'Mittwoch',
    thursday: 'Donnerstag',
    friday: 'Freitag',
    saturday: 'Samstag',
    sunday: 'Sonntag',
  };
  return names[day];
}

// Generate email content for scheduled export
export function generateExportEmailContent(
  schedule: ScheduledExport,
  run: ScheduledExportRun
): { subject: string; html: string } {
  const typeName = exportCenter.getExportTypeName(schedule.exportType);
  const formatName = exportCenter.getFormatName(schedule.format);
  
  const subject = `LOGIK SYSTEMS - ${schedule.name} (${typeName})`;
  
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 30px; border-radius: 8px 8px 0 0; }
        .content { background: #f8fafc; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; margin-top: 20px; }
        .footer { text-align: center; margin-top: 30px; color: #64748b; font-size: 12px; }
        .meta { background: white; padding: 15px; border-radius: 6px; margin: 20px 0; }
        .meta-item { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; }
        .meta-item:last-child { border-bottom: none; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1 style="margin: 0;">📊 Geplanter Export</h1>
          <p style="margin: 10px 0 0 0; opacity: 0.9;">${schedule.name}</p>
        </div>
        <div class="content">
          <p>Ihr geplanter Export wurde erfolgreich erstellt.</p>
          
          <div class="meta">
            <div class="meta-item">
              <span>Export-Typ:</span>
              <strong>${typeName}</strong>
            </div>
            <div class="meta-item">
              <span>Format:</span>
              <strong>${formatName}</strong>
            </div>
            <div class="meta-item">
              <span>Erstellt am:</span>
              <strong>${new Date(run.startedAt).toLocaleString('de-DE')}</strong>
            </div>
            ${run.fileSize ? `
            <div class="meta-item">
              <span>Dateigröße:</span>
              <strong>${exportCenter.formatFileSize(run.fileSize)}</strong>
            </div>
            ` : ''}
          </div>
          
          ${run.fileUrl ? `
          <a href="${run.fileUrl}" class="button">📥 Export herunterladen</a>
          ` : ''}
          
          <p style="margin-top: 30px; color: #64748b; font-size: 14px;">
            Dieser Export wird ${getFrequencyName(schedule.frequency).toLowerCase()} automatisch erstellt und an Sie gesendet.
          </p>
        </div>
        <div class="footer">
          <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
          <p>Sie erhalten diese E-Mail, weil Sie einen geplanten Export eingerichtet haben.</p>
        </div>
      </div>
    </body>
    </html>
  `;
  
  return { subject, html };
}

// Validate scheduled export configuration
export function validateScheduledExport(config: Partial<ScheduledExport>): string[] {
  const errors: string[] = [];
  
  if (!config.name || config.name.trim().length === 0) {
    errors.push('Name ist erforderlich');
  }
  
  if (!config.exportType) {
    errors.push('Export-Typ ist erforderlich');
  }
  
  if (!config.format) {
    errors.push('Format ist erforderlich');
  }
  
  if (!config.frequency) {
    errors.push('Häufigkeit ist erforderlich');
  }
  
  if (!config.timeOfDay || !/^\d{2}:\d{2}$/.test(config.timeOfDay)) {
    errors.push('Gültige Uhrzeit ist erforderlich (HH:MM)');
  }
  
  if (config.frequency === 'weekly' && !config.dayOfWeek) {
    errors.push('Wochentag ist für wöchentliche Exporte erforderlich');
  }
  
  if (config.frequency === 'monthly' && (!config.dayOfMonth || config.dayOfMonth < 1 || config.dayOfMonth > 28)) {
    errors.push('Gültiger Tag des Monats (1-28) ist für monatliche Exporte erforderlich');
  }
  
  if (!config.recipients || config.recipients.length === 0) {
    errors.push('Mindestens ein Empfänger ist erforderlich');
  }
  
  return errors;
}

// Get upcoming scheduled exports
export function getUpcomingExports(schedules: ScheduledExport[], limit: number = 5): ScheduledExport[] {
  return schedules
    .filter(s => s.enabled && s.nextRun)
    .sort((a, b) => (a.nextRun?.getTime() || 0) - (b.nextRun?.getTime() || 0))
    .slice(0, limit);
}
