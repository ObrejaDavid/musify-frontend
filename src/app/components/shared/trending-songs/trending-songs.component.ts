import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { SongService } from '../../../services/song.service';
import { AudioService } from '../../../services/audio.service';
import { BriefSongDTO } from '../../../models/song.model';
import { RoutePaths } from '../../../config/route-paths';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-trending-songs',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule
  ],
  templateUrl: './trending-songs.component.html',
  styleUrls: ['./trending-songs.component.scss']
})
export class TrendingSongsComponent implements OnInit {
  trendingSongs: BriefSongDTO[] = [];
  errorMessage = '';
  
  // Carousel navigation
  currentIndex = 0;
  cardWidth = 200; // Width of each card in pixels
  cardGap = 24; // Gap between cards (1.5rem = 24px)
  cardWidthWithGap = this.cardWidth + this.cardGap;
  visibleCards = 5; // Number of cards visible at once (changed from 6 to 5 for 200px cards)
  maxIndex = 0;
  showNavButtons = true;
  isMobileOrTablet = false;
  
  // Hover states
  hoveredSongId: number | null = null;
  playButtonHovered: number | null = null;
  
  private baseUrl = environment.apiUrl;

  constructor(
    private songService: SongService,
    private audioService: AudioService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.songService.getTrending().subscribe({
      next: songs => {
        this.trendingSongs = songs;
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
    
    // Detect if mobile or tablet (less than 1024px is typically tablet/mobile)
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
    // Only show nav buttons on desktop (not mobile/tablet) and when there are more songs than visible
    this.showNavButtons = !this.isMobileOrTablet && this.trendingSongs.length > this.visibleCards;
  }

  private calculateMaxIndex(): void {
    this.maxIndex = Math.max(0, this.trendingSongs.length - this.visibleCards);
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
    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl;
    }
    
    const cleanUrl = imageUrl.startsWith('/') ? imageUrl.substring(1) : imageUrl;
    return `${this.baseUrl}${cleanUrl}`;
  }

  onImageError(event: Event): void {
    const imgElement = event.target as HTMLImageElement;
    if (imgElement) {
      imgElement.style.display = 'none';
    }
  }

  playSong(song: BriefSongDTO, event: Event): void {
    event.stopPropagation(); 
    if (!song.mp3Url) {
      console.error('Song has no mp3 URL:', song);
      return;
    }
    const fullMp3Url = song.mp3Url.startsWith('http') 
      ? song.mp3Url 
      : `${this.baseUrl}${song.mp3Url.startsWith('/') ? song.mp3Url.substring(1) : song.mp3Url}`;
    
    const songToPlay: BriefSongDTO = {
      ...song,
      mp3Url: fullMp3Url,
      imageUrl: song.imageUrl ? this.getFullImageUrl(song.imageUrl) : undefined
    };
    
    this.audioService.playSong(songToPlay);
  }

  viewDetails(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}`, id]);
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