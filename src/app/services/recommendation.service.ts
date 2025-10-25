import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { SongService } from './song.service';
import { AlbumsService } from './albums.service';
import { BriefSongDTO, SongDTO } from '../models/song.model';

@Injectable({
  providedIn: 'root'
})
export class RecommendationService {
  constructor(
    private songService: SongService,
    private albumsService: AlbumsService
  ) {}

  getRecommendedSongs(currentSong: SongDTO, limit: number = 10): Observable<SongDTO[]> {
    const recommendations: SongDTO[] = [];
    if (currentSong.albumId) {
      return this.albumsService.getAlbumSongs(currentSong.albumId).pipe(
        map(albumSongs => {
          const songs = albumSongs
            .filter(s => s.song.id !== currentSong.id)
            .map(s => s.song)
            .slice(0, limit);
          
            if (songs.length >= limit) {
            return songs;
          }
          
          return songs;
        }),
        catchError(() => this.fallbackRecommendations(currentSong, limit))
      );
    }

    if (currentSong.artistIds && currentSong.artistIds.length > 0) {
      return this.songService.getSongsByArtistId(currentSong.artistIds[0]).pipe(
        map(artistSongs => {
          const songs = artistSongs
            .filter(s => s.id !== currentSong.id)
            .slice(0, limit);
          
          if (songs.length >= limit) {
            return songs;
          }
          
          return songs;
        }),
        catchError(() => this.fallbackRecommendations(currentSong, limit))
      );
    }

    return this.fallbackRecommendations(currentSong, limit);
  }

  private fallbackRecommendations(currentSong: SongDTO, limit: number): Observable<SongDTO[]> {
    return this.songService.getTrending().pipe(
      map(songs => songs.filter(s => s.id !== currentSong.id).slice(0, limit)),
      catchError(() => of([]))
    );
  }

  getContinuousPlaybackSongs(currentSong: SongDTO, count: number = 20): Observable<SongDTO[]> {
    const observables: Observable<SongDTO[]>[] = [];

    if (currentSong.albumId) {
      const albumSongs$ = this.albumsService.getAlbumSongs(currentSong.albumId).pipe(
        map(songs => songs.map(s => s.song).filter(s => s.id !== currentSong.id)),
        catchError(() => of([]))
      );
      observables.push(albumSongs$);
    }

    if (currentSong.artistIds && currentSong.artistIds.length > 0) {
      const artistSongs$ = this.songService.getSongsByArtistId(currentSong.artistIds[0]).pipe(
        map(songs => songs.filter(s => s.id !== currentSong.id)),
        catchError(() => of([]))
      );
      observables.push(artistSongs$);
    }

    const trendingSongs$ = this.songService.getTrending().pipe(
      map(songs => songs.filter(s => s.id !== currentSong.id)),
      catchError(() => of([]))
    );
    observables.push(trendingSongs$);

    return forkJoin(observables).pipe(
      map(results => {
        const allSongs: SongDTO[] = [];
        const seenIds = new Set<number>([currentSong.id]);
        results.forEach(songs => {
          songs.forEach(song => {
            if (!seenIds.has(song.id) && allSongs.length < count) {
              allSongs.push(song);
              seenIds.add(song.id);
            }
          });
        });

        if (allSongs.length < count && results.length > 0) {
          const lastResult = results[results.length - 1];
          lastResult.forEach(song => {
            if (!seenIds.has(song.id) && allSongs.length < count) {
              allSongs.push(song);
              seenIds.add(song.id);
            }
          });
        }

        return allSongs.slice(0, count);
      }),
      catchError(() => of([]))
    );
  }
  
  getSmartNextSong(currentSong: SongDTO): Observable<SongDTO | null> {
    return this.getRecommendedSongs(currentSong, 1).pipe(
      map(songs => songs.length > 0 ? songs[0] : null),
      catchError(() => of(null))
    );
  }
}
