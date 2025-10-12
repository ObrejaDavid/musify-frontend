import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PlaybarComponent } from './components/shared/playbar/playbar.component';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    PlaybarComponent
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular-net';
}
