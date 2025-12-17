import { useState, useEffect } from 'react';
import { Wifi, WifiOff, RefreshCw, Cloud, CloudOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { toast } from 'sonner';
import { isOnline, onStatusChange, getSyncStatus, type SyncQueueItem, syncWithServer } from '@/lib/offlineSync';
import { useTranslation } from '@/lib/i18n';

interface OfflineStatusProps {
  onSync?: (item: SyncQueueItem) => Promise<boolean>;
  className?: string;
}

export function OfflineStatus({ onSync, className }: OfflineStatusProps) {
  const { t } = useTranslation();
  const [online, setOnline] = useState(isOnline());
  const [pendingChanges, setPendingChanges] = useState(0);
  const [lastSync, setLastSync] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    // Listen for online/offline changes
    const unsubscribe = onStatusChange((status) => {
      setOnline(status);
      if (status) {
        toast.success('Verbindung wiederhergestellt');
      } else {
        toast.warning('Offline-Modus aktiviert');
      }
    });

    // Get initial sync status
    getSyncStatus().then((status) => {
      setPendingChanges(status.pendingChanges);
      setLastSync(status.lastSync);
    });

    // Poll for sync status changes
    const interval = setInterval(async () => {
      const status = await getSyncStatus();
      setPendingChanges(status.pendingChanges);
      setLastSync(status.lastSync);
    }, 5000);

    return () => {
      unsubscribe();
      clearInterval(interval);
    };
  }, []);

  const handleSync = async () => {
    if (!online || !onSync) return;

    setIsSyncing(true);
    try {
      const result = await syncWithServer(onSync);
      
      if (result.synced > 0) {
        toast.success(`${result.synced} Änderungen synchronisiert`);
      }
      if (result.failed > 0) {
        toast.error(`${result.failed} Änderungen konnten nicht synchronisiert werden`);
      }

      const status = await getSyncStatus();
      setPendingChanges(status.pendingChanges);
      setLastSync(status.lastSync);
    } catch (error) {
      console.error('Sync error:', error);
      toast.error('Synchronisierung fehlgeschlagen');
    } finally {
      setIsSyncing(false);
    }
  };

  const formatLastSync = (timestamp: number | null) => {
    if (!timestamp) return 'Nie';
    
    const diff = Date.now() - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Gerade eben';
    if (minutes < 60) return `Vor ${minutes} Min.`;
    if (hours < 24) return `Vor ${hours} Std.`;
    return `Vor ${days} Tagen`;
  };

  return (
    <TooltipProvider>
      <div className={`flex items-center gap-2 ${className}`}>
        {/* Online/Offline Status */}
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
              online 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}>
              {online ? (
                <>
                  <Wifi className="h-3 w-3" />
                  <span>Online</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3" />
                  <span>Offline</span>
                </>
              )}
            </div>
          </TooltipTrigger>
          <TooltipContent>
            <p>{online ? 'Verbunden mit dem Server' : 'Keine Internetverbindung'}</p>
          </TooltipContent>
        </Tooltip>

        {/* Pending Changes Badge */}
        {pendingChanges > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="secondary" className="flex items-center gap-1">
                <CloudOff className="h-3 w-3" />
                {pendingChanges}
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>{pendingChanges} ausstehende Änderungen</p>
              <p className="text-xs text-muted-foreground">
                Letzte Sync: {formatLastSync(lastSync)}
              </p>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Sync Button */}
        {online && pendingChanges > 0 && onSync && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSync}
                disabled={isSyncing}
                className="h-7 px-2"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Jetzt synchronisieren</p>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Synced Status */}
        {online && pendingChanges === 0 && lastSync && (
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Cloud className="h-3 w-3" />
                <span>Synchronisiert</span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>Alle Daten sind synchronisiert</p>
              <p className="text-xs text-muted-foreground">
                Letzte Sync: {formatLastSync(lastSync)}
              </p>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}
