type MapsLinks = {
  openUrl: string;
  embedUrl: string | null;
  query: string;
};

type CourtLocationProps = {
  name: string;
  locationNotes?: string | null;
  isOutdoor?: boolean;
  maps: MapsLinks | null;
};

/** Compact Maps link + optional embed for a facility court. */
export function CourtLocation({ name, locationNotes, isOutdoor, maps }: CourtLocationProps) {
  return (
    <div className="court-location">
      <div className="court-location-meta">
        <strong>{name}</strong>
        {isOutdoor ? <span className="muted"> · outdoor</span> : null}
        {locationNotes ? <p className="muted">{locationNotes}</p> : null}
      </div>
      {maps ? (
        <div className="court-location-actions">
          <a href={maps.openUrl} target="_blank" rel="noreferrer">
            Open in Maps
          </a>
          {maps.embedUrl ? (
            <iframe
              title={`Map of ${name}`}
              className="court-map-embed"
              src={maps.embedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : null}
        </div>
      ) : (
        <p className="muted">No map location yet.</p>
      )}
    </div>
  );
}
