import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { 
  Album, 
  AlbumDTO, 
  AlbumRequestDTO, 
  AlbumResponseDTO, 
  AddSongToAlbumDTO
} from '../models/albums.model';
import { Observable } from 'rxjs';
import { ApiRoutes } from '../config/route-paths';
import { ApiConnectionService } from './api-connection.service';
import { SongAlbumDTO, SongDTO } from '../models/song.model';

@Injectable({
  providedIn: 'root'
})
export class AlbumsService {
  constructor(private apiConnectionService: ApiConnectionService) { }

  getAll(): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}`);
  }

  getById(id: number): Observable<AlbumResponseDTO> {
    return this.apiConnectionService.get<AlbumResponseDTO>(`${ApiRoutes.albums}/${id}`);
  }

  searchAlbumGenre(query: string): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/searchGenre`, false, { query });
  }

  searchAlbum(query: string): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/search`, false, { query });
  }

  getArtistAlbums(artistId: number): Observable<AlbumResponseDTO[]> {
    return this.apiConnectionService.get<AlbumResponseDTO[]>(`${ApiRoutes.albums}/artist/${artistId}`);
  }

  getAlbumSongs(albumId: number): Observable<SongAlbumDTO[]> {
    return this.apiConnectionService.get<SongAlbumDTO[]>(`${ApiRoutes.albums}/${albumId}/songs`);
  }

  createAlbum(album: AlbumRequestDTO): Observable<void> {
    return this.apiConnectionService.post<void>(`${ApiRoutes.albums}`, album, true);
  }

  deleteAlbum(id: number): Observable<void> {
    return this.apiConnectionService.delete<void>(`${ApiRoutes.albums}/${id}`, true);
  }

  updateAlbum(album: AlbumDTO): Observable<void> {
    return this.apiConnectionService.put<void>(`${ApiRoutes.albums}`, album, true);
  }

  addAlbumSong(request: AddSongToAlbumDTO): Observable<void> {
    return this.apiConnectionService.post<void>(`${ApiRoutes.albums}/addSong`, request, true);
  }

  removeSongFromAlbum(songId: number): Observable<void> {
    return this.apiConnectionService.delete<void>(`${ApiRoutes.albums}/removeSong/${songId}`, true);
  }

  getSongAlbum(songId: number): Observable<AlbumResponseDTO> {
    return this.apiConnectionService.get<AlbumResponseDTO>(`${ApiRoutes.albums}/song/${songId}/album`);
  }

  getAlbumPhotoUrl(id: number): string {
    return `${environment.apiUrl}/${ApiRoutes.albums}/photo/${id}`;
  }
}
