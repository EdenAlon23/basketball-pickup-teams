import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { courts } from '@/db/schema';
import { jsonError, requireProfile } from '@/lib/auth';
import { parseCoordText } from '@/models/court';
import { fetchWeatherForecast, readWeatherConfig, resolveForecastCoordinates } from '@/services/weather';

/**
 * GET /api/weather?day=YYYY-MM-DD&courtId=...
 * Optional startsAt/endsAt ISO to narrow the advisory window.
 * Clerk session required. Returns advisory for outdoor courts (or outdoor=1).
 */
export async function GET(request: Request) {
  try {
    await requireProfile();
    const url = new URL(request.url);
    const day = url.searchParams.get('day') ?? '';
    const courtId = url.searchParams.get('courtId');
    const startsAtRaw = url.searchParams.get('startsAt');
    const endsAtRaw = url.searchParams.get('endsAt');
    const outdoorParam = url.searchParams.get('outdoor');

    const config = readWeatherConfig();
    if (!config) {
      return Response.json(
        {
          error: 'Weather is not configured. Set FACILITY_LAT and FACILITY_LNG (Open-Meteo default). See .env.example.',
          code: 'NOT_CONFIGURED',
        },
        { status: 503 },
      );
    }

    let courtRow: typeof courts.$inferSelect | null = null;
    if (courtId) {
      const db = getDb();
      const found = await db.query.courts.findFirst({ where: eq(courts.id, courtId) });
      if (!found) {
        return Response.json({ error: 'Court not found' }, { status: 404 });
      }
      courtRow = found;
    }

    const coords = resolveForecastCoordinates(
      courtRow ? { latitude: parseCoordText(courtRow.latitude), longitude: parseCoordText(courtRow.longitude) } : null,
      config,
    );

    let outdoor = courtRow ? courtRow.isOutdoor : outdoorParam !== '0';
    if (outdoorParam === '1') {
      outdoor = true;
    }
    if (outdoorParam === '0') {
      outdoor = false;
    }

    const startsAt = startsAtRaw ? new Date(startsAtRaw) : undefined;
    const endsAt = endsAtRaw ? new Date(endsAtRaw) : undefined;
    if (startsAtRaw && (!startsAt || Number.isNaN(startsAt.getTime()))) {
      return Response.json({ error: 'startsAt must be ISO datetime' }, { status: 400 });
    }
    if (endsAtRaw && (!endsAt || Number.isNaN(endsAt.getTime()))) {
      return Response.json({ error: 'endsAt must be ISO datetime' }, { status: 400 });
    }

    const result = await fetchWeatherForecast(
      {
        latitude: coords.latitude,
        longitude: coords.longitude,
        day,
        ...(startsAt ? { startsAt } : {}),
        ...(endsAt ? { endsAt } : {}),
        outdoor,
      },
      config,
    );

    if (!result.ok) {
      const status = result.code === 'INVALID_INPUT' ? 400 : result.code === 'NOT_CONFIGURED' ? 503 : 502;
      return Response.json({ error: result.message, code: result.code }, { status });
    }

    return Response.json({
      provider: result.provider,
      latitude: coords.latitude,
      longitude: coords.longitude,
      outdoor,
      advisory: result.advisory,
      points: result.points,
    });
  } catch (error) {
    return jsonError(error);
  }
}
