import { Component, signal, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { UserService } from '../../core/services/user.service';
import { UserDTO } from '../../core/models/user.model';


@Component({
  selector: 'app-buscar-componet',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './buscar.html',
  styleUrl: './buscar.scss'
})
export class BuscarComponent implements OnDestroy {
  query = signal('');
  results = signal<UserDTO[]>([]);
  loading = signal(false);
  searched = signal(false);

  private search$ = new Subject<string>();
  private sub = this.search$.pipe(
    debounceTime(350),
    distinctUntilChanged(),
    switchMap(q => {
      this.loading.set(true);
      return this.userService.getUsers({ nameUser: q, limit: 10 });
    })
  ).subscribe({
    next: (res) => {
      this.results.set(res.data);
      this.loading.set(false);
      this.searched.set(true);
    },
    error: () => {
      this.results.set([]);
      this.loading.set(false);
      this.searched.set(true);
    }
  });

  constructor(private userService: UserService, private router: Router) {}

  onInput(event: Event) {
    const val = (event.target as HTMLInputElement).value.trim();
    this.query.set(val);
    if (val.length >= 1) {
      this.search$.next(val);
    } else {
      this.results.set([]);
      this.searched.set(false);
    }
  }

  goToProfile(userId: string) {
    this.router.navigate(['/profile', userId]);
  }

  getAvatarColor(name: string): string {
    const colors = ['#e1306c','#405de6','#fd1d1d','#833ab4','#f77737','#fcb045','#12b886','#0095f6'];
    return colors[name.charCodeAt(0) % colors.length];
  }

  ngOnDestroy() {
    this.sub.unsubscribe();
  }
}