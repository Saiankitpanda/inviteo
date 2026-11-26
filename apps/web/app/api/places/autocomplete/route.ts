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

  const FALLBACK_VENUES = [
    { name: 'Sun-n-Sand Hotel', address: '39, Juhu Rd, Juhu Beach, Mumbai, Maharashtra 400049, India' },
    { name: 'Taj Lands End', address: 'Bandstand, Bandra West, Mumbai, Maharashtra 400050, India' },
    { name: 'Skyline Terrace', address: '100 Feet Rd, Indiranagar, Bengaluru, Karnataka 560038, India' },
    { name: 'The Oberoi', address: 'Dr Zakir Hussain Marg, New Delhi, Delhi 110003, India' },
    { name: 'Royal Courtyard', address: 'Fateh Sagar Lake Rd, Udaipur, Rajasthan 313001, India' },
    { name: 'Ashwem Beach Shack', address: 'Ashwem Beach Rd, Pernem, Goa 403527, India' },
  ];
  const lower = q.toLowerCase();
  const matched = FALLBACK_VENUES.filter(
    (v) => v.name.toLowerCase().includes(lower) || v.address.toLowerCase().includes(lower)
  ).map((v) => ({
    ...v,
    mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${v.name}, ${v.address}`)}`,
    phone: '',
    website: '',
  }));

  if (matched.length > 0) {
    return NextResponse.json({ success: true, suggestions: matched });
  }

  return NextResponse.json({
    success: true,
    suggestions: [
      {
        name: q,
        address: `${q} (Attach Google Maps directions)`,
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
        phone: '',
        website: '',
      },
    ],
  });
}
