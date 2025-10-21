import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConnectionService } from './api-connection.service';
import { 
  SongDTO,
  SongCreationDTO, 
  SongUpdateDTO, 
  SongWithAlternativeTitlesDTO, 
  AlternativeTitlesSongDTO,
  WatchAgainSongDTO,
  // Legacy aliases
  BriefSongDTO,
  BriefSongCreationDTO,
  BriefSongUpdateDTO
} from '../models/song.model';
import { ApiRoutes } from '../config/route-paths';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SongService {
  constructor(private api: ApiConnectionService) {}

  getAll(): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(ApiRoutes.song);
  }

  getById(id: number): Observable<SongDTO> {
    return this.api.get<SongDTO>(`${ApiRoutes.song}/${id}`);
  }

  createSong(song: SongCreationDTO): Observable<SongDTO> {
    return this.api.post<SongDTO>(ApiRoutes.song, song, true);
  }

  updateSong(id: number, song: SongUpdateDTO): Observable<void> {
    return this.api.put<void>(`${ApiRoutes.song}/${id}`, song, true);
  }

  deleteSong(id: number): Observable<void> {
    return this.api.delete<void>(`${ApiRoutes.song}/${id}`, true);
  }

  getTrending(): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(`${ApiRoutes.song}/trending`);
  }

  getRecentlyPlayed(limit: number = 10): Observable<WatchAgainSongDTO[]> {
    return this.api.get<WatchAgainSongDTO[]>(`${ApiRoutes.song}/recently-played`, true, { limit: limit.toString() });
  }

  recordPlay(songId: number): Observable<void> {
    return this.api.post<void>(`${ApiRoutes.song}/record-play/${songId}`, {}, true);
  }

  getSongsByArtistId(artistId: number): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(`${ApiRoutes.song}/artist/${artistId}`);
  }

  search(name: string): Observable<SongWithAlternativeTitlesDTO[]> {
    return this.api.get<SongWithAlternativeTitlesDTO[]>(`${ApiRoutes.song}/search`, false, { name });
  }

  setAlternativeTitles(id: number, dto: AlternativeTitlesSongDTO): Observable<void> {
    return this.api.put<void>(`${ApiRoutes.song}/${id}/titles-alternative`, dto, true);
  }

  getStreamingUrl(id: number, playedAtUtc?: string, timezone?: string): string {
    const base = `${environment.apiUrl}/${ApiRoutes.song}/streaming/${id}`;
    try {
      const u = new URL(base, window.location.origin);
      if (playedAtUtc) u.searchParams.set('playedAtUtc', playedAtUtc);
      if (timezone) u.searchParams.set('timezone', timezone);
      return u.toString();
    } catch (err) {
      const params: string[] = [];
      if (playedAtUtc) params.push(`playedAtUtc=${encodeURIComponent(playedAtUtc)}`);
      if (timezone) params.push(`timezone=${encodeURIComponent(timezone)}`);
      return params.length ? `${base}?${params.join('&')}` : base;
    }
  }

  getSongPhotoUrl(id: number): string {
    return `${environment.apiUrl}/${ApiRoutes.song}/photo/${id}`;
  }
}


