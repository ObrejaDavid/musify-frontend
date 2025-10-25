import { SongDTO } from "./song.model";

export interface Playlist {
  id: number;
  name: string;
  userId: number;
  type: string; 
  createdAt: string;
  updatedAt: string;
}

export interface SongDataForPlaylistDTO {
  songDTO: SongDTO;
  albumId?: number;
  albumName?: string;
  trackNumber?: number;
}

export interface PlaylistDTO {
  id: number;
  name: string;
  userId: number;
  type: string;
  createdAt: string;
  updatedAt: string;
  songIds?: number[];
}

export interface PlaylistCreateDTO {
  name: string;
  userId: number;
  type: string;
}

export interface PlaylistUpdateDTO {
  id: number;
  name: string;
  type?: string;
}

export interface PlaylistSongDTO {
  songId: number;
  playlistId: number;
}

export interface PlaylistAlbumDTO {
  playlistId: number;
  albumId: number;
}

export interface PlaylistUserDTO {
  userId: number;
  playlistId: number;
}

export interface ReorderSongsDTO {
  songIdsInOrder: number[];
}

export type PlaylistDto = PlaylistDTO;
export type CreatePlaylistDto = PlaylistCreateDTO;
export type UpdatePlaylistDto = Omit<PlaylistUpdateDTO, 'id'> & { newName: string };