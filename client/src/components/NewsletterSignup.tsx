/**
 * Newsletter-Anmeldung-Komponente
 * 
 * Mailchimp-Integration mit Double-Opt-In.
 */

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Check } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

interface NewsletterSignupProps {
  variant?: 'inline' | 'card';
  className?: string;
}

export function NewsletterSignup({ variant = 'inline', className = '' }: NewsletterSignupProps) {
  const [email, setEmail] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const subscribeMutation = trpc.newsletter.subscribe.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      setEmail('');
      toast.success('Fast geschafft! Bitte bestätigen Sie Ihre E-Mail-Adresse.');
    },
    onError: (error: any) => {
      toast.error(error.message || 'Fehler bei der Anmeldung. Bitte versuchen Sie es erneut.');
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error('Bitte geben Sie eine E-Mail-Adresse ein.');
      return;
    }

    subscribeMutation.mutate({ email });
  };

  if (variant === 'card') {
    return (
      <div className={`bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-8 ${className}`}>
        <div className="flex items-start gap-4 mb-6">
          <div className="p-3 bg-primary/10 rounded-lg">
            <Mail className="w-6 h-6 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold mb-2 text-foreground">
              Bleiben Sie auf dem Laufenden
            </h3>
            <p className="text-muted-foreground">
              Erhalten Sie Updates zum EU AI Act, Compliance-Tipps und exklusive Insights direkt in Ihr Postfach.
            </p>
          </div>
        </div>

        {isSubmitted ? (
          <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
            <Check className="w-5 h-5 text-green-600" />
            <p className="text-sm text-green-800">
              Vielen Dank! Bitte bestätigen Sie Ihre E-Mail-Adresse, um die Anmeldung abzuschließen.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-3">
            <Input
              type="email"
              placeholder="ihre@email.de"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1"
              disabled={subscribeMutation.isPending}
            />
            <Button
              type="submit"
              disabled={subscribeMutation.isPending}
            >
              {subscribeMutation.isPending ? 'Wird gesendet...' : 'Anmelden'}
            </Button>
          </form>
        )}

        <p className="text-xs text-muted-foreground mt-4">
          Mit der Anmeldung stimmen Sie unseren{' '}
          <a href="/privacy" className="text-primary hover:underline">
            Datenschutzbestimmungen
          </a>{' '}
          zu. Sie können sich jederzeit abmelden.
        </p>
      </div>
    );
  }

  // Inline variant
  return (
    <div className={className}>
      {isSubmitted ? (
        <div className="flex items-center gap-3 p-4 bg-green-50 border border-green-200 rounded-lg">
          <Check className="w-5 h-5 text-green-600" />
          <p className="text-sm text-green-800">
            Vielen Dank! Bitte bestätigen Sie Ihre E-Mail-Adresse.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <Input
            type="email"
            placeholder="ihre@email.de"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1"
            disabled={subscribeMutation.isPending}
          />
          <Button
            type="submit"
            disabled={subscribeMutation.isPending}
          >
            {subscribeMutation.isPending ? 'Wird gesendet...' : 'Anmelden'}
          </Button>
        </form>
      )}
    </div>
  );
}
