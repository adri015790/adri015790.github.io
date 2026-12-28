// Lampensteuerung über die Home-Assistant-REST-API.
// ha = { url, token, entities: [] }, color z. B. "#ff8800". Bei Fehlern eine Exception.
async function call(ha, path, body) {
  const res = await fetch(ha.url + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${ha.token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    // nur für http nötig; bei https kann die Angabe die Anfrage blockieren
    ...(ha.url.startsWith('http:') && { targetAddressSpace: 'local' }),
    signal: AbortSignal.timeout(8000)
  });
  if (res.status === 401) throw new Error('Token ungültig');
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json();
}

// Jede Lampe einzeln, damit eine fehlerhafte die anderen nicht blockiert
export async function sendColor(ha, color) {
  if (!/^#[0-9a-f]{6}$/i.test(color)) throw new Error(`Farbe "${color}" muss wie #ff8800 aussehen`);
  const rgb_color = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const results = await Promise.allSettled(ha.entities.map(entity_id =>
    call(ha, '/api/services/light/turn_on', { entity_id, rgb_color })));
  const failed = results.flatMap((r, i) =>
    r.status === 'rejected' ? [`${ha.entities[i]} (${r.reason.message})`] : []);
  if (failed.length) throw new Error(failed.join(', '));
}

// Alle Lampen, die Farben können
export async function listLights(ha) {
  const states = await call(ha, '/api/states');
  return states
    .filter(s => s.entity_id.startsWith('light.') &&
      s.attributes.supported_color_modes?.some(m => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(m)))
    .map(s => ({ id: s.entity_id, name: s.attributes.friendly_name || s.entity_id }));
}
