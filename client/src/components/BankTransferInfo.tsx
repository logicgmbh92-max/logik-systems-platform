/**
 * Bank Transfer Information Component
 * 
 * Displays Wise bank account details for customers who prefer bank transfer over credit card.
 */

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface BankTransferInfoProps {
  planName: string;
  amount: number;
  currency?: string;
  interval?: "monthly" | "yearly";
}

export function BankTransferInfo({ planName, amount, currency = "EUR", interval = "monthly" }: BankTransferInfoProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const bankDetails = {
    accountHolder: "LOGIK SYSTEMS GMBH",
    iban: "BE09 9057 8667 5057",
    bic: "TRWIBEB1XXX",
    bankName: "Wise",
    bankAddress: "Rue du Trône 100, 3rd floor, 1050 Brussels, Belgium",
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedField(fieldName);
      toast.success(`${fieldName} kopiert!`);
      setTimeout(() => setCopiedField(null), 2000);
    });
  };

  const formatAmount = (cents: number) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: currency,
    }).format(cents / 100);
  };

  const reference = `LOGIK-${planName.toUpperCase()}-${Date.now().toString().slice(-6)}`;

  return (
    <Card className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-2 border-blue-200 dark:border-blue-800">
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold text-foreground mb-2">
            💳 Zahlung per Banküberweisung
          </h3>
          <p className="text-muted-foreground">
            Überweisen Sie den Betrag auf unser Wise-Konto. Nach Zahlungseingang wird Ihr Abonnement aktiviert.
          </p>
        </div>

        {/* Amount */}
        <div className="bg-white dark:bg-gray-900 rounded-lg p-4 text-center border border-blue-200 dark:border-blue-800">
          <div className="text-sm text-muted-foreground mb-1">Zu zahlender Betrag</div>
          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {formatAmount(amount)}
          </div>
          <div className="text-sm text-muted-foreground mt-1">
            {planName} Plan ({interval === "monthly" ? "Monatlich" : "Jährlich"})
          </div>
        </div>

        {/* Bank Details */}
        <div className="space-y-3">
          <div className="text-sm font-semibold text-foreground">Bankverbindung:</div>

          {/* Account Holder */}
          <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div>
              <div className="text-xs text-muted-foreground">Kontoinhaber</div>
              <div className="font-mono text-sm font-semibold">{bankDetails.accountHolder}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(bankDetails.accountHolder, "Kontoinhaber")}
            >
              {copiedField === "Kontoinhaber" ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* IBAN */}
          <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div>
              <div className="text-xs text-muted-foreground">IBAN</div>
              <div className="font-mono text-sm font-semibold">{bankDetails.iban}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(bankDetails.iban.replace(/\s/g, ""), "IBAN")}
            >
              {copiedField === "IBAN" ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* BIC */}
          <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div>
              <div className="text-xs text-muted-foreground">BIC/SWIFT</div>
              <div className="font-mono text-sm font-semibold">{bankDetails.bic}</div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(bankDetails.bic, "BIC")}
            >
              {copiedField === "BIC" ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Bank Name */}
          <div className="flex items-center justify-between bg-white dark:bg-gray-900 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
            <div>
              <div className="text-xs text-muted-foreground">Bank</div>
              <div className="font-mono text-sm font-semibold">{bankDetails.bankName}</div>
              <div className="text-xs text-muted-foreground mt-1">{bankDetails.bankAddress}</div>
            </div>
          </div>

          {/* Reference */}
          <div className="flex items-center justify-between bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-3 border border-yellow-200 dark:border-yellow-800">
            <div>
              <div className="text-xs text-yellow-700 dark:text-yellow-400 font-semibold">
                ⚠️ Verwendungszweck (wichtig!)
              </div>
              <div className="font-mono text-sm font-semibold text-yellow-900 dark:text-yellow-200">
                {reference}
              </div>
              <div className="text-xs text-yellow-600 dark:text-yellow-500 mt-1">
                Bitte unbedingt angeben, damit wir Ihre Zahlung zuordnen können
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(reference, "Verwendungszweck")}
            >
              {copiedField === "Verwendungszweck" ? (
                <Check className="w-4 h-4 text-green-500" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-sm text-blue-900 dark:text-blue-200 mb-2">
            📋 Nächste Schritte:
          </h4>
          <ol className="text-sm text-blue-800 dark:text-blue-300 space-y-1 list-decimal list-inside">
            <li>Kopieren Sie die Bankdaten (IBAN, BIC, Verwendungszweck)</li>
            <li>Überweisen Sie den Betrag über Ihre Bank</li>
            <li>Nach Zahlungseingang (1-3 Werktage) aktivieren wir Ihr Abonnement</li>
            <li>Sie erhalten eine Bestätigungs-E-Mail mit Ihren Zugangsdaten</li>
          </ol>
        </div>

        {/* Contact */}
        <div className="text-center text-sm text-muted-foreground">
          <p>
            Fragen? Kontaktieren Sie uns:{" "}
            <a href="mailto:info@logik-systems.com" className="text-primary hover:underline">
              info@logik-systems.com
            </a>
          </p>
        </div>
      </div>
    </Card>
  );
}
