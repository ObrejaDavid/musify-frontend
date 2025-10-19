import { Injectable } from '@angular/core';
import { ApiConnectionService } from '../services/api-connection.service';
import { Observable, catchError, of } from 'rxjs';
import { 
  PlaylistDTO,
  PlaylistCreateDTO,
  PlaylistUpdateDTO,
  PlaylistSongDTO,
  PlaylistAlbumDTO,
  PlaylistUserDTO,
  ReorderSongsDTO
} from '../models/playlists.model';
import { environment } from '../../environments/environment';
import { ApiRoutes } from '../config/route-paths';
import { NotificationService } from './notification.service';
import { NotificationMessages } from '../constants/notification-messages';

// Exported interfaces for playlist details
export interface PlaylistSongInPlaylist {
  songId: number;
  position: number;
  songTitle?: string;
}

export interface PlaylistAlbumInPlaylist {
  id: number;
  title?: string;
}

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
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/private`);
  }

  getPublicPlaylists(): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/public`);
  }

  getFollowedPlaylists(userId: number): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/followed/${userId}`);
  }

  updatePlaylistSongsOrder(playlistId: number, songIdsInOrder: number[]): Observable<void> {
    const dto: ReorderSongsDTO = { songIdsInOrder };
    return this.apiConnection.put<void>(`${ApiRoutes.playlists}/${playlistId}/songs-order`, dto, true);
  }

  followPlaylist(playlistId: number, userId: number): Observable<void> {
    const dto: PlaylistUserDTO = { playlistId, userId };
    return this.apiConnection.post<void>(`${ApiRoutes.playlists}/follow`, dto, true).pipe(
      catchError((error) => {
        this.notification.error(NotificationMessages.playlist.followError);
        return of();
      })
    );
  }

  // POST /api/Playlist/unfollow
  unfollowPlaylist(playlistId: number, userId: number): Observable<void> {
    const dto: PlaylistUserDTO = { playlistId, userId };
    return this.apiConnection.post<void>(`${ApiRoutes.playlists}/unfollow`, dto, true).pipe(
      catchError((error) => {
        this.notification.error(NotificationMessages.playlist.unfollowError);
        return of();
      })
    );
  }

  addAlbumToPlaylist(playlistId: number, albumId: number): Observable<void> {
    return this.apiConnection.post<void>(`${ApiRoutes.playlists}/${playlistId}/albums/${albumId}`, {}, true).pipe(
      catchError((error) => {
        if (error.status === 400) {
          alert(error.error?.error || 'Failed to add album to playlist');
        }
        return of();
      })
    );
  }

  removeAlbumFromPlaylist(playlistId: number, albumId: number): Observable<void> {
    return this.apiConnection.delete<void>(`${ApiRoutes.playlists}/${playlistId}/albums/${albumId}`, true).pipe(
      catchError((error) => {
        if (error.status === 400) {
          alert(error.error?.error || 'Failed to remove album from playlist');
        }
        return of();
      })
    );
  }

  searchPlaylistsByName(name: string): Observable<PlaylistDTO[]> {
    return this.apiConnection.get<PlaylistDTO[]>(`${ApiRoutes.playlists}/search`, false, { name });
  }

  getSongsInPlaylist(playlistId: number): Observable<PlaylistSongInPlaylist[]> {
    return this.apiConnection.get<PlaylistSongInPlaylist[]>(`${ApiRoutes.playlists}/${playlistId}/songs`, true);
  }

  getAlbumsInPlaylist(playlistId: number): Observable<PlaylistAlbumInPlaylist[]> {
    return this.apiConnection.get<PlaylistAlbumInPlaylist[]>(`${ApiRoutes.playlists}/${playlistId}/albums`, true);
  }

  updatePlaylistName(id: number, newName: string): Observable<void> {
    const dto: PlaylistUpdateDTO = { id, name: newName, type: undefined };
    return this.updatePlaylist(dto);
  }
}
