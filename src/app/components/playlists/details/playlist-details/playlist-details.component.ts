import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { PlaylistService, PlaylistSongInPlaylist } from '../../../../services/playlists.service';
import { SongService } from '../../../../services/song.service';
import { AlbumsService } from '../../../../services/albums.service';
import { UserService } from '../../../../services/user.service';
import { ArtistsService } from '../../../../services/artist.service';
import { AudioService } from '../../../../services/audio.service';
import { NotificationService } from '../../../../services/notification.service';
import { NotificationMessages } from '../../../../constants/notification-messages';
import { PlaylistDto } from '../../../../models/playlists.model';
import { SongDTO } from '../../../../models/song.model';
import { AlbumResponseDTO } from '../../../../models/albums.model';
import { ArtistDTO } from '../../../../models/artist.model';
import { UserReadDTO } from '../../../../models/user.model';
import { RoutePaths, ApiRoutes } from '../../../../config/route-paths';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog.component';
import { environment } from '../../../../../environments/environment';

interface PlaylistSongDisplay {
  songId: number;
  title: string;
  artistNames: string[];
  artistIds: number[];
  albumTitle?: string;
  albumId?: number;
  duration?: number;
  playCount?: number;
  releaseDate?: string;
  imageUrl?: string;
  position: number;
}

@Component({
  selector: 'app-playlist-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatMenuModule,
    MatDividerModule
  ],
  templateUrl: './playlist-details.component.html',
  styleUrls: ['./playlist-details.component.scss']
})
export class PlaylistDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  playlist: PlaylistDto | null = null;
  playlistSongs: PlaylistSongDisplay[] = [];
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
    private artistsService: ArtistsService,
    private audioService: AudioService,
    private notification: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = +params['id'];
        if (id) {
          this.loadPlaylistDetails(id);
        }
      });

    this.userService.getProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          this.currentUser = user;
        },
        error: () => {
          this.notification.error(NotificationMessages.user.notFound);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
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
          if (songs.length === 0) {
            this.playlistSongs = [];
            this.isLoading = false;
            return;
          }

          const songObservables = songs.map(s => this.songService.getById(s.songId));
          
          forkJoin(songObservables)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (fullSongs) => {
                this.processSongs(fullSongs, songs);
              },
              error: () => {
                this.isLoading = false;
                this.errorMessage = 'Failed to load song details';
              }
            });
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to load playlist songs';
        }
      });
  }

  private processSongs(songs: SongDTO[], playlistSongs: PlaylistSongInPlaylist[]): void {
    const displaySongs: PlaylistSongDisplay[] = [];
    const albumObservables: any[] = [];

    songs.forEach((song, index) => {
      const playlistSong = playlistSongs.find(ps => ps.songId === song.id);
      const display: PlaylistSongDisplay = {
        songId: song.id,
        title: song.title,
        artistNames: song.artistsStageName || [],
        artistIds: song.artistIds || [],
        duration: song.duration,
        releaseDate: song.creationDate,
        imageUrl: song.imageUrl,
        position: playlistSong?.position || index
      };

      displaySongs.push(display);

      if (song.albumId) {
        albumObservables.push(
          this.albumsService.getById(song.albumId)
            .pipe(takeUntil(this.destroy$))
        );
      } else {
        albumObservables.push(null);
      }
    });

    if (albumObservables.some(obs => obs !== null)) {
      forkJoin(albumObservables.map(obs => obs || Promise.resolve(null)))
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (albums) => {
            displaySongs.forEach((song, index) => {
              const album = albums[index] as AlbumResponseDTO | null;
              if (album) {
                song.albumTitle = album.title;
                song.albumId = album.id;
              }
            });

            this.playlistSongs = displaySongs.sort((a, b) => a.position - b.position);
            this.isLoading = false;
          },
          error: () => {
            this.playlistSongs = displaySongs.sort((a, b) => a.position - b.position);
            this.isLoading = false;
          }
        });
    } else {
      this.playlistSongs = displaySongs.sort((a, b) => a.position - b.position);
      this.isLoading = false;
    }
  }

  isOwner(): boolean {
    return this.currentUser !== null && 
           this.playlist !== null && 
           this.currentUser.id === this.playlist.userId;
  }

  getOwnerName(): string {
    if (!this.playlistOwner) return 'Unknown';
    return `${this.playlistOwner.firstName} ${this.playlistOwner.lastName}`;
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  formatDuration(seconds?: number): string {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getTotalDuration(): string {
    const total = this.playlistSongs.reduce((sum, song) => sum + (song.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours} hr ${mins} min`;
    }
    return `${mins} min`;
  }

  getFullImageUrlSong(song: PlaylistSongDisplay): string {
    if (!song.imageUrl) return '';
    return `${environment.apiUrl}/${ApiRoutes.song}/photo/${song.songId}`;
  }

  getArtistsDisplay(artistNames: string[]): string {
    if (!artistNames || artistNames.length === 0) return 'Unknown Artist';
    if (artistNames.length === 1) return artistNames[0];
    if (artistNames.length === 2) return artistNames.join(' & ');
    return `${artistNames[0]} & ${artistNames.length - 1} more`;
  }

  playSong(song: PlaylistSongDisplay, event?: Event): void {
    if (event) event.stopPropagation();
    
    const briefSong = {
      id: song.songId,
      title: song.title,
      artistsStageName: song.artistNames,
      duration: song.duration,
      imageUrl: song.imageUrl
    };
    
    this.audioService.playSong(briefSong);
  }

  playPlaylist(): void {
    if (this.playlistSongs.length === 0) return;
    this.playSong(this.playlistSongs[0]);
  }

  removeSong(song: PlaylistSongDisplay, event: Event): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: { message: `Remove "${song.title}" from this playlist?` }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result === true && this.playlist) {
          this.playlistService.removeSongFromPlaylist(this.playlist.id, song.songId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.playlistSongs = this.playlistSongs.filter(s => s.songId !== song.songId);
                this.notification.success('Song removed from playlist');
              },
              error: () => {
                this.notification.error(NotificationMessages.playlist.songRemoved);
              }
            });
        }
      });
  }

  viewSongDetails(songId: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}/${songId}`]);
  }

  viewAlbumDetails(albumId: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.albums}/${albumId}`]);
  }

  viewArtistProfile(artistId: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.artists}/${artistId}`]);
  }

  goBack(): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.playlists}`]);
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.style.display = 'none';
  }
}
