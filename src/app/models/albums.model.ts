import { Song } from './song.model';

export interface Album {
  id: number;
  title: string;
  description?: string;
  artistId?: number;
  genre?: string;
  releaseDate?: string;
  label?: string;
  imageUrl?: string;
  songs?: Song[];
}

export interface AlbumDTO {
  id: number;
  title: string;
  description?: string;
  artistId?: number;
  genre?: string;
  releaseDate?: string;
  label?: string;
  imageUrl?: string;
}

export interface AlbumRequestDTO {
  title: string;
  description?: string;
  artistId?: number;
  genre?: string;
  releaseDate?: string;
  label?: string;
  imageUrl?: string;
}

export interface AlbumResponseDTO {
  id: number;
  title: string;
  description?: string;
  artistId?: number;
  genre?: string;
  releaseDate?: string;
  label?: string;
  imageUrl?: string;
}

export interface AddSongToAlbumDTO {
  albumId: number;
  songId: number;
}

export interface AlbumSongsDTO {
  albumId: number;
  songId: number;
  position: number;
}

export interface AlbumSongsDeleteDTO {
  songId: number;
  albumId: number;
}

export class AlbumClass implements Album {
  id!: number;
  title!: string;
  description?: string;
  genre?: string;
  artistId?: number;
  releaseDate?: string;
  label?: string;
  imageUrl?: string;
  songs?: Song[];

  constructor(value?: Partial<AlbumClass>) {
    if (value) Object.assign(this, value);
  }

  public getDateNormalized(): string {
    return this.releaseDate ? new Date(this.releaseDate).toLocaleDateString() : '';
  }
}

export type AlbumSong = AlbumSongsDTO;
