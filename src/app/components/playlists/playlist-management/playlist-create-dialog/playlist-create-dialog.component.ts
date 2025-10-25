import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-playlist-create-dialog',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    MatDialogModule,
    MatFormFieldModule, 
    MatInputModule, 
    MatButtonModule, 
    MatSelectModule,
    MatIconModule
  ],
  templateUrl: './playlist-create-dialog.component.html',
  styleUrls: ['./playlist-create-dialog.component.scss']
})
export class PlaylistCreateDialogComponent {
  name = '';
  type: 'public' | 'private' = 'public';

  constructor(
    public dialogRef: MatDialogRef<PlaylistCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    if (this.name.trim() && this.type) {
      this.dialogRef.close({ name: this.name.trim(), type: this.type });
    }
  }

  get isValid(): boolean {
    return this.name.trim().length > 0 && !!this.type;
  }
}
