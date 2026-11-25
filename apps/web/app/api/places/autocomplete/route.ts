import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit, getClientIp } from '@/lib/server/rateLimit';

export async function GET(req: NextRequest) {
  const limited = checkRateLimit(`places:${getClientIp(req)}`, 30, 60_000);
  if (limited) return limited;

  const q = new URL(req.url).searchParams.get('q')?.trim() || '';
  if (q.length < 3) {
    return NextResponse.json({ success: true, suggestions: [] });
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (apiKey) {
    try {
      const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'places.displayName,places.formattedAddress,places.googleMapsUri,places.nationalPhoneNumber,places.websiteUri',
        },
        body: JSON.stringify({ textQuery: q, maxResultCount: 5 }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.places) && data.places.length > 0) {
          const suggestions = data.places.map((p: any) => ({
            name: p.displayName?.text || q,
            address: p.formattedAddress || '',
            mapsUrl:
              p.googleMapsUri ||
              `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.formattedAddress || q)}`,
            phone: p.nationalPhoneNumber || '',
            website: p.websiteUri || '',
          }));
          return NextResponse.json({ success: true, suggestions });
        }
      }
    } catch {
      // fall through to OpenStreetMap Nominatim
    }
  }

  try {
    const osmRes = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(q)}`,
      { headers: { 'User-Agent': 'inviteo-app/2.0' } }
    );
    if (osmRes.ok) {
      const rows = await osmRes.json();
      const suggestions = (Array.isArray(rows) ? rows : []).map((row: any) => ({
        name: String(row.display_name || '').split(',')[0] || q,
        address: String(row.display_name || ''),
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(row.display_name || q)}`,
        phone: '',
        website: '',
      }));
      return NextResponse.json({ success: true, suggestions });
    }
  } catch {
    // ignore network failure
  }

  return NextResponse.json({ success: true, suggestions: [] });
}
