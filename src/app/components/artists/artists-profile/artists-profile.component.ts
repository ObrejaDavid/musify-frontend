import { Component, OnInit } from '@angular/core';
import { ArtistDTO } from '../../../models/artist.model';
import { SongDTO } from '../../../models/song.model';
import { AlbumResponseDTO } from '../../../models/albums.model';
import { ArtistsService } from '../../../services/artist.service';
import { SongService } from '../../../services/song.service';
import { AlbumsService } from '../../../services/albums.service';
import { AudioService } from '../../../services/audio.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { RoutePaths } from '../../../config/route-paths';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-artists-profile',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule
  ],
  templateUrl: './artists-profile.component.html',
  styleUrl: './artists-profile.component.scss'
})
export class ArtistsProfileComponent implements OnInit {
  artist: ArtistDTO | null = null;
  songs: SongDTO[] = [];
  albums: AlbumResponseDTO[] = [];
  isLoading = true;
  errorMessage = '';
  routePaths = RoutePaths;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private artistService: ArtistsService,
    private songService: SongService,
    private albumsService: AlbumsService,
    private audioService: AudioService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const artistId = Number(params['id']);
      if (artistId) {
        this.loadArtistProfile(artistId);
      }
    });
  }

  private loadArtistProfile(artistId: number): void {
    this.isLoading = true;
    this.errorMessage = '';
    console.log('Loading artist profile for ID:', artistId);
    forkJoin({
      artist: this.artistService.getById(artistId),
      songs: this.songService.getSongsByArtistId(artistId).pipe(
        catchError(err => {
          console.warn('No songs for artist or failed to load songs:', err);
          return of([] as SongDTO[]);
        })
      ),
      albums: this.albumsService.getArtistAlbums(artistId).pipe(
        catchError(err => {
          console.warn('No albums for artist or failed to load albums:', err);
          return of([] as AlbumResponseDTO[]);
        })
      )
    }).subscribe({
      next: (data) => {
        this.artist = data.artist;
        this.songs = data.songs;
        this.albums = data.albums;
        this.isLoading = false;
        console.log('Artist profile loaded successfully:', this.artist);
      },
      error: (error) => {
        console.error('Error loading artist profile:', error);
        this.errorMessage = 'Failed to load artist profile';
        this.isLoading = false;
      }
    });
  }

  getArtistDisplayName(): string {
    if (!this.artist) return '';
    return this.artistService.getArtistDisplayName(this.artist);
  }

  getArtistType(): string {
    if (!this.artist) return '';
    return this.artist.bandName ? 'Band' : 'Solo Artist';
  }

  isBand(): boolean {
    return !!this.artist?.bandName;
  }


  getFullImageUrlArtist(id?: number): string {
    if (!id) return '';
    return this.artistService.getPhotoUrl(id);
  }

  getFullImageUrlSong(id?: number): string {
    if (!id) return '';
    return this.songService.getSongPhotoUrl(id);
  }

  getFullImageUrlAlbum(id?: number): string {
    if (!id) return '';
    return this.albumsService.getAlbumPhotoUrl(id);
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    } catch {
      return dateString.split('T')[0];
    }
  }

  formatDuration(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }


  playSong(song: SongDTO): void {
    this.audioService.playSong(song);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img) {
      img.src = '';
    }
  }

  viewSongDetails(songId: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}`, songId]);
  }

  viewAlbumDetails(albumId: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.albums}`, albumId]);
  }

  goBack(): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.artists}`]);
  }
}
