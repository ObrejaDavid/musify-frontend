import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject, Subscription } from 'rxjs';
import { BriefSongDTO } from '../models/song.model';
import { SongService } from './song.service';
import { ApiConnectionService } from './api-connection.service';
import { QueueService } from './queue.service';
import { RecommendationService } from './recommendation.service';

export interface PlayerState {
  currentSong: BriefSongDTO | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  isLoading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AudioService {
  private audio: HTMLAudioElement | null = null;
  private loadingSongSubscription: Subscription | null = null;
  private currentLoadingSongId: number | null = null;
  private currentBlobUrl: string | null = null;
  
  private preloadedAudio: HTMLAudioElement | null = null;
  private preloadedBlobUrl: string | null = null;
  private preloadingSongId: number | null = null;
  private preloadSubscription: Subscription | null = null;
  
  private playerStateSubject = new BehaviorSubject<PlayerState>({
    currentSong: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    volume: 1,
    isMuted: false,
    isLoading: false
  });
  
  public playerState$: Observable<PlayerState> = this.playerStateSubject.asObservable();
  
  private songEndedSubject = new Subject<void>();
  public songEnded$ = this.songEndedSubject.asObservable();

  constructor(
    private songService: SongService,
    private apiConnectionService: ApiConnectionService,
    private queueService: QueueService,
    private recommendationService: RecommendationService
  ) {

    const savedVolume = localStorage.getItem('playerVolume');
    if (savedVolume) {
      const state = this.playerStateSubject.value;
      this.playerStateSubject.next({ ...state, volume: parseFloat(savedVolume) });
    }

    this.songEnded$.subscribe(() => {
      this.playNextInQueue();
    });
  }

  playSong(song: BriefSongDTO): void {
    const currentState = this.playerStateSubject.value;

    if (currentState.currentSong?.id === song.id && this.audio && !this.currentLoadingSongId) {
      if (this.audio.paused) {
        this.resume();
      } else {
        this.pause();
      }
      return;
    }

    if (this.currentLoadingSongId === song.id) {
      return;
    }

    this.loadSong(song);
  }

  private loadSong(song: BriefSongDTO): void {
    if (this.loadingSongSubscription) {
      this.loadingSongSubscription.unsubscribe();
      this.loadingSongSubscription = null;
    }

    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.removeAudioListeners();
      this.audio.src = '';
      this.audio = null;
    }

    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }

    this.currentLoadingSongId = song.id;
    this.updateState({ isLoading: true, currentSong: song, isPlaying: false, currentTime: 0 });

    const now = new Date();
    const playedAtUtc = now.toISOString();
    const timezone = (Intl && (Intl as any).DateTimeFormat)
      ? (Intl as any).DateTimeFormat().resolvedOptions().timeZone
      : undefined;
    const mp3Url = this.songService.getStreamingUrl(song.id, playedAtUtc, timezone) || (song.mp3Url || '');
    
    let endpoint = mp3Url.replace(/^https?:\/\/(localhost:7149|musify-backend.azurewebsites.net)\//, '');

    this.loadingSongSubscription = this.apiConnectionService.get<Blob>(endpoint, true, undefined, 'blob')
      .subscribe({
        next: (blob: Blob) => {
          if (this.currentLoadingSongId !== song.id) {
            return;
          }
          const audioUrl = URL.createObjectURL(blob);
          this.currentBlobUrl = audioUrl;
          this.audio = new Audio(audioUrl);
          this.audio.volume = this.playerStateSubject.value.volume;
          this.setupAudioListeners();
          
          this.audio.play().catch(err => {
            console.error('Audio play error:', err);
            this.updateState({ isLoading: false, isPlaying: false });
          });

          this.currentLoadingSongId = null;
          this.loadingSongSubscription = null;
        },
        error: (err) => {
          console.error('Failed to load audio:', err);
          if (this.currentLoadingSongId === song.id) {
            this.updateState({ isLoading: false, isPlaying: false });
            this.currentLoadingSongId = null;
          }
          this.loadingSongSubscription = null;
        }
      });
  }

  private setupAudioListeners(): void {
    if (!this.audio) return;

    this.audio.addEventListener('loadedmetadata', () => {
      this.updateState({ 
        duration: this.audio!.duration,
        isLoading: false 
      });
    });

    this.audio.addEventListener('timeupdate', () => {
      this.updateState({ currentTime: this.audio!.currentTime });
      
      if (this.audio && this.audio.duration > 0) {
        const progress = this.audio.currentTime / this.audio.duration;
        if (progress > 0.8) {
          this.preloadNextSong();
        }
      }
    });

    this.audio.addEventListener('play', () => {
      this.updateState({ isPlaying: true });
    });

    this.audio.addEventListener('pause', () => {
      this.updateState({ isPlaying: false });
    });

    this.audio.addEventListener('ended', () => {
      this.updateState({ isPlaying: false, currentTime: 0 });
      this.songEndedSubject.next();
    });

    this.audio.addEventListener('error', (e) => {
      console.error('Audio error:', e);
      this.updateState({ isLoading: false, isPlaying: false });
    });
  }

  private removeAudioListeners(): void {

  }

  play(): void {
    if (this.audio && this.audio.paused) {
      this.audio.play().catch(err => {
        console.error('Audio play error:', err);
      });
    }
  }

  pause(): void {
    if (this.audio && !this.audio.paused) {
      this.audio.pause();
    }
  }

  resume(): void {
    this.play();
  }

  stop(): void {
    if (this.loadingSongSubscription) {
      this.loadingSongSubscription.unsubscribe();
      this.loadingSongSubscription = null;
    }
    this.currentLoadingSongId = null;

    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.updateState({ isPlaying: false, currentTime: 0 });
    }
  }

  seekTo(time: number): void {
    if (this.audio) {
      this.audio.currentTime = time;
      this.updateState({ currentTime: time });
    }
  }

  setVolume(volume: number): void {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    
    if (this.audio) {
      this.audio.volume = clampedVolume;
    }
    
    this.updateState({ volume: clampedVolume, isMuted: clampedVolume === 0 });
    localStorage.setItem('playerVolume', clampedVolume.toString());
  }

  toggleMute(): void {
    const currentState = this.playerStateSubject.value;
    
    if (currentState.isMuted) {

      const volumeToRestore = currentState.volume > 0 ? currentState.volume : 1;
      this.setVolume(volumeToRestore);
    } else {

      if (this.audio) {
        this.audio.volume = 0;
      }
      this.updateState({ isMuted: true });
    }
  }

  getCurrentSong(): BriefSongDTO | null {
    return this.playerStateSubject.value.currentSong;
  }

  isPlaying(): boolean {
    return this.playerStateSubject.value.isPlaying;
  }

  private updateState(partialState: Partial<PlayerState>): void {
    const currentState = this.playerStateSubject.value;
    this.playerStateSubject.next({ ...currentState, ...partialState });
  }

  playSongFromQueue(song: BriefSongDTO, queue: BriefSongDTO[], startIndex: number): void {
    this.queueService.setQueue(queue, startIndex);
    this.playSong(song);
  }

  
  playSongWithRecommendations(song: BriefSongDTO): void {
    this.playSong(song);
    this.recommendationService.getContinuousPlaybackSongs(song, 15).subscribe(
      recommendedSongs => {
        if (recommendedSongs.length > 0) {
          console.log(`Auto-adding ${recommendedSongs.length} songs to queue for continuous playback`);
          this.queueService.setQueue([song, ...recommendedSongs], 0);
        }
      }
    );
  }

  playNext(): void {
    const nextSong = this.queueService.next();
    if (nextSong) {
      this.playSong(nextSong);
    }
  }

  playPrevious(): void {
    const currentState = this.playerStateSubject.value;
    if (currentState.currentTime > 3) {
      this.seekTo(0);
      if (!currentState.isPlaying) {
        this.play();
      }
      return;
    }
    const previousSong = this.queueService.previous();
    if (previousSong) {
      this.playSong(previousSong);
    }
  }

  private playNextInQueue(): void {
    const nextSong = this.queueService.next();
    
    if (nextSong) {
      if (this.preloadedAudio && this.preloadingSongId === nextSong.id) {
        this.usePreloadedAudio(nextSong);
      } else {
        this.playSong(nextSong);
      }
    } else {
      const currentSong = this.playerStateSubject.value.currentSong;
      if (currentSong) {
        console.log('Queue finished, getting recommendations...');
        this.recommendationService.getContinuousPlaybackSongs(currentSong, 20).subscribe(
          recommendedSongs => {
            if (recommendedSongs.length > 0) {
              console.log(`Adding ${recommendedSongs.length} recommended songs to queue`);
              this.queueService.setQueue(recommendedSongs, 0);
              this.playSong(recommendedSongs[0]);
            }
          }
        );
      }
    }
  }

  private preloadNextSong(): void {
    const nextSong = this.queueService.getNextSong();
    if (!nextSong || 
        this.preloadingSongId === nextSong.id || 
        (this.preloadedAudio && this.preloadingSongId === nextSong.id)) {
      return;
    }
    this.cancelPreload();

    this.preloadingSongId = nextSong.id;
    const now = new Date();
    const playedAtUtc = now.toISOString();
    const timezone = (Intl && (Intl as any).DateTimeFormat)
      ? (Intl as any).DateTimeFormat().resolvedOptions().timeZone
      : undefined;
    const mp3Url = this.songService.getStreamingUrl(nextSong.id, playedAtUtc, timezone) || (nextSong.mp3Url || '');
    
    let endpoint = mp3Url.replace(/^https?:\/\/(localhost:7149|musify-backend.azurewebsites.net)\//, '');

    this.preloadSubscription = this.apiConnectionService.get<Blob>(endpoint, true, undefined, 'blob')
      .subscribe({
        next: (blob: Blob) => {
          if (this.preloadingSongId !== nextSong.id) {
            return;
          }
          const audioUrl = URL.createObjectURL(blob);
          this.preloadedBlobUrl = audioUrl;
          this.preloadedAudio = new Audio(audioUrl);
          this.preloadedAudio.volume = this.playerStateSubject.value.volume;

          this.preloadedAudio.load();

          console.log('Preloaded next song:', nextSong.title);
          this.preloadSubscription = null;
        },
        error: (err) => {
          console.error('Failed to preload next song:', err);
          this.preloadingSongId = null;
          this.preloadSubscription = null;
        }
      });
  }

  private usePreloadedAudio(song: BriefSongDTO): void {
    if (!this.preloadedAudio || !this.preloadedBlobUrl) {
      this.playSong(song);
      return;
    }

    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
      this.removeAudioListeners();
      this.audio.src = '';
      this.audio = null;
    }

    if (this.currentBlobUrl) {
      URL.revokeObjectURL(this.currentBlobUrl);
      this.currentBlobUrl = null;
    }

    this.audio = this.preloadedAudio;
    this.currentBlobUrl = this.preloadedBlobUrl;
    this.preloadedAudio = null;
    this.preloadedBlobUrl = null;
    this.preloadingSongId = null;

    this.updateState({ 
      currentSong: song, 
      isPlaying: false, 
      currentTime: 0,
      isLoading: false 
    });

    this.setupAudioListeners();
    this.audio.play().catch(err => {
      console.error('Audio play error:', err);
      this.updateState({ isPlaying: false });
    });
  }

  private cancelPreload(): void {
    if (this.preloadSubscription) {
      this.preloadSubscription.unsubscribe();
      this.preloadSubscription = null;
    }

    if (this.preloadedAudio) {
      this.preloadedAudio.pause();
      this.preloadedAudio.src = '';
      this.preloadedAudio = null;
    }

    if (this.preloadedBlobUrl) {
      URL.revokeObjectURL(this.preloadedBlobUrl);
      this.preloadedBlobUrl = null;
    }

    this.preloadingSongId = null;
  }

  getQueueService(): QueueService {
    return this.queueService;
  }
}
