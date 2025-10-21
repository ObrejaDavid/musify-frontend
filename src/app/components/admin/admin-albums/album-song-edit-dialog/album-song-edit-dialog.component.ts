import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Album, AddSongToAlbumDTO } from '../../../../models/albums.model';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { BriefSongDTO, SongAlbumDTO, SongDTO } from '../../../../models/song.model';
import { SongService } from '../../../../services/song.service';
import { NotificationService } from '../../../../services/notification.service';
import { ActivatedRoute } from '@angular/router';
import { AlbumsService } from '../../../../services/albums.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatOptionModule } from '@angular/material/core';
import { NotificationMessages } from '../../../../constants/notification-messages';

@Component({
  selector: 'app-album-song-edit-dialog',
  imports: [
    CommonModule,
    MatCardModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule, 
    MatFormFieldModule,
    MatInputModule,
    MatTableModule,
    MatOptionModule,
    MatSelectModule,
    MatDialogModule
  ],
  templateUrl: './album-song-edit-dialog.component.html',
  styleUrls: ['./album-song-edit-dialog.component.scss']
})
export class AlbumSongEditDialogComponent {
  albumId!: number;
  albumTitle: string = '';
  songsInAlbum: SongAlbumDTO[] = [];
  newSongId: number = 0;
  error: string = '';
  songs: SongDTO[] = [];

  constructor(
      public dialogRef: MatDialogRef<AlbumSongEditDialogComponent>,
      @Inject(MAT_DIALOG_DATA) public data: Album,
      private albumService: AlbumsService,
      private route: ActivatedRoute,
      private notificationService: NotificationService,
      private songService: SongService,
    ) {}


    ngOnInit(): void {
    this.albumId = this.data.id;
    this.loadSongsInAlbum();
    this.loadSongs();
  }

  loadSongs() {
    this.songService.getAll().subscribe(songs => {
      this.songs = songs;
    });
  }

  loadSongsInAlbum() {
    this.albumService.getAlbumSongs(this.albumId).subscribe(songs => {
      this.songsInAlbum = songs;
    });
  }

  addSongToAlbum() {
    const addSongRequest: AddSongToAlbumDTO = {
      albumId: this.albumId,
      songId: this.newSongId
    };

    this.albumService.addAlbumSong(addSongRequest).subscribe({
      next: () => {
        this.notificationService.success(NotificationMessages.album.songAddedToAlbum);
        this.loadSongsInAlbum();
        this.newSongId = 0;
      },
      error: (err: any) => this.notificationService.error(NotificationMessages.album.songAddError)
    });
  }

  deleteSongFromAlbum(songId: number) {
    this.albumService.removeSongFromAlbum(songId).subscribe({
      next: () => {
        this.notificationService.success(NotificationMessages.album.songRemoved);
        this.loadSongsInAlbum();
      },
      error: (err: any) => this.notificationService.error(NotificationMessages.album.songRemoveError)
    });
  }

  showError(message: string) {
    this.error = message;
    this.notificationService.error(message);
  }

  close(): void {
    this.dialogRef.close();
  }

  save(): void {
    this.dialogRef.close(this.data);
  }
}
