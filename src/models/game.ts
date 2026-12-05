import type { Game, GameStatus, GameTeam, GameWinner, PlayerGameStat } from '@/db/schema';

export type GameDto = {
  id: string;
  reservationId: string;
  groupId: string | null;
  status: GameStatus;
  winner: GameWinner | null;
  recordedByProfileId: string | null;
  playedAt: string | null;
  createdAt: string;
};

export type BoxScoreDto = {
  id: string;
  profileId: string;
  displayName: string | null;
  team: GameTeam;
  points: number;
  rebounds: number | null;
  assists: number | null;
};

export function toGameDto(row: Game): GameDto {
  return {
    id: row.id,
    reservationId: row.reservationId,
    groupId: row.groupId,
    status: row.status,
    winner: row.winner,
    recordedByProfileId: row.recordedByProfileId,
    playedAt: row.playedAt ? row.playedAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export function toBoxScoreDto(row: PlayerGameStat, displayName: string | null): BoxScoreDto {
  return {
    id: row.id,
    profileId: row.profileId,
    displayName,
    team: row.team,
    points: row.points,
    rebounds: row.rebounds,
    assists: row.assists,
  };
}
