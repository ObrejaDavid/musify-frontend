import { Album } from "./albums.model";
import { SongDTO } from "./song.model"

export interface Artist {
  id: number;
  stageName?: string;
  bandName?: string;
  birthday?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  type: string; 
  firstName?: string; 
  lastName?: string;  
  imageUrl?: string;
}

export interface ArtistDTO {
  id: number;
  stageName?: string;
  bandName?: string;
  type?: string;
  location?: string;
  birthday?: string;
  activeStart?: string;
  activeEnd?: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}

export interface ArtistCreateDTO {
  stageName?: string;
  bandName?: string;
  type?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  birthday?: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}

export interface ArtistUpdateDTO {
  id: number;
  stageName?: string;
  bandName?: string;
  type?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  imageUrl?: string;
}

export interface ArtistDeleteDTO {
  id: number;
}

export interface BandDTO {
  id?: number;
  bandName?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  imageUrl?: string;
}

export interface BandCreateDTO {
  bandName?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  imageUrl?: string;
}

export interface BandUpdateDTO {
  id: number;
  bandName?: string;
  location?: string;
  activeStart?: string;
  activeEnd?: string;
  imageUrl?: string;
}

export interface BandDeleteDTO {
  bandId: number;
}

export interface ArtistDetails extends Artist {
  members?: Artist[];
  bands?: Artist[];
  albums?: Album[];
  songs?: SongDTO[];
}
