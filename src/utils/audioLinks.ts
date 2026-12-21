import type { CertificationTrack, Locale } from "../shared/trackSchema.ts";

export function formatDomainAudioNumber(domainCode: string): string {
  const numeric = Number.parseInt(domainCode, 10);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return String(numeric).padStart(2, "0");
  }
  return domainCode.trim().padStart(2, "0");
}

export function buildAudioFilename(
  trackId: string,
  locale: Locale,
  domainCode?: string,
): string {
  if (domainCode !== undefined && domainCode.trim().length > 0) {
    return `${trackId}-${locale}-domain-${formatDomainAudioNumber(domainCode)}.mp3`;
  }
  return `${trackId}-${locale}-all.mp3`;
}

export function buildAudioDownloadUrl(
  track: Pick<CertificationTrack, "id" | "audioReleaseBaseUrl">,
  locale: Locale,
  domainCode?: string,
): string | null {
  if (!track.audioReleaseBaseUrl) {
    return null;
  }
  const normalizedBase = track.audioReleaseBaseUrl.replace(/\/+$/, "");
  const filename = buildAudioFilename(track.id, locale, domainCode);
  return `${normalizedBase}/${filename}`;
}
