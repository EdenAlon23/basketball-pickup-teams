import type { Reservation, ReservationPartyType, ReservationSessionType, ReservationStatus } from '@/db/schema';

export type ReservationDto = {
  id: string;
  courtId: string;
  partyType: ReservationPartyType;
  groupId: string | null;
  individualId: string | null;
  startsAt: string;
  endsAt: string;
  sessionType: ReservationSessionType;
  status: ReservationStatus;
  title: string | null;
  createdByProfileId: string | null;
  googleCalendarEventId: string | null;
};

export function toReservationDto(row: Reservation): ReservationDto {
  return {
    id: row.id,
    courtId: row.courtId,
    partyType: row.partyType,
    groupId: row.groupId,
    individualId: row.individualId,
    startsAt: row.startsAt.toISOString(),
    endsAt: row.endsAt.toISOString(),
    sessionType: row.sessionType,
    status: row.status,
    title: row.title,
    createdByProfileId: row.createdByProfileId,
    googleCalendarEventId: row.googleCalendarEventId,
  };
}
