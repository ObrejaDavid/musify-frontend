import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { UserReadDTO } from '../../../models/user.model';
import { CommonModule } from '@angular/common';
import { PlaylistDTO } from '../../../models/playlists.model';
import { PlaylistService } from '../../../services/playlists.service';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RoutePaths } from '../../../config/route-paths';

@Component({
  selector: 'app-public-profile',
  templateUrl: './public-profile.component.html',
  styleUrls: ['./public-profile.component.scss'],
  imports: [CommonModule, MatCardModule, MatIconModule]
})
export class PublicProfileComponent implements OnInit {
  user: UserReadDTO | null = null;
  playlists: PlaylistDTO[] = [];
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private userService: UserService,
    private playlistsService: PlaylistService
  ) {}

  ngOnInit(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    if (userId) {
      this.userService.getById(+userId).subscribe((user: UserReadDTO | null) => {
        if (user != null) {
          this.user = user;
          this.playlistsService.getPublicPlaylists().subscribe((playlists: PlaylistDTO[]) => {
            this.playlists = playlists.filter(p => p.userId === +userId);
          });
        } else {

        }
        this.user = user;
        this.playlistsService.getPublicPlaylists().subscribe((playlists: PlaylistDTO[]) => {
          this.playlists = playlists.filter(p => p.userId === +userId);
        });
      });
    }
  }

  viewPlaylist(id: number){

  }
}
