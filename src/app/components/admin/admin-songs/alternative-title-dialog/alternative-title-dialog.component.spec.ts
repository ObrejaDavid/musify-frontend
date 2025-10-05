import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AlternativeTitleDialogComponent } from './alternative-title-dialog.component';

describe('AlternativTitleDialogComponent', () => {
  let component: AlternativeTitleDialogComponent;
  let fixture: ComponentFixture<AlternativeTitleDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlternativeTitleDialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AlternativeTitleDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
