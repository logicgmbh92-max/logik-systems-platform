import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Bell, BellOff, CheckCircle, AlertCircle, Smartphone, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { useTranslation } from '@/lib/i18n';

interface NotificationPreferences {
  complianceAlerts: boolean;
  riskChanges: boolean;
  regulationUpdates: boolean;
  systemStatus: boolean;
  subscriptionUpdates: boolean;
}

const defaultPreferences: NotificationPreferences = {
  complianceAlerts: true,
  riskChanges: true,
  regulationUpdates: true,
  systemStatus: false,
  subscriptionUpdates: true,
};

export function PushNotificationSettings() {
  const { t } = useTranslation();
  const [isSupported, setIsSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);
  const [currentSubscription, setCurrentSubscription] = useState<PushSubscription | null>(null);

  // tRPC queries and mutations
  const { data: vapidData } = trpc.push.getPublicKey.useQuery();
  const { data: subscriptions, refetch: refetchSubscriptions } = trpc.push.getSubscriptions.useQuery();
  const subscribeMutation = trpc.push.subscribe.useMutation();
  const unsubscribeMutation = trpc.push.unsubscribe.useMutation();
  const sendTestMutation = trpc.push.sendTest.useMutation();

  useEffect(() => {
    // Check if push is supported
    const supported = 'serviceWorker' in navigator && 'PushManager' in window;
    setIsSupported(supported);

    if ('Notification' in window) {
      setPermission(Notification.permission);
    }

    // Load saved preferences from localStorage
    const saved = localStorage.getItem('notificationPreferences');
    if (saved) {
      try {
        setPreferences(JSON.parse(saved));
      } catch {
        // Use defaults
      }
    }

    // Get current subscription
    if (supported) {
      navigator.serviceWorker.ready.then((registration) => {
        registration.pushManager.getSubscription().then(setCurrentSubscription);
      });
    }
  }, []);

  const handleEnableNotifications = async () => {
    if (!vapidData?.publicKey) {
      toast.error('Push-Benachrichtigungen sind nicht konfiguriert');
      return;
    }

    try {
      // Request permission
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result !== 'granted') {
        toast.error(t('notifications.denied'));
        return;
      }

      // Subscribe to push
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidData.publicKey),
      });

      setCurrentSubscription(subscription);

      // Save to server
      const keys = subscription.toJSON().keys;
      if (keys) {
        await subscribeMutation.mutateAsync({
          endpoint: subscription.endpoint,
          keys: {
            p256dh: keys.p256dh!,
            auth: keys.auth!,
          },
        });
      }

      await refetchSubscriptions();
      toast.success(t('notifications.enabled'));
    } catch (error) {
      console.error('Error enabling notifications:', error);
      toast.error(t('notifications.error'));
    }
  };

  const handleDisableNotifications = async () => {
    if (!currentSubscription) return;

    try {
      // Unsubscribe from push
      await currentSubscription.unsubscribe();

      // Remove from server
      await unsubscribeMutation.mutateAsync({
        endpoint: currentSubscription.endpoint,
      });

      setCurrentSubscription(null);
      await refetchSubscriptions();
      toast.success('Benachrichtigungen deaktiviert');
    } catch (error) {
      console.error('Error disabling notifications:', error);
      toast.error('Fehler beim Deaktivieren');
    }
  };

  const handlePreferenceChange = (key: keyof NotificationPreferences, value: boolean) => {
    const newPreferences = { ...preferences, [key]: value };
    setPreferences(newPreferences);
    localStorage.setItem('notificationPreferences', JSON.stringify(newPreferences));
    toast.success(t('notifications.preferenceSaved'));
  };

  const handleTestNotification = async () => {
    if (!currentSubscription) {
      toast.error(t('notifications.enableFirst'));
      return;
    }

    try {
      await sendTestMutation.mutateAsync();
      toast.success(t('notifications.testSent'));
    } catch (error) {
      console.error('Error sending test:', error);
      toast.error('Fehler beim Senden der Test-Benachrichtigung');
    }
  };

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BellOff className="h-5 w-5" />
            {t('notifications.title')}
          </CardTitle>
          <CardDescription>{t('notifications.notSupported')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertCircle className="h-4 w-4" />
            <span>{t('notifications.browserNotSupported')}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  const isEnabled = permission === 'granted' && currentSubscription !== null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          {t('notifications.title')}
        </CardTitle>
        <CardDescription>{t('notifications.description')}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Permission Status */}
        <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
          <div className="flex items-center gap-3">
            {isEnabled ? (
              <CheckCircle className="h-5 w-5 text-green-500" />
            ) : (
              <AlertCircle className="h-5 w-5 text-yellow-500" />
            )}
            <div>
              <p className="font-medium">
                {isEnabled
                  ? t('notifications.statusEnabled')
                  : permission === 'denied'
                  ? t('notifications.statusDenied')
                  : t('notifications.statusPending')}
              </p>
              <p className="text-sm text-muted-foreground">
                {isEnabled
                  ? t('notifications.statusEnabledDesc')
                  : permission === 'denied'
                  ? t('notifications.statusDeniedDesc')
                  : t('notifications.statusPendingDesc')}
              </p>
            </div>
          </div>
          {!isEnabled && permission !== 'denied' && (
            <Button
              onClick={handleEnableNotifications}
              disabled={subscribeMutation.isPending}
            >
              {subscribeMutation.isPending ? t('common.loading') : t('notifications.enable')}
            </Button>
          )}
          {isEnabled && (
            <Button
              variant="outline"
              onClick={handleDisableNotifications}
              disabled={unsubscribeMutation.isPending}
            >
              <BellOff className="h-4 w-4 mr-2" />
              Deaktivieren
            </Button>
          )}
        </div>

        {/* Notification Preferences */}
        {isEnabled && (
          <div className="space-y-4">
            <h4 className="font-medium">{t('notifications.preferences')}</h4>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="compliance-alerts">{t('notifications.complianceAlerts')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('notifications.complianceAlertsDesc')}
                  </p>
                </div>
                <Switch
                  id="compliance-alerts"
                  checked={preferences.complianceAlerts}
                  onCheckedChange={(v) => handlePreferenceChange('complianceAlerts', v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="risk-changes">{t('notifications.riskChanges')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('notifications.riskChangesDesc')}
                  </p>
                </div>
                <Switch
                  id="risk-changes"
                  checked={preferences.riskChanges}
                  onCheckedChange={(v) => handlePreferenceChange('riskChanges', v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="regulation-updates">{t('notifications.regulationUpdates')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('notifications.regulationUpdatesDesc')}
                  </p>
                </div>
                <Switch
                  id="regulation-updates"
                  checked={preferences.regulationUpdates}
                  onCheckedChange={(v) => handlePreferenceChange('regulationUpdates', v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="system-status">{t('notifications.systemStatus')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('notifications.systemStatusDesc')}
                  </p>
                </div>
                <Switch
                  id="system-status"
                  checked={preferences.systemStatus}
                  onCheckedChange={(v) => handlePreferenceChange('systemStatus', v)}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="subscription-updates">{t('notifications.subscriptionUpdates')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('notifications.subscriptionUpdatesDesc')}
                  </p>
                </div>
                <Switch
                  id="subscription-updates"
                  checked={preferences.subscriptionUpdates}
                  onCheckedChange={(v) => handlePreferenceChange('subscriptionUpdates', v)}
                />
              </div>
            </div>

            {/* Active Subscriptions */}
            {subscriptions && subscriptions.length > 0 && (
              <div className="pt-4 border-t">
                <h4 className="font-medium mb-3">Aktive Geräte</h4>
                <div className="space-y-2">
                  {subscriptions.map((sub) => (
                    <div
                      key={sub.id}
                      className="flex items-center justify-between p-2 bg-muted/50 rounded"
                    >
                      <div className="flex items-center gap-2">
                        <Smartphone className="h-4 w-4" />
                        <span className="text-sm truncate max-w-[200px]">
                          {sub.endpoint.split('/').pop()?.slice(0, 20)}...
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {new Date(sub.createdAt).toLocaleDateString('de-DE')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Test Notification */}
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                onClick={handleTestNotification}
                disabled={sendTestMutation.isPending}
                className="w-full"
              >
                <Smartphone className="h-4 w-4 mr-2" />
                {sendTestMutation.isPending ? 'Sende...' : t('notifications.sendTest')}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Helper function to convert VAPID key
function urlBase64ToUint8Array(base64String: string): BufferSource {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray as BufferSource;
}
