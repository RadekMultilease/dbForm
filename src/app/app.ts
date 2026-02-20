import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MainFormComponent } from './form/main-form/main-form';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, MainFormComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('MultileaseDbForm');
}
