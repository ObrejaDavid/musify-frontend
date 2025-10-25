import { Injectable } from '@angular/core';
import { ApiConnectionService } from '../services/api-connection.service';
import { Observable, catchError, of, throwError } from 'rxjs';
import { 
  PlaylistDTO,
  PlaylistCreateDTO,
  PlaylistUpdateDTO,
  PlaylistSongDTO,
  PlaylistAlbumDTO,
  PlaylistUserDTO,
  ReorderSongsDTO,
  SongDataForPlaylistDTO
} from '../models/playlists.model';
import { environment } from '../../environments/environment';
import { ApiRoutes } from '../config/route-paths';
import { NotificationService } from './notification.service';
import { NotificationMessages } from '../constants/notification-messages';

@Injectable({
  providedIn: 'root'
})
export class PlaylistService {
  private readonly apiUrl = environment.apiUrl;

  constructor(
    private apiConnection: ApiConnectionService,
    private notification: NotificationService
  ) {}

  getAllPlaylists(): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(ApiRoutes.playlists);
  }

  getPlaylistById(id: number): Observable<PlaylistDTO> {
    return this.apiConnection.get<PlaylistDTO>(`${ApiRoutes.playlists}/${id}`);
  }

  createPlaylist(dto: PlaylistCreateDTO): Observable<void> {
    return this.apiConnection.post<void>(ApiRoutes.playlists, dto, true);
  }

  updatePlaylist(dto: PlaylistUpdateDTO): Observable<void> {
    return this.apiConnection.put<void>(ApiRoutes.playlists, dto, true);
  }

  deletePlaylist(id: number): Observable<void> {
    return this.apiConnection.delete<void>(`${ApiRoutes.playlists}/${id}`, true);
  }

  addSongToPlaylist(playlistId: number, songId: number): Observable<void> {
    const dto: PlaylistSongDTO = { playlistId, songId };
    return this.apiConnection.post<void>(`${ApiRoutes.playlists}/songs`, dto, true);
  }

  removeSongFromPlaylist(playlistId: number, songId: number): Observable<void> {
    const dto: PlaylistSongDTO = { playlistId, songId };
    return this.apiConnection.delete<void>(`${ApiRoutes.playlists}/songs`, true, dto);
  }

  getPrivatePlaylists(): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/private`, true);
  }

  getPublicPlaylists(): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/public`, true);
  }

  updatePlaylistSongsOrder(playlistId: number, songIdsInOrder: number[]): Observable<void> {
    const dto: ReorderSongsDTO = { songIdsInOrder };
    return this.apiConnection.put<void>(`${ApiRoutes.playlists}/${playlistId}/songs-order`, dto, true);
  }

  addAlbumToPlaylist(playlistId: number, albumId: number): Observable<void> {
    return this.apiConnection.post<void>(`${ApiRoutes.playlists}/${playlistId}/albums/${albumId}`, {}, true).pipe(
      catchError((error) => {
        if (error.status === 400) {
          this.notification.error(error.error?.error || 'Failed to add album to playlist');
        } else {
          this.notification.error('Failed to add album to playlist');
        }
        return throwError(() => error);
      })
    );
  }

  getSongsInPlaylist(playlistId: number): Observable<SongDataForPlaylistDTO[]> {
    return this.apiConnection.get<SongDataForPlaylistDTO[]>(`${ApiRoutes.playlists}/${playlistId}/songs`);
  }

  searchPlaylistsByName(name: string): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/search`, false, { name });
  }

  updatePlaylistName(id: number, newName: string): Observable<void> {
    const dto: PlaylistUpdateDTO = { id, name: newName, type: undefined };
    return this.updatePlaylist(dto);
  }
}
