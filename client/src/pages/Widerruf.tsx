export default function Widerruf() {
  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl py-16">
        <h1 className="text-4xl font-bold mb-8">Widerrufsbelehrung</h1>
        
        <div className="prose prose-slate dark:prose-invert max-w-none">
          <h2>Widerrufsrecht</h2>
          <p>
            Sie haben das Recht, binnen vierzehn Tagen ohne Angabe von Gründen diesen Vertrag zu 
            widerrufen.
          </p>
          <p>
            Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses.
          </p>
          <p>
            Um Ihr Widerrufsrecht auszuüben, müssen Sie uns
          </p>
          <p>
            <strong>LOGIK SYSTEMS GMBH</strong><br />
            Hristo Botev 78, St. 5, Wohnung 11<br />
            3000 Vratsa<br />
            Bulgarien<br />
            E-Mail: info@logik-systems.com<br />
            Telefon: +359 92 123456
          </p>
          <p>
            mittels einer eindeutigen Erklärung (z.B. ein mit der Post versandter Brief oder E-Mail) 
            über Ihren Entschluss, diesen Vertrag zu widerrufen, informieren. Sie können dafür das 
            beigefügte Muster-Widerrufsformular verwenden, das jedoch nicht vorgeschrieben ist.
          </p>
          <p>
            Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die Ausübung 
            des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.
          </p>

          <h2>Folgen des Widerrufs</h2>
          <p>
            Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von Ihnen 
            erhalten haben, einschließlich der Lieferkosten (mit Ausnahme der zusätzlichen Kosten, 
            die sich daraus ergeben, dass Sie eine andere Art der Lieferung als die von uns angebotene, 
            günstigste Standardlieferung gewählt haben), unverzüglich und spätestens binnen vierzehn 
            Tagen ab dem Tag zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags 
            bei uns eingegangen ist.
          </p>
          <p>
            Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der 
            ursprünglichen Transaktion eingesetzt haben, es sei denn, mit Ihnen wurde ausdrücklich 
            etwas anderes vereinbart; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte 
            berechnet.
          </p>
          <p>
            Haben Sie verlangt, dass die Dienstleistungen während der Widerrufsfrist beginnen soll, 
            so haben Sie uns einen angemessenen Betrag zu zahlen, der dem Anteil der bis zu dem 
            Zeitpunkt, zu dem Sie uns von der Ausübung des Widerrufsrechts hinsichtlich dieses 
            Vertrags unterrichten, bereits erbrachten Dienstleistungen im Vergleich zum Gesamtumfang 
            der im Vertrag vorgesehenen Dienstleistungen entspricht.
          </p>

          <h2>Besondere Hinweise</h2>
          <p>
            <strong>Vorzeitiges Erlöschen des Widerrufsrechts:</strong> Das Widerrufsrecht erlischt 
            bei einem Vertrag zur Erbringung von Dienstleistungen, wenn der Unternehmer die 
            Dienstleistung vollständig erbracht hat und mit der Ausführung der Dienstleistung erst 
            begonnen hat, nachdem der Verbraucher dazu seine ausdrückliche Zustimmung gegeben hat 
            und gleichzeitig seine Kenntnis davon bestätigt hat, dass er sein Widerrufsrecht bei 
            vollständiger Vertragserfüllung durch den Unternehmer verliert.
          </p>

          <h2>Muster-Widerrufsformular</h2>
          <div className="p-6 bg-muted rounded-lg my-6">
            <p className="font-semibold mb-4">
              (Wenn Sie den Vertrag widerrufen wollen, dann füllen Sie bitte dieses Formular aus 
              und senden Sie es zurück.)
            </p>
            <div className="space-y-2">
              <p>An:</p>
              <p>
                <strong>LOGIK SYSTEMS GMBH</strong><br />
                Hristo Botev 78, St. 5, Wohnung 11<br />
                3000 Vratsa<br />
                Bulgarien<br />
                E-Mail: info@logik-systems.com<br />
                Telefon: +359 92 123456
              </p>
              <p className="mt-4">
                Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über 
                die Erbringung der folgenden Dienstleistung (*)
              </p>
              <p>Bestellt am (*) / erhalten am (*)</p>
              <p>Name des/der Verbraucher(s)</p>
              <p>Anschrift des/der Verbraucher(s)</p>
              <p>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier)</p>
              <p>Datum</p>
              <p className="text-sm mt-4">(*) Unzutreffendes streichen.</p>
            </div>
          </div>

          <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              <strong>Hinweis:</strong> Diese Widerrufsbelehrung entspricht dem gesetzlichen 
              Muster gemäß Art. 246a § 1 Abs. 2 EGBGB. Sie sollte dennoch von einem Fachanwalt 
              überprüft werden, insbesondere im Hinblick auf die Besonderheiten Ihres 
              Geschäftsmodells (SaaS, Abonnement-Service).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
