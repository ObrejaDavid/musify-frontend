import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { 
  Album, 
  AlbumDTO, 
  AlbumRequestDTO, 
  AlbumResponseDTO, 
  AddSongToAlbumDTO,
  AlbumSongsDTO 
} from '../models/albums.model';
import { Observable } from 'rxjs';
import { ApiRoutes } from '../config/route-paths';
import { ApiConnectionService } from './api-connection.service';
import { SongDTO } from '../models/song.model';

@Injectable({
  providedIn: 'root'
})
export class AlbumsService {
  constructor(private apiConnectionService: ApiConnectionService) { }

  // GET /api/Album
  getAll(): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}`);
  }

  // GET /api/Album/{id}
  getById(id: number): Observable<AlbumResponseDTO> {
    return this.apiConnectionService.get<AlbumResponseDTO>(`${ApiRoutes.albums}/${id}`);
  }

  // GET /api/Album/searchGenre?query={query}
  searchAlbumGenre(query: string): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/searchGenre`, false, { query });
  }

  // GET /api/Album/search?query={query}
  searchAlbum(query: string): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/search`, false, { query });
  }

  // GET /api/Album/artist/{artistId}
  getArtistAlbums(artistId: number): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/artist/${artistId}`);
  }

  // GET /api/Album/{albumId}/songs
  getAlbumSongs(albumId: number): Observable<SongDTO[]> {
    return this.apiConnectionService.get<SongDTO[]>(`${ApiRoutes.albums}/${albumId}/songs`);
  }

  // POST /api/Album
  createAlbum(album: AlbumRequestDTO): Observable<void> {
    return this.apiConnectionService.post<void>(`${ApiRoutes.albums}`, album, true);
  }

  // DELETE /api/Album/{id}
  deleteAlbum(id: number): Observable<void> {
    return this.apiConnectionService.delete<void>(`${ApiRoutes.albums}/${id}`, true);
  }

  // PUT /api/Album
  updateAlbum(album: AlbumDTO): Observable<void> {
    return this.apiConnectionService.put<void>(`${ApiRoutes.albums}`, album, true);
  }

  // POST /api/Album/addSong
  addAlbumSong(request: AddSongToAlbumDTO): Observable<void> {
    return this.apiConnectionService.post<void>(`${ApiRoutes.albums}/addSong`, request, true);
  }

  // DELETE /api/Album/removeSong/{songId}
  removeSongFromAlbum(songId: number): Observable<void> {
    return this.apiConnectionService.delete<void>(`${ApiRoutes.albums}/removeSong/${songId}`, true);
  }

  // GET /api/Album/song/{songId}/album
  getSongAlbum(songId: number): Observable<AlbumResponseDTO> {
    return this.apiConnectionService.get<AlbumResponseDTO>(`${ApiRoutes.albums}/song/${songId}/album`);
  }

  // GET /api/Album/photo/{id} - Returns image URL
  getAlbumPhotoUrl(id: number): string {
    return `${environment.apiUrl}${ApiRoutes.albums}/photo/${id}`;
  }

  // GET /api/Album/{albumId}/songs/{songId}/position
  getAlbumSongPosition(albumId: number, songId: number): Observable<number> {
    return this.apiConnectionService.get<number>(`${ApiRoutes.albums}/${albumId}/songs/${songId}/position`, true);
  }

  // PUT /api/Album/updateSong
  updateAlbumSong(albumSong: AlbumSongsDTO): Observable<void> {
    return this.apiConnectionService.put<void>(`${ApiRoutes.albums}/updateSong`, albumSong, true);
  }

  // DELETE /api/Album/deleteSong
  deleteAlbumSong(albumSong: AlbumSongsDTO): Observable<void> {
    return this.apiConnectionService.delete<void>(`${ApiRoutes.albums}/deleteSong`, true, albumSong);
  }
}
