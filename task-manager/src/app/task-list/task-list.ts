import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../task';
import { Task } from '../models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './task-list.html',
  styleUrls: ['./task-list.css']
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  errorMessage = '';

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    this.errorMessage = '';
    this.taskService.getTasks().subscribe({
      next: (data) => {
        this.tasks = data;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || err.status === 401
          ? 'Please sign in again.'
          : 'Failed to load tasks. Please try again.';
      }
    });
  }

  deleteTask(task: Task, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (!confirm(`Delete "${task.title}"?`)) return;
    this.errorMessage = '';
    this.taskService.deleteTask(task.id).subscribe({
      next: () => this.tasks = this.tasks.filter(t => t.id !== task.id),
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to delete task.';
      }
    });
  }
}
