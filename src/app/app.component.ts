import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PlaybarComponent } from './components/shared/playbar/playbar.component';
import { QueuePanelComponent } from './components/shared/queue-panel/queue-panel.component';
import { QueueService } from './services/queue.service';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    PlaybarComponent,
    QueuePanelComponent,
    CommonModule
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  title = 'angular-net';
  isQueueOpen = false;

  constructor(private queueService: QueueService) {
    this.queueService.queuePanelOpen$.subscribe(isOpen => {
      this.isQueueOpen = isOpen;
    });
  }

  closeQueue(): void {
    this.queueService.closeQueuePanel();
  }
}
