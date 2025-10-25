import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { Subject, takeUntil } from 'rxjs';
import { PlaylistService } from '../../../services/playlists.service';
import { PlaylistDTO } from '../../../models/playlists.model';
import { NotificationService } from '../../../services/notification.service';

export interface AddAlbumToPlaylistData {
  albumId: number;
  albumTitle: string;
}

@Component({
  selector: 'app-add-album-to-playlist-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatIconModule
  ],
  templateUrl: './add-album-to-playlist-dialog.component.html',
  styleUrls: ['./add-album-to-playlist-dialog.component.scss']
})
export class AddAlbumToPlaylistDialogComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  playlists: PlaylistDTO[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(
    public dialogRef: MatDialogRef<AddAlbumToPlaylistDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AddAlbumToPlaylistData,
    private playlistService: PlaylistService,
    private notification: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadPlaylists();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPlaylists(): void {
    this.playlistService.getPrivatePlaylists()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (playlists) => {
          this.playlists = playlists;
          this.isLoading = false;
        },
        error: () => {
          this.errorMessage = 'Failed to load playlists';
          this.isLoading = false;
        }
      });
  }

  addToPlaylist(playlistId: number): void {
    this.isLoading = true;
    this.playlistService.addAlbumToPlaylist(playlistId, this.data.albumId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.notification.success('Album added to playlist successfully!');
          this.dialogRef.close(true);
        },
        error: () => {
          this.isLoading = false;
          this.notification.error('Failed to add album to playlist');
        }
      });
  }

  cancel(): void {
    this.dialogRef.close(false);
  }
}
