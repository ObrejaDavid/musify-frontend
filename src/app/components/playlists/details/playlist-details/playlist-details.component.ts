import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { Subject, takeUntil, Subscription } from 'rxjs';
import { PlaylistService } from '../../../../services/playlists.service';
import { SongService } from '../../../../services/song.service';
import { AlbumsService } from '../../../../services/albums.service';
import { UserService } from '../../../../services/user.service';
import { AudioService } from '../../../../services/audio.service';
import { NotificationService } from '../../../../services/notification.service';
import { NotificationMessages } from '../../../../constants/notification-messages';
import { PlaylistDTO, SongDataForPlaylistDTO } from '../../../../models/playlists.model';
import { UserReadDTO } from '../../../../models/user.model';
import { RoutePaths } from '../../../../config/route-paths';

@Component({
  selector: 'app-playlist-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './playlist-details.component.html',
  styleUrls: ['./playlist-details.component.scss']
})
export class PlaylistDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private playerSubscription?: Subscription;
  
  playlist: PlaylistDTO | null = null;
  playlistSongs: SongDataForPlaylistDTO[] = [];
  isLoading = true;
  errorMessage = '';
  currentUser: UserReadDTO | null = null;
  playlistOwner: UserReadDTO | null = null;
  routePaths = RoutePaths;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private playlistService: PlaylistService,
    private songService: SongService,
    private albumsService: AlbumsService,
    private userService: UserService,
    private audioService: AudioService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.userService.getProfile().subscribe({
      next: (user) => {
        this.currentUser = user;
      },
      error: () => {
        this.currentUser = null;
      }
    });

    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe(params => {
      const playlistId = params.get('id');
      if (playlistId) {
        this.loadPlaylistDetails(parseInt(playlistId, 10));
      } else {
        this.errorMessage = 'Invalid playlist ID';
        this.isLoading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.playerSubscription) {
      this.playerSubscription.unsubscribe();
    }
  }

  private loadPlaylistDetails(playlistId: number): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.playlistService.getPlaylistById(playlistId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (playlist) => {
          this.playlist = playlist;
          if (playlist.userId) {
            this.loadPlaylistOwner(playlist.userId);
          }
          this.loadPlaylistSongs(playlistId);
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to load playlist';
          this.notification.error(NotificationMessages.playlist.publicLoadError);
        }
      });
  }

  private loadPlaylistOwner(userId: number): void {
    this.userService.getById(userId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          this.playlistOwner = user;
        }
      });
  }

  private loadPlaylistSongs(playlistId: number): void {
    this.playlistService.getSongsInPlaylist(playlistId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (songs) => {
          this.playlistSongs = songs;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.playlistSongs = [];
        }
      });
  }

  getFullImageUrl(songId?: number): string {
    if (!songId) return '';
    return this.songService.getSongPhotoUrl(songId);
  }

  getFullImageUrlAlbum(albumId?: number): string {
    if (!albumId) return '';
    return this.albumsService.getAlbumPhotoUrl(albumId);
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.style.display = 'none';
    const placeholder = target.nextElementSibling as HTMLElement;
    if (placeholder) {
      placeholder.style.display = 'flex';
    }
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return dateString;
    }
  }

  formatDuration(seconds?: number): string {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  playSong(song: SongDataForPlaylistDTO, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const songs = this.playlistSongs.map(s => s.songDTO);
    const index = this.playlistSongs.findIndex(s => s.songDTO.id === song.songDTO.id);
    this.audioService.playSongFromQueue(song.songDTO, songs, index >= 0 ? index : 0);
  }

  playPlaylist(): void {
    if (this.playlistSongs.length > 0) {
      const songs = this.playlistSongs.map(s => s.songDTO);
      this.audioService.playSongFromQueue(songs[0], songs, 0);
    }
  }

  viewSongDetails(songId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate([`/${this.routePaths.home}/${this.routePaths.songs}`, songId]);
  }

  viewArtistProfile(artistId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate([`/${this.routePaths.home}/${this.routePaths.artists}`, artistId]);
  }

  viewAlbumDetails(albumId?: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (albumId) {
      this.router.navigate([`/${this.routePaths.home}/${this.routePaths.albums}`, albumId]);
    }
  }

  goBack(): void {
    this.router.navigate([this.routePaths.home, this.routePaths.playlists]);
  }

  getOwnerName(): string {
    if (!this.playlistOwner) return 'Unknown';
    return `${this.playlistOwner.firstName || ''} ${this.playlistOwner.lastName || ''}`.trim() || 'Unknown';
  }

  isOwner(): boolean {
    return this.playlist?.userId === this.currentUser?.id;
  }

  getTotalDuration(): string {
    const total = this.playlistSongs.reduce((sum: number, song: SongDataForPlaylistDTO) => sum + (song.songDTO.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    }
    return `${minutes} min`;
  }
}
