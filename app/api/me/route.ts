import { jsonError, requireProfile } from '@/lib/auth';

/** Current app profile role for the calendar UI (authoritative Neon role). */
export async function GET() {
  try {
    const profile = await requireProfile();
    return Response.json({
      id: profile.id,
      role: profile.role,
      displayName: profile.displayName,
      rating: profile.rating,
    });
  } catch (error) {
    return jsonError(error);
  }
}
