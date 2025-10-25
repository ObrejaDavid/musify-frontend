import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { RoutePaths } from '../../../config/route-paths';
import { MatMenuModule } from '@angular/material/menu';
import { Clipboard, ClipboardModule } from '@angular/cdk/clipboard';
import { AudioService } from '../../../services/audio.service';
import { trigger, state, style, transition, animate } from '@angular/animations';

import { BriefSongDTO } from '../../../models/song.model';
import { SongService } from '../../../services/song.service';
import { ArtistDTO } from '../../../models/artist.model';
import { ArtistsService } from '../../../services/artist.service';
import { PlaylistDto } from '../../../models/playlists.model';
import { PlaylistService } from '../../../services/playlists.service';

import { NotificationService } from '../../../services/notification.service';
import { NotificationMessages } from '../../../constants/notification-messages';

import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { forkJoin, Subscription } from 'rxjs';
import { UserService } from '../../../services/user.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-song-detail',
  standalone: true,
  templateUrl: './song-detail.component.html',
  styleUrls: ['./song-detail.component.scss'],
  animations: [
    trigger('slideDown', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(-10px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateY(-10px)' }))
      ])
    ])
  ],
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatListModule,
    ClipboardModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule
  ]
})
export class SongDetailComponent implements OnInit, OnDestroy {
  song: BriefSongDTO | null = null;
  artistDetails: ArtistDTO[] = [];
  failedArtistImageIds: Set<number> = new Set();
  playlists: PlaylistDto[] = [];
  selectedPlaylistId: number | null = null;
  showPlaylistDropdown = false;
  errorMessage = '';
  routePaths = RoutePaths;
  userLogged: number | null = null;
  isPlaying = false;
  private baseUrl = environment.apiUrl;
  private playerStateSubscription?: Subscription;

  constructor(
    private clipboard: Clipboard,
    private route: ActivatedRoute,
    private router: Router,
    private songService: SongService,
    private artistService: ArtistsService,
    private playlistService: PlaylistService,
    private userService: UserService,
    private audioService: AudioService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    this.playerStateSubscription = this.audioService.playerState$.subscribe(state => {
      this.isPlaying = state.isPlaying && state.currentSong?.id === this.song?.id;
    });

    this.userService.getProfile().subscribe({
      next: (user) => {
        this.userLogged = user.id;
        this.loadPlaylists();
      },
      error: () => {
        this.notification.error(NotificationMessages.user.notFound);
      }
    });

    this.songService.getById(Number(id)).subscribe({
      next: song => {
        this.song = song;
        console.log('Song data loaded:', song);
        console.log('Duration:', song.duration);
        this.loadArtistDetails(song.artistIds || []);
      },
      error: () => {
        this.errorMessage = 'Failed to load song details';
        this.notification.error(NotificationMessages.song.notFound);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.playerStateSubscription) {
      this.playerStateSubscription.unsubscribe();
    }
  }

  loadArtistDetails(artistIds: number[]) {
    const requests = artistIds.map(id => this.artistService.getById(id));
    forkJoin(requests).subscribe({
      next: (artists) => this.artistDetails = artists,
      error: () => this.notification.error(NotificationMessages.artist.loadError)
    });
  }

  loadPlaylists(): void {
    this.playlistService.getAllPlaylists().subscribe({
      next: playlists => {
        this.playlists = playlists.filter(p => p.userId === this.userLogged);
      },
      error: () => this.notification.error(NotificationMessages.playlist.publicLoadError)
    });
  }

  addToPlaylist(playlistId: number): void {
    if (this.song?.id) {
      this.playlistService.addSongToPlaylist(playlistId, this.song.id).subscribe({
        next: () => {
          this.notification.success(NotificationMessages.playlist.songAdded);
          this.showPlaylistDropdown = false;
        },
        error: () => this.notification.error(NotificationMessages.playlist.songAddError)
      });
    }
  }

  copySongLink(): void {
    const id = this.song?.id;
    if (id) {
      const link = `${location.origin}/home/songs/${id}`;
      this.clipboard.copy(link);
      this.notification.success(NotificationMessages.song.linkCopied);
    }
  }

  playSong(): void {
    if (!this.song) return;

    const fullMp3Url = this.songService.getStreamingUrl(this.song.id);

    const artistsStageName = this.artistDetails.length > 0
      ? this.artistDetails.map(artist => {
          if (artist.bandName) return artist.bandName;
          if (artist.stageName) return artist.stageName;
          if (artist.firstName && artist.lastName) return `${artist.firstName} ${artist.lastName}`;
          if (artist.firstName) return artist.firstName;
          if (artist.lastName) return artist.lastName;
          return 'Unknown Artist';
        }).filter((name): name is string => !!name)
      : this.song.artistsStageName || [];
    
    const songToPlay: BriefSongDTO = {
      ...this.song,
      artistsStageName,
      mp3Url: fullMp3Url,
      imageUrl: this.songService.getSongPhotoUrl(this.song.id)
    };

    this.audioService.playSongWithRecommendations(songToPlay);
  }

  isCurrentSongPlaying(): boolean {
    const currentSong = this.audioService.getCurrentSong();
    return currentSong?.id === this.song?.id && this.audioService.isPlaying();
  }

  getFullImageUrl(imageUrl?: string): string {
    if (!imageUrl) return '';

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }

    if (imageUrl.startsWith('/')) {
      return `${this.baseUrl.replace(/\/$/, '')}${imageUrl}`;
    }

    return `${this.baseUrl}${imageUrl}`;
  }

  getFullImageUrlArtist(id?: number): string {
    if (!id) return '';
    return this.artistService.getPhotoUrl(id);
  }
  
  getFullImageUrlSong(id?: number): string {
    if (!id) return '';
    return this.songService.getSongPhotoUrl(id);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.style.display = 'none';
    }
    try {
  const idAttr = img?.dataset ? img.dataset['artistId'] : undefined;
      const id = idAttr ? Number(idAttr) : undefined;
      if (id) this.failedArtistImageIds.add(id);
    } catch {}
  }

  formatDuration(duration: number): string {
    if (!duration) return '0:00';
    
    const hours = Math.floor(duration / 3600);
    const minutes = Math.floor((duration % 3600) / 60);
    const seconds = Math.floor(duration % 60);

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  cancel(): void {
    this.router.navigate([RoutePaths.songs]);
  }

  viewProfile(id?: number): void {
    if (id) {
      this.router.navigate([RoutePaths.home, RoutePaths.artists, id]);
    }
  }

  viewArtist(artistId: number): void {
    this.router.navigate([RoutePaths.home, RoutePaths.artists, artistId]);
  }
}
