// Lampensteuerung über die Home-Assistant-REST-API.
// ha = { url, token, entities: [] }, color z. B. "#ff8800". Bei Fehlern eine Exception.
async function call(ha, path, body) {
  const res = await fetch(ha.url + path, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${ha.token}`, 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
    targetAddressSpace: 'local', // erlaubt http im Heimnetz (Chrome/Edge)
    signal: AbortSignal.timeout(8000)
  });
  if (res.status === 401) throw new Error('Token ungültig');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export const sendColor = (ha, color) => call(ha, '/api/services/light/turn_on', {
  entity_id: ha.entities,
  rgb_color: [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
});

// Alle Lampen, die Farben können
export async function listLights(ha) {
  const states = await call(ha, '/api/states');
  return states
    .filter(s => s.entity_id.startsWith('light.') &&
      s.attributes.supported_color_modes?.some(m => ['hs', 'rgb', 'rgbw', 'rgbww', 'xy'].includes(m)))
    .map(s => ({ id: s.entity_id, name: s.attributes.friendly_name || s.entity_id }));
}
