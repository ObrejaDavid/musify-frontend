import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { PlaylistService } from '../../services/playlists.service';
import { UserService } from '../../services/user.service';
import { NotificationService } from '../../services/notification.service';
import { NotificationMessages } from '../../constants/notification-messages';
import { PlaylistDto } from '../../models/playlists.model';
import { UserReadDTO } from '../../models/user.model';
import { RoutePaths } from '../../config/route-paths';
import { Subject, takeUntil, forkJoin } from 'rxjs';
import { ConfirmDialogComponent } from '../shared/confirm-dialog/confirm-dialog.component';
import { PlaylistCreateDialogComponent } from './playlist-management/playlist-create-dialog/playlist-create-dialog.component';
import { PlaylistEditDialogComponent } from './playlist-management/playlist-edit-dialog/playlist-edit-dialog.component';

@Component({
  selector: 'app-playlists',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './playlists.component.html',
  styleUrls: ['./playlists.component.scss']
})
export class PlaylistsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  
  allPlaylists: PlaylistDto[] = [];
  isLoading = true;
  errorMessage = '';
  currentUser: UserReadDTO | null = null;
  routePaths = RoutePaths;
  userNames: Map<number, string> = new Map();

  constructor(
    private playlistService: PlaylistService,
    private userService: UserService,
    private notification: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadPlaylists();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadPlaylists(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.userService.getProfile()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (user) => {
          this.currentUser = user;
          this.loadAllPlaylistData();
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to load user profile';
          this.notification.error(NotificationMessages.user.notFound);
        }
      });
  }

  private loadAllPlaylistData(): void {
    if (!this.currentUser) return;

    forkJoin({
      privatePlaylists: this.playlistService.getPrivatePlaylists(),
      publicPlaylists: this.playlistService.getPublicPlaylists()
    })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.allPlaylists = [...data.privatePlaylists, ...data.publicPlaylists];
          
          const userIds = new Set<number>();
          this.allPlaylists.forEach((p: PlaylistDto) => {
            if (p.userId) userIds.add(p.userId);
          });
          
          this.loadUserNames(Array.from(userIds));
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
          this.errorMessage = 'Failed to load playlists';
          this.notification.error('Failed to load playlists');
        }
      });
  }

  private loadUserNames(userIds: number[]): void {
    userIds.forEach(userId => {
      this.userService.getById(userId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (user) => {
            if (user) {
              this.userNames.set(userId, `${user.firstName} ${user.lastName}`);
            } else {
              this.userNames.set(userId, 'Deleted User');
            }
          },
          error: () => {
            this.userNames.set(userId, 'Unknown User');
          }
        });
    });
  }

  getUserName(userId?: number): string {
    if (!userId) return 'Unknown User';
    return this.userNames.get(userId) || 'Loading...';
  }

  openCreatePlaylistDialog(): void {
    if (!this.currentUser) return;

    const dialogRef = this.dialog.open(PlaylistCreateDialogComponent, {
      width: '400px',
      data: { userId: this.currentUser.id }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result) {
          const createDto = {
            name: result.name,
            userId: this.currentUser!.id,
            type: result.type
          };
          
          this.playlistService.createPlaylist(createDto)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.loadAllPlaylistData();
                this.notification.success(NotificationMessages.playlist.createSuccess);
              },
              error: () => {
                this.notification.error(NotificationMessages.playlist.createError);
              }
            });
        }
      });
  }

  openEditPlaylistDialog(playlist: PlaylistDto): void {
    const dialogRef = this.dialog.open(PlaylistEditDialogComponent, {
      width: '400px',
      data: { name: playlist.name, id: playlist.id }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result) {
          const updateDto = {
            id: playlist.id,
            name: result,
            type: playlist.type
          };
          
          this.playlistService.updatePlaylist(updateDto)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.loadAllPlaylistData();
                this.notification.success(NotificationMessages.playlist.updateNameSuccess);
              },
              error: (err) => {
                console.error('Update playlist error:', err);
                this.notification.error(NotificationMessages.playlist.updateNameError);
              }
            });
        }
      });
  }

  deletePlaylist(playlist: PlaylistDto, event: Event): void {
    event.stopPropagation();

    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '350px',
      data: { message: `Are you sure you want to delete "${playlist.name}"?` }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe(result => {
        if (result === true) {
          this.playlistService.deletePlaylist(playlist.id)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: () => {
                this.allPlaylists = this.allPlaylists.filter((p: PlaylistDto) => p.id !== playlist.id);
                this.notification.success(NotificationMessages.playlist.deleteSuccess);
              },
              error: () => {
                this.notification.error(NotificationMessages.playlist.deleteError);
              }
            });
        }
      });
  }

  viewPlaylist(playlistId: number): void {
    this.router.navigate([`/${RoutePaths.home}/${RoutePaths.playlists}/${playlistId}`]);
  }

  formatDate(dateString?: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  isMyPlaylist(playlist: PlaylistDto): boolean {
    return playlist.userId === this.currentUser?.id;
  }

  onImageError(event: Event): void {
    const target = event.target as HTMLImageElement;
    target.style.display = 'none';
  }
}
