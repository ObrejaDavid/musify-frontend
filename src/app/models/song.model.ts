export interface BriefSongDTO {
  id: number;
  title: string;
  artistsStageName?: string[];
  duration?: number;
  creationDate?: Date;
  artistIds?: number[];
  albumId?: number;
  mp3Url?: string;
  imageUrl?: string;
}

export interface BriefSongCreationDTO {
  title: string;
  creationDate?: Date; 
  artistIds?: number[];
  duration?: number;
}

export interface BriefSongUpdateDTO {
  title: string;
  artistIds?: number[];
}

export interface AlternativeTitlesSongDTO {
  title: string[];
  language: (string | null)[];
}

export interface AlternativeTitleDTO {
  title: string;
  language?: string;
}

export interface SongWithAlternativeTitlesDTO {
  id: number;
  title: string;
  artistsStageName?: string[];
  duration?: number;
  creationDate?: Date;
  alternativeTitles?: AlternativeTitleDTO[];
  mp3Url?: string;
  imageUrl?: string;
}
