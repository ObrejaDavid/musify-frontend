import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { 
  Artist, 
  ArtistDTO,
  ArtistCreateDTO,
  ArtistUpdateDTO,
  BandDTO,
  BandCreateDTO,
  BandUpdateDTO,
  ArtistDetails 
} from '../models/artist.model';
import { ApiRoutes } from '../config/route-paths';
import { ApiConnectionService } from './api-connection.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ArtistsService {
  private baseUrl = ApiRoutes.artists;

  constructor(private api: ApiConnectionService) {}

  // GET /api/Artist
  getAll(): Observable<ArtistDTO[]> {
    return this.api.get<ArtistDTO[]>(this.baseUrl).pipe(
      map(artists => this.sortArtistsAlphabetically(artists))
    );
  }

  // GET /api/Artist/{id}
  getById(id: number): Observable<ArtistDTO> {
    return this.api.get<ArtistDTO>(`${this.baseUrl}/${id}`);
  }

  // POST /api/Artist
  create(artist: ArtistCreateDTO): Observable<void> {
    return this.api.post<void>(this.baseUrl, artist, true);
  }

  // PUT /api/Artist
  update(artist: ArtistUpdateDTO): Observable<void> {
    return this.api.put<void>(this.baseUrl, artist, true);
  }

  // DELETE /api/Artist?id={id}
  delete(id: number): Observable<void> {
    return this.api.delete<void>(`${this.baseUrl}?id=${id}`, true);
  }

  // POST /api/Artist/band
  createBand(band: BandCreateDTO): Observable<void> {
    return this.api.post<void>(`${this.baseUrl}/band`, band, true);
  }

  // PUT /api/Artist/band
  updateBand(band: BandUpdateDTO): Observable<void> {
    return this.api.put<void>(`${this.baseUrl}/band`, band, true);
  }

  // DELETE /api/Artist/band?id={id}
  deleteBand(id: number): Observable<void> {
    return this.api.delete<void>(`${this.baseUrl}/band?id=${id}`, true);
  }

  // GET /api/Artist/search?name={name}
  search(name: string): Observable<Artist[]> {
    return this.api.get<Artist[]>(`${this.baseUrl}/search`, false, { name }).pipe(
      map(artists => this.sortArtistsAlphabetically(artists))
    );
  }

  // GET /api/Artist/photo/{id} - Returns photo URL
  getPhotoUrl(id: number): string {
    return `${environment.apiUrl}${this.baseUrl}/photo/${id}`;
  }

  // Helper methods
  private sortArtistsAlphabetically<T extends { stageName?: string; bandName?: string; firstName?: string; lastName?: string }>(artists: T[]): T[] {
    return artists.sort((a, b) => {
      const nameA = this.getDisplayName(a).toLowerCase();
      const nameB = this.getDisplayName(b).toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }

  private getDisplayName(artist: { stageName?: string; bandName?: string; firstName?: string; lastName?: string }): string {
    if (artist.bandName) {
      return artist.bandName;
    }
    if (artist.stageName) {
      return artist.stageName;
    }
    if (artist.firstName && artist.lastName) {
      return `${artist.firstName} ${artist.lastName}`;
    }
    if (artist.firstName) {
      return artist.firstName;
    }
    if (artist.lastName) {
      return artist.lastName;
    }
    return 'Unknown Artist';
  }

  public getArtistDisplayName(artist: { stageName?: string; bandName?: string; firstName?: string; lastName?: string }): string {
    return this.getDisplayName(artist);
  }
}

