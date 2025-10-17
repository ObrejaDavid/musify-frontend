import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiConnectionService } from './api-connection.service';
import { 
  SongDTO,
  SongCreationDTO, 
  SongUpdateDTO, 
  SongWithAlternativeTitlesDTO, 
  AlternativeTitlesSongDTO,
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

  // GET /api/Song
  getAll(): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(ApiRoutes.song);
  }

  // GET /api/Song/{id}
  getById(id: number): Observable<SongDTO> {
    return this.api.get<SongDTO>(`${ApiRoutes.song}/${id}`);
  }

  // POST /api/Song
  createSong(song: SongCreationDTO): Observable<SongDTO> {
    return this.api.post<SongDTO>(ApiRoutes.song, song, true);
  }

  // PUT /api/Song/{id}
  updateSong(id: number, song: SongUpdateDTO): Observable<void> {
    return this.api.put<void>(`${ApiRoutes.song}/${id}`, song, true);
  }

  // DELETE /api/Song/{id}
  deleteSong(id: number): Observable<void> {
    return this.api.delete<void>(`${ApiRoutes.song}/${id}`, true);
  }

  // GET /api/Song/trending
  getTrending(): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(`${ApiRoutes.song}/trending`);
  }

  // GET /api/Song/artist/{artistId}
  getSongsByArtistId(artistId: number): Observable<SongDTO[]> {
    return this.api.get<SongDTO[]>(`${ApiRoutes.song}/artist/${artistId}`);
  }

  // GET /api/Song/search?name={name}
  search(name: string): Observable<SongWithAlternativeTitlesDTO[]> {
    return this.api.get<SongWithAlternativeTitlesDTO[]>(`${ApiRoutes.song}/search`, false, { name });
  }

  // PUT /api/Song/{id}/titles-alternative
  setAlternativeTitles(id: number, dto: AlternativeTitlesSongDTO): Observable<void> {
    return this.api.put<void>(`${ApiRoutes.song}/${id}/titles-alternative`, dto, true);
  }

  // GET /api/Song/streaming/{id} - Returns streaming URL
  getStreamingUrl(id: number): string {
    return `${environment.apiUrl}${ApiRoutes.song}/streaming/${id}`;
  }

  // GET /api/Song/photo/{id} - Returns photo URL
  getPhotoUrl(id: number): string {
    return `${environment.apiUrl}${ApiRoutes.song}/photo/${id}`;
  }
}


