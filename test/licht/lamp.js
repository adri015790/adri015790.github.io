// Lampensteuerung über einen Home-Assistant-Webhook (kein Token nötig).
// color ist ein String wie "#ff8800". Bei Fehlern eine Exception werfen.
export async function sendColor(config, color) {
  const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const res = await fetch(`${config.lampUrl}/api/webhook/${config.webhookId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ rgb }),
    targetAddressSpace: 'local', // erlaubt http im Heimnetz (Chrome/Edge)
    signal: AbortSignal.timeout(4000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
}
