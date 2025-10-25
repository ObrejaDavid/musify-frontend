import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { Subscription } from 'rxjs';
import { QueueService, QueueState } from '../../../services/queue.service';
import { AudioService, PlayerState } from '../../../services/audio.service';
import { BriefSongDTO } from '../../../models/song.model';
import { SongService } from '../../../services/song.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-queue-panel',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatDividerModule
  ],
  templateUrl: './queue-panel.component.html',
  styleUrls: ['./queue-panel.component.scss']
})
export class QueuePanelComponent implements OnInit, OnDestroy {
  queueState: QueueState | null = null;
  playerState: PlayerState | null = null;
  private subscription = new Subscription();
  private baseUrl = environment.apiUrl;

  constructor(
    private queueService: QueueService,
    private audioService: AudioService,
    private songService: SongService
  ) {}

  ngOnInit(): void {
    this.subscription.add(
      this.queueService.queueState$.subscribe(state => {
        this.queueState = state;
      })
    );

    this.subscription.add(
      this.audioService.playerState$.subscribe(state => {
        this.playerState = state;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  get currentSong(): BriefSongDTO | null {
    return this.playerState?.currentSong || null;
  }

  get queue(): BriefSongDTO[] {
    return this.queueState?.queue || [];
  }

  get currentIndex(): number {
    return this.queueState?.currentIndex ?? -1;
  }

  get upcomingSongs(): BriefSongDTO[] {
    if (!this.queueState || this.queueState.currentIndex < 0) {
      return [];
    }
    return this.queueState.queue.slice(this.queueState.currentIndex + 1);
  }

  get previousSongs(): BriefSongDTO[] {
    if (!this.queueState || this.queueState.currentIndex <= 0) {
      return [];
    }
    return this.queueState.queue.slice(0, this.queueState.currentIndex).reverse();
  }

  isCurrentSong(song: BriefSongDTO, index: number): boolean {
    return index === this.currentIndex;
  }

  jumpToSong(index: number): void {
    const song = this.queueService.jumpToIndex(index);
    if (song) {
      this.audioService.playSong(song);
    }
  }

  removeSongFromQueue(index: number, event: Event): void {
    event.stopPropagation();
    this.queueService.removeFromQueue(index);
  }

  clearQueue(): void {
    this.queueService.clearQueue();
  }

  shuffleQueue(): void {
    this.queueService.toggleShuffle();
  }

  formatDuration(seconds?: number): string {
    if (!seconds) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }

  getFullImageUrl(songId?: number): string {
    if (!songId) return '';
    return this.songService.getSongPhotoUrl(songId);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const placeholder = img.nextElementSibling as HTMLElement;
    if (placeholder) {
      placeholder.style.display = 'flex';
    }
  }

  getArtistsDisplay(artists?: string[]): string {
    if (!artists || artists.length === 0) return 'Unknown Artist';
    return artists.join(', ');
  }

  get totalDuration(): string {
    if (!this.queue.length) return '0:00';
    const total = this.queue.reduce((sum, song) => sum + (song.duration || 0), 0);
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }

  get queueLength(): number {
    return this.queue.length;
  }

  get isShuffleActive(): boolean {
    return this.queueState?.shuffle || false;
  }

  get repeatMode(): string {
    const mode = this.queueState?.repeat || 'none';
    return mode === 'none' ? 'Off' : mode === 'all' ? 'All' : 'One';
  }

  closeQueue(): void {
    this.queueService.closeQueuePanel();
  }
}
