// Song entity (matches backend Domain.Entities.Song)
export interface Song {
  id: number;
  title: string;
  duration: number;
  creationDate?: string;
  playCount?: number;
  mp3Url?: string;
  imageUrl?: string;
  albumId?: number;
  trackNumber?: number;
}

// Song DTO (matches backend SongDTO)
export interface SongDTO {
  id: number;
  title: string;
  artistsStageName?: string[];
  duration?: number;
  creationDate?: string;
  artistIds?: number[];
  albumId?: number;
  mp3Url?: string;
  imageUrl?: string;
}

export interface SongCreationDTO {
  title: string;
  creationDate: string;
  artistIds: number[];
  duration: number;
  albumId?: number;
  mp3Url?: string;
  imageUrl?: string;
}

export interface SongUpdateDTO {
  title: string;
  artistIds?: number[];
  mp3Url?: string;
  imageUrl?: string;
}

export interface AlternativeTitleDTO {
  title: string;
  language?: string;
}

export interface SongWithAlternativeTitlesDTO {
  songId: number;
  title: string;
  duration?: number;
  creationDate?: string;
  artistsStageName?: string[];
  alternativeTitles?: AlternativeTitleDTO[];
  mp3Url?: string;
  imageUrl?: string;
}

export interface AlternativeTitlesSongDTO {
  title: string[];
  language: (string | null)[];
}

export interface SongAlbumDTO {
  song: SongDTO;
  playCount: number;
  albumId?: number;
  trackNumber?: number;
}

export interface WatchAgainSongDTO {
  songDTO: SongDTO;
  lastPlayedAt: string; 
  timezone?: string;
  timesPlayedByUser: number;
}

export type BriefSongDTO = SongDTO;
export type BriefSongCreationDTO = SongCreationDTO;
export type BriefSongUpdateDTO = SongUpdateDTO;
