import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, FormArray } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-alternative-title-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './alternative-title-dialog.component.html',
  styleUrls: ['./alternative-title-dialog.component.scss']
})
export class AlternativeTitleDialogComponent {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<AlternativeTitleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.form = this.fb.group({
      titles: this.fb.array([this.createTitleGroup()])
    });
  }

  get titles(): FormArray {
    return this.form.get('titles') as FormArray;
  }

  createTitleGroup(): FormGroup {
    return this.fb.group({
      title: ['', Validators.required],
      language: ['']
    });
  }

  addTitle(): void {
    this.titles.push(this.createTitleGroup());
  }

  removeTitle(index: number): void {
    if (this.titles.length > 1) {
      this.titles.removeAt(index);
    }
  }

  submit(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value.titles);
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
