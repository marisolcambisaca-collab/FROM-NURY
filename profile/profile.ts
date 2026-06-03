import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { UserService } from '../../core/services/user.service';
import { UserDTO } from '../../core/models/user.model';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, NavbarComponent],
  templateUrl: './profile.html',
  styleUrl: './profile.scss'
})
export class ProfileComponent implements OnInit {
  user = signal<UserDTO | null>(null);
  loading = signal(true);

  private readonly AVATAR_COLORS = [
    '#e1306c', '#405de6', '#fd1d1d', '#833ab4',
    '#f77737', '#fcb045', '#12b886', '#0095f6'
  ];

  constructor(
    private route: ActivatedRoute,
    private userService: UserService
  ) {}

  ngOnInit() {
    const userId = this.route.snapshot.paramMap.get('userId')!;
    this.userService.getUserById(userId).subscribe({
      next: (res) => {
        this.user.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  getAvatarColor(name: string): string {
    return this.AVATAR_COLORS[name.charCodeAt(0) % this.AVATAR_COLORS.length];
  }
}