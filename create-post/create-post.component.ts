import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PostService } from '../../core/services/post.service';
import { UserService } from '../../core/services/user.service';
import { UserDTO } from '../../core/models/user.model';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-create-post',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, NavbarComponent],
  templateUrl: './create-post.component.html',
  styleUrl: './create-post.component.scss'
})
export class CreatePostComponent implements OnInit {
  form: FormGroup;
  userId!: string;
  user = signal<UserDTO | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  previewUrl = signal<string | null>(null);
  selectedFile: File | null = null;
  isVideo = signal(false);

  constructor(
    private fb: FormBuilder,
    private postService: PostService,
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.form = this.fb.group({
      postDescription: ['', [Validators.required, Validators.maxLength(1000)]],
      isStory: [false],
      locationName: ['', Validators.maxLength(250)],
      latitude: [null, [Validators.min(-90), Validators.max(90)]],
      longitude: [null, [Validators.min(-180), Validators.max(180)]]
    });
  }

  ngOnInit() {
    this.userId = this.route.snapshot.paramMap.get('userId')!;
    this.userService.getUserById(this.userId).subscribe({
      next: (res) => this.user.set(res.data),
      error: () => {}
    });
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    const allowed = ['image/jpeg', 'image/png', 'video/mp4'];
    if (!allowed.includes(file.type)) {
      this.error.set('Solo se permiten archivos .jpg, .png o .mp4');
      return;
    }

    this.selectedFile = file;
    this.isVideo.set(file.type === 'video/mp4');
    this.error.set(null);

    const reader = new FileReader();
    reader.onload = (e) => this.previewUrl.set(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  removeMedia() {
    this.selectedFile = null;
    this.previewUrl.set(null);
    this.isVideo.set(false);
  }

  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (!this.selectedFile) {
      this.error.set('Debes seleccionar una imagen o video');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const formValue = this.form.value;
    this.postService.createPost(this.userId, {
      postDescription: formValue.postDescription,
      isStory: formValue.isStory,
      locationName: formValue.locationName || undefined,
      latitude: formValue.latitude ?? undefined,
      longitude: formValue.longitude ?? undefined,
      mediaUrl: this.selectedFile
    }).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(formValue.isStory ? '🎉 Historia publicada exitosamente' : '🎉 Publicación creada exitosamente');
        this.form.reset({ isStory: false });
        this.removeMedia();
        setTimeout(() => this.router.navigate(['/feed']), 2500);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.errors?.[0] ?? err?.error?.message ?? 'Error al crear la publicación';
        this.error.set(msg);
      }
    });
  }

  get descCtrl() { return this.form.get('postDescription')!; }
  get charCount() { return this.descCtrl.value?.length ?? 0; }
}
