import { Component, OnInit, HostListener, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { SongService } from '../../../services/song.service';
import { AudioService } from '../../../services/audio.service';
import { WatchAgainSongDTO, BriefSongDTO } from '../../../models/song.model';
import { RoutePaths } from '../../../config/route-paths';
import { environment } from '../../../../environments/environment';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-recently-played-songs',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule
  ],
  templateUrl: './recently-played-songs.component.html',
  styleUrls: ['./recently-played-songs.component.scss']
})
export class RecentlyPlayedSongsComponent implements OnInit, OnDestroy {
  recentlyPlayedSongs: WatchAgainSongDTO[] = [];
  errorMessage = '';

  currentIndex = 0;
  cardWidth = 200; 
  cardGap = 24; 
  cardWidthWithGap = this.cardWidth + this.cardGap;
  visibleCards = 5; 
  maxIndex = 0;
  showNavButtons = true;
  isMobileOrTablet = false;

  hoveredSongId: number | null = null;
  playButtonHovered: number | null = null;
  
  private baseUrl = environment.apiUrl;
  private playerStateSubscription?: Subscription;
  private lastPlayedSongId: number | null = null;

  constructor(
    private songService: SongService,
    private audioService: AudioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRecentlyPlayed();
    
    // Subscribe to player state changes to refresh the list when a song is played
    this.playerStateSubscription = this.audioService.playerState$.subscribe(state => {
      // Only refresh if a new song started playing (not the same one)
      if (state.isPlaying && state.currentSong && state.currentSong.id !== this.lastPlayedSongId) {
        this.lastPlayedSongId = state.currentSong.id;
        // Delay refresh to allow backend to process the play record
        setTimeout(() => {
          this.loadRecentlyPlayed();
        }, 2000); // Increased to 2 seconds
      } else if (!state.isPlaying) {
        this.lastPlayedSongId = null;
      }
    });
  }

  ngOnDestroy(): void {
    if (this.playerStateSubscription) {
      this.playerStateSubscription.unsubscribe();
    }
  }

  private loadRecentlyPlayed(): void {
    this.songService.getRecentlyPlayed(10).subscribe({
      next: songs => {
        this.recentlyPlayedSongs = songs;
        this.calculateMaxIndex();
        this.updateVisibleCards();
      },
      error: err => this.errorMessage = err.message
    });
  }

  @HostListener('window:resize')
  onResize(): void {
    this.updateVisibleCards();
    this.calculateMaxIndex();
  }

  private updateVisibleCards(): void {
    const windowWidth = window.innerWidth;
    this.isMobileOrTablet = windowWidth < 1024;
    
    if (windowWidth >= 1400) {
      this.visibleCards = 5;
      this.cardWidth = 200;
    } else if (windowWidth >= 1200) {
      this.visibleCards = 5;
      this.cardWidth = 180;
    } else if (windowWidth >= 1000) {
      this.visibleCards = 4;
      this.cardWidth = 160;
    } else if (windowWidth >= 768) {
      this.visibleCards = 3;
      this.cardWidth = 140;
    } else {
      this.visibleCards = 2;
      this.cardWidth = 140;
    }
    
    this.cardWidthWithGap = this.cardWidth + this.cardGap;

    this.showNavButtons = !this.isMobileOrTablet && this.recentlyPlayedSongs.length > this.visibleCards;
  }

  private calculateMaxIndex(): void {
    this.maxIndex = Math.max(0, this.recentlyPlayedSongs.length - this.visibleCards);
  }

  scrollPrev(): void {
    if (this.currentIndex > 0) {
      this.currentIndex = Math.max(0, this.currentIndex - 1);
    }
  }

  scrollNext(): void {
    if (this.currentIndex < this.maxIndex) {
      this.currentIndex = Math.min(this.maxIndex, this.currentIndex + 1);
    }
  }

  getFullImageUrl(imageUrl?: string): string {
    if (!imageUrl) {
      return '';
    }
    return imageUrl;
  }

  getPhotoUrl(songId: number): string {
    return this.songService.getPhotoUrl(songId);
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    if (imgElement) {
      imgElement.style.display = 'none';
    }
  }

  playSong(song: WatchAgainSongDTO, event: Event): void {
    event.stopPropagation(); 
    
    // Convert WatchAgainSongDTO to BriefSongDTO for the audio service
    const songToPlay: BriefSongDTO = {
      id: song.id,
      title: song.title,
      duration: song.duration,
      artistsStageName: song.artistName ? [song.artistName] : undefined,
      mp3Url: this.songService.getStreamingUrl(song.id),
      imageUrl: this.songService.getPhotoUrl(song.id), // Use photo endpoint
      albumId: 0 // Not provided in WatchAgainSongDTO
    };
    
    this.audioService.playSong(songToPlay);
  }

  viewDetails(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}`, id]);
  }

  formatLastPlayed(lastPlayedAt: string): string {
    const now = new Date();
    const played = new Date(lastPlayedAt);
    const diffMs = now.getTime() - played.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    
    return played.toLocaleDateString();
  }
}
