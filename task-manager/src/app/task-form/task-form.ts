import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { TaskService } from '../task';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css'
})
export class TaskFormComponent implements OnInit {
  task: Partial<Task> = { title: '', description: '', isCompleted: false };
  isEdit = false;
  loading = false;
  errorMessage = '';

  constructor(
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.loading = true;
      this.taskService.getTask(+id).subscribe({
        next: (t) => {
          this.task = { ...t };
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Failed to load task.';
        }
      });
    }
  }

  onSubmit(): void {
    this.errorMessage = '';
    if (!this.task.title?.trim()) {
      this.errorMessage = 'Title is required.';
      return;
    }
    this.loading = true;
    const payload = {
      title: this.task.title.trim(),
      description: this.task.description?.trim() ?? '',
      isCompleted: !!this.task.isCompleted
    };

    if (this.isEdit && this.task.id != null) {
      this.taskService.updateTask({ ...payload, id: this.task.id }).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Failed to update task.';
        },
        complete: () => { this.loading = false; }
      });
    } else {
      this.taskService.createTask(payload).subscribe({
        next: () => this.router.navigate(['/tasks']),
        error: (err) => {
          this.loading = false;
          this.errorMessage = err.error?.message || 'Failed to create task.';
        },
        complete: () => { this.loading = false; }
      });
    }
  }
}
