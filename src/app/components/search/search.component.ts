import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { RoutePaths } from '../../config/route-paths';
import { SearchService } from '../../services/search.service';
import { SongService } from '../../services/song.service';
import { AlbumsService } from '../../services/albums.service';
import { ArtistsService } from '../../services/artist.service';
import { BriefSongDTO } from '../../models/song.model';
import { AlbumResponseDTO } from '../../models/albums.model';
import { ArtistDTO } from '../../models/artist.model';
import { PlaylistDto } from '../../models/playlists.model';
import { Paginator } from './paginator';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    RouterModule,
    MatCardModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss']
})
export class SearchComponent implements OnInit {
  routePaths = RoutePaths;
  query: string = '';
  isLoading: boolean = false;
  
  songs = new Paginator<BriefSongDTO>([], 6);
  albums = new Paginator<AlbumResponseDTO>([], 6);
  artists = new Paginator<ArtistDTO>([], 6);
  playlists = new Paginator<PlaylistDto>([], 6);

  constructor(
    private route: ActivatedRoute, 
    private searchService: SearchService, 
    private router: Router,
    private songService: SongService,
    private albumsService: AlbumsService,
    private artistsService: ArtistsService
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.query = params['q'] || '';

      if (this.query.trim()) {
        this.isLoading = true;
        this.searchService.search(this.query).subscribe({
          next: (results) => {
            this.songs.items = results.songs;
            this.albums.items = results.albums;
            this.artists.items = results.artists;
            this.playlists.items = results.playlists.filter(p => p.type === 'public');
            this.isLoading = false;
          },
          error: (error) => {
            console.error('Search error:', error);
            this.isLoading = false;
          }
        });
      }
    });
  }

  hasResults(): boolean {
    return (
      this.songs.items.length > 0 ||
      this.albums.items.length > 0 ||
      this.artists.items.length > 0 ||
      this.playlists.items.length > 0
    );
  }

  getTotalResults(): number {
    return (
      this.songs.items.length +
      this.albums.items.length +
      this.artists.items.length +
      this.playlists.items.length
    );
  }

  formatDuration(seconds?: number): string {
    if (!seconds) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  }

  getArtistName(artist: ArtistDTO): string {
    return artist.bandName || artist.stageName || 
           (artist.firstName && artist.lastName ? `${artist.firstName} ${artist.lastName}` : 'Unknown Artist');
  }

  getArtistType(artist: ArtistDTO): string {
    if (artist.bandName) return 'Band';
    if (artist.stageName) return 'Artist';
    if (artist.firstName && artist.lastName) return 'Solo Artist';
    return '';
  }

  viewSong(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.songs}`, id]);
  }

  viewAlbum(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.albums}`, id]);
  }

  viewArtist(id: number, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.artists}`, id]);
  }

  viewPlaylist(id: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.playlists}`, id]);
  }

  getSongImageUrl(songId: number): string {
    return this.songService.getSongPhotoUrl(songId);
  }

  getAlbumImageUrl(albumId: number): string {
    return this.albumsService.getAlbumPhotoUrl(albumId);
  }

  getArtistImageUrl(artistId: number): string {
    return this.artistsService.getPhotoUrl(artistId);
  }

  onImageError(event: any): void {
    event.target.style.display = 'none';
  }
}
