import type {
  CertificationTrack,
  ExamSetNumber,
  Locale,
} from "../shared/trackSchema.ts";

export function formatDomainAudioNumber(domainCode: string): string {
  const numeric = Number.parseInt(domainCode, 10);
  if (Number.isFinite(numeric) && numeric >= 0) {
    return String(numeric).padStart(2, "0");
  }
  return domainCode.trim().padStart(2, "0");
}

export function formatExamAudioNumber(examSet: ExamSetNumber): string {
  return String(examSet).padStart(2, "0");
}

export function buildExamAudioFilename(
  trackId: string,
  locale: Locale,
  examSet: ExamSetNumber = 1,
): string {
  return `${trackId}-${locale}-exam-${formatExamAudioNumber(examSet)}.mp3`;
}

export function buildAudioFilename(
  trackId: string,
  locale: Locale,
  domainCode?: string,
  examSet: ExamSetNumber = 1,
): string {
  if (domainCode !== undefined && domainCode.trim().length > 0) {
    return `${trackId}-${locale}-domain-${formatDomainAudioNumber(domainCode)}.mp3`;
  }
  return buildExamAudioFilename(trackId, locale, examSet);
}

export function buildExamAudioDownloadUrl(
  track: Pick<CertificationTrack, "id" | "audioReleaseBaseUrl">,
  locale: Locale,
  examSet: ExamSetNumber = 1,
): string | null {
  if (!track.audioReleaseBaseUrl) {
    return null;
  }
  const normalizedBase = track.audioReleaseBaseUrl.replace(/\/+$/, "");
  const filename = buildExamAudioFilename(track.id, locale, examSet);
  return `${normalizedBase}/${filename}`;
}

export function buildAudioDownloadUrl(
  track: Pick<CertificationTrack, "id" | "audioReleaseBaseUrl">,
  locale: Locale,
  domainCode?: string,
  examSet: ExamSetNumber = 1,
): string | null {
  if (!track.audioReleaseBaseUrl) {
    return null;
  }
  const normalizedBase = track.audioReleaseBaseUrl.replace(/\/+$/, "");
  const filename = buildAudioFilename(track.id, locale, domainCode, examSet);
  return `${normalizedBase}/${filename}`;
}
