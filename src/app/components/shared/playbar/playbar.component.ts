import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AudioService, PlayerState } from '../../../services/audio.service';
import { QueueService, QueueState } from '../../../services/queue.service';
import { BriefSongDTO } from '../../../models/song.model';
import { environment } from '../../../../environments/environment';
import { RoutePaths } from '../../../config/route-paths';

@Component({
  selector: 'app-playbar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './playbar.component.html',
  styleUrls: ['./playbar.component.scss']
})
export class PlaybarComponent implements OnInit, OnDestroy {
  playerState: PlayerState | null = null;
  queueState: QueueState | null = null;
  private subscription: Subscription = new Subscription();
  isDraggingProgress = false;
  isDraggingVolume = false;
  isAuthPage = false;
  private baseUrl = environment.apiUrl;

  constructor(
    private audioService: AudioService,
    private queueService: QueueService,
    private router: Router
  ) {

    this.checkAuthPage(this.router.url);
  }

  ngOnInit(): void {
    this.subscription.add(
      this.audioService.playerState$.subscribe(state => {
        this.playerState = state;
      })
    );

    this.subscription.add(
      this.queueService.queueState$.subscribe(state => {
        this.queueState = state;
      })
    );

    this.subscription.add(
      this.router.events.pipe(
        filter(event => event instanceof NavigationEnd)
      ).subscribe((event: NavigationEnd) => {
        this.checkAuthPage(event.url);
      })
    );
  }

  private checkAuthPage(url: string): void {
    const authRoutes = [
      `/${RoutePaths.login}`,
      `/${RoutePaths.register}`,
      `/${RoutePaths.forgotPassword}`,
      `/${RoutePaths.resetPassword}`
    ];
    this.isAuthPage = authRoutes.some(route => url.includes(route));
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get currentSong(): BriefSongDTO | null {
    return this.playerState?.currentSong || null;
  }

  get isPlaying(): boolean {
    return this.playerState?.isPlaying || false;
  }

  get currentTime(): number {
    return this.playerState?.currentTime || 0;
  }

  get duration(): number {
    return this.playerState?.duration || 0;
  }

  get volume(): number {
    return this.playerState?.volume || 1;
  }

  get isMuted(): boolean {
    return this.playerState?.isMuted || false;
  }

  get progressPercentage(): number {
    if (!this.duration) return 0;
    return (this.currentTime / this.duration) * 100;
  }

  togglePlayPause(): void {
    if (this.isPlaying) {
      this.audioService.pause();
    } else {
      this.audioService.play();
    }
  }

  onProgressClick(event: MouseEvent): void {
    if (!this.duration) return;
    
    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const percentage = x / rect.width;
    const time = percentage * this.duration;
    
    this.audioService.seekTo(time);
  }

  onProgressMouseDown(event: MouseEvent): void {
    event.preventDefault();
    this.isDraggingProgress = true;
    
    const progressBar = event.currentTarget as HTMLElement;
    progressBar.classList.add('dragging');
    this.onProgressClick(event);
    
    const handleMouseMove = (e: MouseEvent) => {
      if (this.isDraggingProgress) {
        e.preventDefault();
        this.onProgressClick(e);
      }
    };
    
    const handleMouseUp = () => {
      this.isDraggingProgress = false;
      progressBar.classList.remove('dragging');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }

  onVolumeClick(event: MouseEvent): void {
    const volumeBar = event.currentTarget as HTMLElement;
    const rect = volumeBar.getBoundingClientRect();
    const x = Math.max(0, Math.min(event.clientX - rect.left, rect.width));
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    
    this.audioService.setVolume(percentage);
  }

  onVolumeMouseDown(event: MouseEvent): void {
    event.preventDefault();
    this.isDraggingVolume = true;
    
    const volumeBar = event.currentTarget as HTMLElement;
    volumeBar.classList.add('dragging');
    this.onVolumeClick(event);
    
    const handleMouseMove = (e: MouseEvent) => {
      if (this.isDraggingVolume) {
        e.preventDefault();
        this.onVolumeClick(e);
      }
    };
    
    const handleMouseUp = () => {
      this.isDraggingVolume = false;
      volumeBar.classList.remove('dragging');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }

  toggleMute(): void {
    this.audioService.toggleMute();
  }

  formatTime(seconds: number): string {
    if (!seconds || isNaN(seconds)) return '0:00';
    
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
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

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  getArtistsDisplay(artists?: string[]): string {
    if (!artists || artists.length === 0) return 'Unknown Artist';
    return artists.join(', ');
  }

  viewSongDetails(): void {
    if (this.currentSong) {
      this.router.navigate(['/home/songs', this.currentSong.id]);
    }
  }

  viewArtist(artistId: number, event: Event): void {
    event.stopPropagation(); 
    this.router.navigate(['/home/artists', artistId]);
  }

  playNext(): void {
    this.audioService.playNext();
  }

  playPrevious(): void {
    this.audioService.playPrevious();
  }

  toggleShuffle(): void {
    this.queueService.toggleShuffle();
  }

  toggleRepeat(): void {
    this.queueService.cycleRepeat();
  }

  get hasNext(): boolean {
    return this.queueService.hasNext();
  }

  get hasPrevious(): boolean {
    return this.queueService.hasPrevious();
  }

  get isShuffleActive(): boolean {
    return this.queueState?.shuffle || false;
  }

  get repeatMode(): 'none' | 'all' | 'one' {
    return this.queueState?.repeat || 'none';
  }

  get queueLength(): number {
    return this.queueState?.queue.length || 0;
  }

  toggleQueue(): void {
    this.queueService.toggleQueuePanel();
  }
}
