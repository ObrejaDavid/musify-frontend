import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { BriefSongDTO, SongDTO } from '../models/song.model';
import { SongService } from './song.service';

export interface QueueState {
  queue: SongDTO[];
  currentIndex: number;
  history: SongDTO[];
  repeat: 'none' | 'all' | 'one';
  shuffle: boolean;
  originalQueue: SongDTO[]; 
}

@Injectable({
  providedIn: 'root'
})
export class QueueService {
  private queueStateSubject = new BehaviorSubject<QueueState>({
    queue: [],
    currentIndex: -1,
    history: [],
    repeat: 'none',
    shuffle: false,
    originalQueue: []
  });

  public queueState$: Observable<QueueState> = this.queueStateSubject.asObservable();

  private queuePanelOpenSubject = new BehaviorSubject<boolean>(false);
  public queuePanelOpen$: Observable<boolean> = this.queuePanelOpenSubject.asObservable();

  constructor(private songService: SongService) {
    this.loadQueueFromStorage();
  }

  openQueuePanel(): void {
    this.queuePanelOpenSubject.next(true);
  }

  closeQueuePanel(): void {
    this.queuePanelOpenSubject.next(false);
  }

  toggleQueuePanel(): void {
    this.queuePanelOpenSubject.next(!this.queuePanelOpenSubject.value);
  }

  setQueue(songs: BriefSongDTO[], startIndex: number = 0): void {
    const state = this.queueStateSubject.value;
    
    this.updateState({
      queue: [...songs],
      currentIndex: startIndex,
      originalQueue: [...songs],
      history: state.currentIndex >= 0 && state.queue[state.currentIndex] 
        ? [...state.history, state.queue[state.currentIndex]] 
        : state.history
    });

    this.saveQueueToStorage();
  }

  addToQueue(song: BriefSongDTO): void {
    const state = this.queueStateSubject.value;
    const updatedQueue = [...state.queue, song];
    
    this.updateState({
      queue: updatedQueue,
      originalQueue: state.shuffle ? state.originalQueue : updatedQueue
    });

    this.saveQueueToStorage();
  }

  addNext(song: BriefSongDTO): void {
    const state = this.queueStateSubject.value;
    const insertIndex = state.currentIndex + 1;
    const updatedQueue = [
      ...state.queue.slice(0, insertIndex),
      song,
      ...state.queue.slice(insertIndex)
    ];
    
    this.updateState({
      queue: updatedQueue,
      originalQueue: state.shuffle ? state.originalQueue : updatedQueue
    });

    this.saveQueueToStorage();
  }

  removeFromQueue(index: number): void {
    const state = this.queueStateSubject.value;
    
    if (index < 0 || index >= state.queue.length) return;

    const updatedQueue = state.queue.filter((_, i) => i !== index);
    let newIndex = state.currentIndex;

    if (index < state.currentIndex) {
      newIndex = state.currentIndex - 1;
    } else if (index === state.currentIndex) {
      newIndex = state.currentIndex;
    }

    this.updateState({
      queue: updatedQueue,
      currentIndex: Math.max(-1, Math.min(newIndex, updatedQueue.length - 1)),
      originalQueue: state.shuffle ? state.originalQueue : updatedQueue
    });

    this.saveQueueToStorage();
  }

  getNextSong(): BriefSongDTO | null {
    const state = this.queueStateSubject.value;

    if (state.repeat === 'one' && state.currentIndex >= 0) {
      return state.queue[state.currentIndex];
    }

    if (state.currentIndex + 1 < state.queue.length) {
      return state.queue[state.currentIndex + 1];
    }

    if (state.repeat === 'all' && state.queue.length > 0) {
      return state.queue[0];
    }

    return null;
  }

 
  getPreviousSong(): BriefSongDTO | null {
    const state = this.queueStateSubject.value;

    if (state.currentIndex > 0) {
      return state.queue[state.currentIndex - 1];
    }

    if (state.repeat === 'all' && state.queue.length > 0) {
      return state.queue[state.queue.length - 1];
    }

    return null;
  }

  next(): BriefSongDTO | null {
    const state = this.queueStateSubject.value;
    const nextSong = this.getNextSong();

    if (!nextSong) return null;

    let newIndex: number;

    if (state.repeat === 'one') {
      newIndex = state.currentIndex;
    } else if (state.currentIndex + 1 < state.queue.length) {
      newIndex = state.currentIndex + 1;
    } else if (state.repeat === 'all') {
      newIndex = 0;
    } else {
      return null;
    }

    const newHistory = state.currentIndex >= 0 && state.queue[state.currentIndex]
      ? [...state.history, state.queue[state.currentIndex]].slice(-50)
      : state.history;

    this.updateState({
      currentIndex: newIndex,
      history: newHistory
    });

    this.saveQueueToStorage();
    return state.queue[newIndex];
  }

  previous(): BriefSongDTO | null {
    const state = this.queueStateSubject.value;
    const previousSong = this.getPreviousSong();

    if (!previousSong) return null;

    let newIndex: number;

    if (state.currentIndex > 0) {
      newIndex = state.currentIndex - 1;
    } else if (state.repeat === 'all') {
      newIndex = state.queue.length - 1;
    } else {
      return null;
    }

    this.updateState({
      currentIndex: newIndex
    });

    this.saveQueueToStorage();
    return state.queue[newIndex];
  }

  jumpToIndex(index: number): BriefSongDTO | null {
    const state = this.queueStateSubject.value;
    if (index < 0 || index >= state.queue.length) return null;

    const newHistory = state.currentIndex >= 0 && state.queue[state.currentIndex]
      ? [...state.history, state.queue[state.currentIndex]].slice(-50)
      : state.history;

    this.updateState({
      currentIndex: index,
      history: newHistory
    });

    this.saveQueueToStorage();
    return state.queue[index];
  }


  toggleShuffle(): void {
    const state = this.queueStateSubject.value;
    const newShuffleState = !state.shuffle;

    if (newShuffleState) {
      const currentSong = state.queue[state.currentIndex];
      const originalQueue = state.originalQueue.length > 0 ? state.originalQueue : [...state.queue];
      const shuffledQueue = this.shuffleArray([...state.queue]);
      const newIndex = currentSong ? shuffledQueue.findIndex(s => s.id === currentSong.id) : 0;

      this.updateState({
        shuffle: true,
        queue: shuffledQueue,
        originalQueue: originalQueue,
        currentIndex: newIndex >= 0 ? newIndex : 0
      });
    } else {
      const currentSong = state.queue[state.currentIndex];
      const restoredQueue = [...state.originalQueue];
      const newIndex = currentSong ? restoredQueue.findIndex(s => s.id === currentSong.id) : 0;

      this.updateState({
        shuffle: false,
        queue: restoredQueue,
        currentIndex: newIndex >= 0 ? newIndex : 0,
        originalQueue: []
      });
    }

    this.saveQueueToStorage();
  }

  setRepeat(mode: 'none' | 'all' | 'one'): void {
    this.updateState({ repeat: mode });
    this.saveQueueToStorage();
  }

  cycleRepeat(): void {
    const state = this.queueStateSubject.value;
    const modes: Array<'none' | 'all' | 'one'> = ['none', 'all', 'one'];
    const currentModeIndex = modes.indexOf(state.repeat);
    const nextMode = modes[(currentModeIndex + 1) % modes.length];
    
    this.setRepeat(nextMode);
  }

  clearQueue(): void {
    this.updateState({
      queue: [],
      currentIndex: -1,
      originalQueue: [],
      history: []
    });

    this.saveQueueToStorage();
  }


  getQueueState(): QueueState {
    return this.queueStateSubject.value;
  }


  hasNext(): boolean {
    return this.getNextSong() !== null;
  }

  hasPrevious(): boolean {
    return this.getPreviousSong() !== null;
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  private updateState(partialState: Partial<QueueState>): void {
    const currentState = this.queueStateSubject.value;
    this.queueStateSubject.next({ ...currentState, ...partialState });
  }


  private saveQueueToStorage(): void {
    try {
      const state = this.queueStateSubject.value;
      localStorage.setItem('queueState', JSON.stringify({
        queue: state.queue,
        currentIndex: state.currentIndex,
        repeat: state.repeat,
        shuffle: state.shuffle,
        originalQueue: state.originalQueue
      }));
    } catch (error) {
      console.error('Failed to save queue to storage:', error);
    }
  }

  private loadQueueFromStorage(): void {
    try {
      const stored = localStorage.getItem('queueState');
      if (stored) {
        const state = JSON.parse(stored);
        this.updateState({
          queue: state.queue || [],
          currentIndex: state.currentIndex ?? -1,
          repeat: state.repeat || 'none',
          shuffle: state.shuffle || false,
          originalQueue: state.originalQueue || []
        });
      }
    } catch (error) {
      console.error('Failed to load queue from storage:', error);
    }
  }
}
