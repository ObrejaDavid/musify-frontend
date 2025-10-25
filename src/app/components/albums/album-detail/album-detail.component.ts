import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatDialog } from '@angular/material/dialog';
import { AlbumResponseDTO } from '../../../models/albums.model';
import { AlbumsService } from '../../../services/albums.service';
import { RoutePaths } from '../../../config/route-paths';
import { ArtistsService } from '../../../services/artist.service';
import { switchMap } from 'rxjs';
import { NotificationService } from '../../../services/notification.service';
import { MatTableModule } from '@angular/material/table';
import { NotificationMessages } from '../../../constants/notification-messages';
import { AudioService } from '../../../services/audio.service';
import { SongService } from '../../../services/song.service';
import { ArtistDTO } from '../../../models/artist.model';
import { Subscription } from 'rxjs';
import { SongAlbumDTO } from '../../../models/song.model';
import { AddAlbumToPlaylistDialogComponent } from '../../../components/shared/add-album-to-playlist-dialog/add-album-to-playlist-dialog.component';

@Component({
  selector: 'app-album-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule,
    MatTableModule
  ],
  templateUrl: './album-detail.component.html',
  styleUrls: ['./album-detail.component.scss']
})
export class AlbumDetailComponent implements OnInit, OnDestroy {
  album: AlbumResponseDTO | null = null;
  albumId: string | null = null;
  isLoading = true;
  errorMessage = '';
  artist: ArtistDTO | null = null;
  albumSongs: SongAlbumDTO[] = [];
  routePaths = RoutePaths;
  
  private playerSubscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private albumService: AlbumsService,
    private artistService: ArtistsService,
    private songService: SongService,
    private audioService: AudioService,
    private notificationService: NotificationService,
    private dialog: MatDialog
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      this.albumId = params.get('id');
      if (this.albumId) {
        this.loadAlbumDetails();
        this.loadAlbumSongs();
      }
    });

    this.playerSubscription = this.audioService.playerState$.subscribe();
  }

  ngOnDestroy(): void {
    if (this.playerSubscription) {
      this.playerSubscription.unsubscribe();
    }
  }

  private loadAlbumSongs() {
    if (!this.albumId) return;

    this.albumService.getAlbumSongs(Number(this.albumId)).subscribe({
      next: (songs) => {
        this.albumSongs = songs.sort((a, b) => (a.trackNumber || 0) - (b.trackNumber || 0));
      },
      error: (error) => {
        if (error.status === 404) {
          this.notificationService.error(NotificationMessages.album.songNotFound);
        } else {
          this.notificationService.error(NotificationMessages.album.songLoadError);
        }
      }
    });
  }

  private loadAlbumDetails() {
    if (!this.albumId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.albumService.getById(Number(this.albumId)).pipe(
      switchMap((data: AlbumResponseDTO) => {
        this.album = data;
        if (!this.album?.artistId) {
          throw new Error('Album has no artist ID');
        }
        return this.artistService.getById(this.album.artistId);
      })
    ).subscribe({
      next: (artist) => {
        this.artist = artist;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load album details';
        this.isLoading = false;
      }
    });
  }

  getFullImageUrlAlbum(id?: number): string {
    if (!id) return '';
    return this.albumService.getAlbumPhotoUrl(id);
  }

  getFullImageUrlSong(song: SongAlbumDTO): string {
    return this.songService.getSongPhotoUrl(song.song.id);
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

  playSong(song: SongAlbumDTO, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    
    const songs = this.albumSongs.map(s => s.song);
    const index = this.albumSongs.findIndex(s => s.song.id === song.song.id);
    this.audioService.playSongFromQueue(song.song, songs, index >= 0 ? index : 0);
  }

  playAlbum(): void {
    if (this.albumSongs.length > 0) {
      const songs = this.albumSongs.map(s => s.song);
      this.audioService.playSongFromQueue(songs[0], songs, 0);
    }
  }

  viewSongDetails(songId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate([`/${this.routePaths.home}/${this.routePaths.songs}`, songId]);
  }

  viewArtistProfile(artistId?: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (artistId) {
      this.router.navigate([`/${this.routePaths.home}/${this.routePaths.artists}`, artistId]);
    }
  }

  viewArtistProfileFromSong(artistId: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate([`/${this.routePaths.home}/${this.routePaths.artists}`, artistId]);
  }

  goBack(): void {
    this.router.navigate([this.routePaths.home, this.routePaths.albums]);
  }

  getArtistDisplayName(): string {
    if (!this.artist) return 'Unknown Artist';
    return this.artist.stageName || this.artist.bandName || 
           `${this.artist.firstName || ''} ${this.artist.lastName || ''}`.trim() || 
           'Unknown Artist';
  }

  getTotalDuration(): string {
    const total = this.albumSongs.reduce((sum, song) => sum + (song.song.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours} hr ${minutes} min`;
    }
    return `${minutes} min`;
  }

  getTotalStreams(): number {
    return this.albumSongs.reduce((sum, song) => sum + (song.playCount || 0), 0);
  }

  openAddToPlaylistDialog(): void {
    if (!this.album) return;

    this.dialog.open(AddAlbumToPlaylistDialogComponent, {
      width: '500px',
      data: {
        albumId: this.album.id,
        albumTitle: this.album.title
      }
    });
  }
}
