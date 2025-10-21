import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { BriefSongDTO } from '../models/song.model';
import { SongService } from './song.service';
import { ApiConnectionService } from './api-connection.service';
import { ApiRoutes } from '../config/route-paths';
import { environment } from '../../environments/environment';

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
    private apiConnectionService: ApiConnectionService
  ) {

    const savedVolume = localStorage.getItem('playerVolume');
    if (savedVolume) {
      const state = this.playerStateSubject.value;
      this.playerStateSubject.next({ ...state, volume: parseFloat(savedVolume) });
    }
  }

  playSong(song: BriefSongDTO): void {
    const currentState = this.playerStateSubject.value;

    if (currentState.currentSong?.id === song.id && this.audio) {
      if (this.audio.paused) {
        this.resume();
      } else {
        this.pause();
      }
      return;
    }

    this.loadSong(song);
  }

  private loadSong(song: BriefSongDTO): void {

    if (this.audio) {
      this.audio.pause();
      this.removeAudioListeners();
      this.audio = null;
    }

    this.updateState({ isLoading: true, currentSong: song });

    const now = new Date();
    const playedAtUtc = now.toISOString();
    const timezone = (Intl && (Intl as any).DateTimeFormat)
      ? (Intl as any).DateTimeFormat().resolvedOptions().timeZone
      : undefined;
    const mp3Url = this.songService.getStreamingUrl(song.id, playedAtUtc, timezone) || (song.mp3Url || '');
    
    let endpoint = mp3Url.replace(/^https?:\/\/(localhost:7149|musify-backend.azurewebsites.net)\//, '');

    this.apiConnectionService.get<Blob>(endpoint, true, undefined, 'blob')
      .subscribe({
        next: (blob: Blob) => {
          const audioUrl = URL.createObjectURL(blob);
          this.audio = new Audio(audioUrl);
          this.audio.volume = this.playerStateSubject.value.volume;
          this.setupAudioListeners();
          this.audio.play().catch(err => {
            console.error('Audio play error:', err);
            this.updateState({ isLoading: false, isPlaying: false });
          });
        },
        error: (err) => {
          console.error('Failed to load audio:', err);
          this.updateState({ isLoading: false, isPlaying: false });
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
}
