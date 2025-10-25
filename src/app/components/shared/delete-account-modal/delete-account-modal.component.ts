import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../../../services/user.service';
import { NotificationService } from '../../../services/notification.service';
import { Router } from '@angular/router';
import { RoutePaths } from '../../../config/route-paths';

@Component({
  selector: 'app-delete-account-modal',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './delete-account-modal.component.html',
  styleUrls: ['./delete-account-modal.component.scss']
})
export class DeleteAccountModalComponent {
  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  routePaths = RoutePaths;

  constructor(
    private userService: UserService,
    private notificationService: NotificationService,
    private router: Router
  ) {}

  onCancel(): void {
    this.close.emit();
  }

  onConfirmDelete(): void {
    this.userService.softDelete().subscribe({
      next: () => {
        this.notificationService.success('Account deleted successfully');
        this.close.emit();
        setTimeout(() => {
          this.router.navigate([this.routePaths.login]);
        }, 1000);
      },
      error: (error: any) => {
        console.error('Error deleting account:', error);
        this.notificationService.error('Failed to delete account');
      }
    });
  }

  onOverlayClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }
}
