import { Component, OnInit, signal } from '@angular/core';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { StoriesBarComponent } from '../../shared/components/stories-bar/stories-bar.component';
import { PostCardComponent } from '../../shared/components/post-card/post-card.component';
import { MOCK_POSTS, SUGGESTIONS, MockPost, MockUser } from '../../core/data/mock.data';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { UserDTO } from '../../core/models/user.model';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [NavbarComponent, StoriesBarComponent, PostCardComponent],
  templateUrl: './feed.component.html',
  styleUrl: './feed.component.scss'
})
export class FeedComponent implements OnInit {
  posts = signal<MockPost[]>([]);
  suggestions = signal<MockUser[]>(SUGGESTIONS);
  following = signal<Set<string>>(new Set());
  loading = signal(true);

  email: string | null;
  userId: string | null;

  private readonly AVATAR_COLORS = [
    '#e1306c', '#405de6', '#fd1d1d', '#833ab4',
    '#f77737', '#fcb045', '#12b886', '#0095f6'
  ];

  constructor(private userService: UserService, private authService: AuthService) {
    this.email = authService.currentUserEmail();
    this.userId = authService.currentUserId();
  }

  ngOnInit() {
    this.userService.getUsers({ limit: 20 }).subscribe({
      next: (res) => {
        const realUsers = res.data;
        if (realUsers.length > 0) {
          const mapped = MOCK_POSTS.map((post, i) => ({
            ...post,
            user: this.toMockUser(realUsers[i % realUsers.length], post.user)
          }));
          this.posts.set(mapped);

          const shownIds = new Set(mapped.slice(0, 3).map(p => p.user.id));
          const suggUsers = realUsers
            .filter(u => !shownIds.has(u.idUser))
            .slice(0, 5)
            .map(u => this.toMockUser(u));
          this.suggestions.set(suggUsers.length >= 2 ? suggUsers : SUGGESTIONS);
        } else {
          this.posts.set(MOCK_POSTS);
        }
        this.loading.set(false);
      },
      error: () => {
        this.posts.set(MOCK_POSTS);
        this.loading.set(false);
      }
    });
  }

  private toMockUser(u: UserDTO, fallback?: MockUser): MockUser {
    return {
      id: u.idUser,
      username: u.nameUnUser || u.nameUser.replace(/\s+/g, '.').toLowerCase(),
      displayName: u.nameUser,
      avatarColor: this.AVATAR_COLORS[u.nameUser.charCodeAt(0) % this.AVATAR_COLORS.length],
      avatarLetter: u.nameUser.charAt(0).toUpperCase(),
      isVerified: fallback?.isVerified ?? false,
      hasStory: fallback?.hasStory ?? false,
      storyViewed: false,
    };
  }

  getMyLetter(): string {
    return this.email?.charAt(0).toUpperCase() ?? 'Y';
  }

  getMyUsername(): string {
    return this.email?.split('@')[0] ?? 'usuario';
  }

  toggleFollow(id: string) {
    const set = new Set(this.following());
    if (set.has(id)) set.delete(id);
    else set.add(id);
    this.following.set(set);
  }

  isFollowing(id: string): boolean {
    return this.following().has(id);
  }
}
