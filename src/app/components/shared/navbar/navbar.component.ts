import { Component, Input, Output, EventEmitter, ViewChild, ElementRef } from '@angular/core';
import { CommonModule }    from '@angular/common';
import { RouterModule, Router }    from '@angular/router';
import { FormsModule }     from '@angular/forms';
import { MatToolbarModule }  from '@angular/material/toolbar';
import { MatSidenavModule }  from '@angular/material/sidenav';
import { MatListModule }     from '@angular/material/list';
import { MatIconModule }     from '@angular/material/icon';
import { MatButtonModule }   from '@angular/material/button';
import { UserProfileComponent }   from '../user-profile/user-profile.component';
import { RoutePaths }             from '../../../config/route-paths';
import { User }                   from '../../../models/user.model';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    UserProfileComponent,
  ],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  animations: [
    trigger('slideIn', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateX(20px)' }),
        animate('200ms ease-out', style({ opacity: 1, transform: 'translateX(0)' }))
      ]),
      transition(':leave', [
        animate('150ms ease-in', style({ opacity: 0, transform: 'translateX(20px)' }))
      ])
    ])
  ]
})
export class NavbarComponent {
  @Input() user: User | null = null;
  @Output() search = new EventEmitter<string>();
  @ViewChild('searchInput') searchInput!: ElementRef<HTMLInputElement>;

  isSearchExpanded = false;
  searchQuery = '';

  constructor(private router: Router) {}

  menuItems = [
    { label: 'Albums', route: `/${RoutePaths.home}/${RoutePaths.albums}`, icon: 'album' },
    { label: 'Artists', route: `/${RoutePaths.home}/${RoutePaths.artists}`, icon: 'person' },
    { label: 'Playlists', route: `/${RoutePaths.home}/${RoutePaths.playlists}`, icon: 'queue_music' },
    { label: 'Songs', route: `/${RoutePaths.home}/${RoutePaths.songs}`, icon: 'music_note' }
  ];

  toggleSearch(): void {
    this.isSearchExpanded = !this.isSearchExpanded;
    if (this.isSearchExpanded) {
      setTimeout(() => {
        this.searchInput?.nativeElement.focus();
      }, 200);
    }
  }

  closeSearch(): void {
    this.isSearchExpanded = false;
    this.searchQuery = '';
  }

  onSearchBlur(): void {
    // Close search if empty after a delay
    setTimeout(() => {
      if (!this.searchQuery && this.isSearchExpanded) {
        this.closeSearch();
      }
    }, 200);
  }

  performSearch(): void {
    if (this.searchQuery.trim()) {
      this.search.emit(this.searchQuery);
      this.router.navigate([`/${RoutePaths.home}/${RoutePaths.search}`], {
        queryParams: { q: this.searchQuery }
      });
    }
  }

  onSearch(query: string) {
    if (query.trim()) {
      this.router.navigate([`/${RoutePaths.home}/${RoutePaths.search}`], {
        queryParams: { q: query.trim() }
      });
    }
  }
}
