import type { CertificationTrack } from "../shared/trackSchema.ts";
import { terraform004Track } from "./terraform-004/index.ts";

export const TRACKS: readonly CertificationTrack[] = [terraform004Track];

export function getTrackIds(): readonly string[] {
  return TRACKS.map((track) => track.id);
}

export function getTrackById(trackId: string): CertificationTrack | undefined {
  return TRACKS.find((track) => track.id === trackId);
}

export function getDefaultTrack(): CertificationTrack {
  const first = TRACKS[0];
  if (!first) {
    throw new Error("Track registry is empty. Register at least one CertificationTrack.");
  }
  return first;
}
