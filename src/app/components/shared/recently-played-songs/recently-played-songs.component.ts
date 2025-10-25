import { Component, OnInit, HostListener } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { SongService } from '../../../services/song.service';
import { AudioService } from '../../../services/audio.service';
import { BriefSongDTO, WatchAgainSongDTO } from '../../../models/song.model';
import { RoutePaths } from '../../../config/route-paths';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-recently-played-songs',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule
  ],
  templateUrl: './recently-played-songs.component.html',
  styleUrls: ['./recently-played-songs.component.scss']
})
export class RecentlyPlayedSongsComponent implements OnInit {
  recentlyPlayedSongs: WatchAgainSongDTO[] = [];
  errorMessage = '';
  isLoading = true;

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
  placeholderCards = Array(5).fill(0);
  
  constructor(
    private songService: SongService,
    private audioService: AudioService,
    private router: Router
  ) {}

  formatLocalDate(dateString: string, timezone?: string): string {
    if (!dateString) return '';
    
    let utcDateString = dateString;
    if (!dateString.endsWith('Z') && !dateString.includes('+') && !dateString.includes('T')) {
      utcDateString = dateString + 'Z';
    } else if (dateString.includes('T') && !dateString.endsWith('Z') && !dateString.includes('+')) {
      utcDateString = dateString + 'Z';
    }
    
    const date = new Date(utcDateString);
    
    try {
      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
        timeZone: timezone || undefined 
      };
      
      let formatted = date.toLocaleString('en-US', options);
      formatted = formatted.replace(/,/g, '');
      return formatted.trim();
    } catch {
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
    }
  }

  ngOnInit(): void {
    this.isLoading = true;
    this.songService.getRecentlyPlayed().subscribe({
      next: songs => {
        this.recentlyPlayedSongs = songs;
        this.isLoading = false;
        this.calculateMaxIndex();
        this.updateVisibleCards();
      },
      error: err => {
        this.errorMessage = err.message;
        this.isLoading = false;
      }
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

  getFullImageUrl(SongId: number): string {
    return this.songService.getSongPhotoUrl(SongId);
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    if (imgElement) {
      imgElement.style.display = 'none';
    }
  }

  playSong(watchAgainSongDTO: WatchAgainSongDTO, event: Event): void {
    event.stopPropagation(); 
    if (!watchAgainSongDTO.songDTO.mp3Url) {
      console.error('Song has no mp3 URL:', watchAgainSongDTO);
      return;
    }
    const fullMp3Url = this.songService.getStreamingUrl(watchAgainSongDTO.songDTO.id);
    const songToPlay: BriefSongDTO = {
      ...watchAgainSongDTO.songDTO,
      mp3Url: fullMp3Url,
      imageUrl: watchAgainSongDTO.songDTO.imageUrl ? this.getFullImageUrl(watchAgainSongDTO.songDTO.id) : undefined
    };
    
    this.audioService.playSongWithRecommendations(songToPlay);
  }

  viewDetails(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}`, id]);
  }

  viewArtist(artistId: number, event: Event): void {
    event.stopPropagation(); 
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.artists}`, artistId]);
  }

  getArtistsDisplay(artists?: string[]): string {
    if (!artists || artists.length === 0) {
      return 'Unknown Artist';
    }
    
    if (artists.length === 1) {
      return artists[0];
    }
    
    if (artists.length === 2) {
      return `${artists[0]} & ${artists[1]}`;
    }
    
    return `${artists[0]} & ${artists.length - 1} others`;
  }
}