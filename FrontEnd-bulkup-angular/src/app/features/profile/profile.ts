import { Component,} from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-profile',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {}
