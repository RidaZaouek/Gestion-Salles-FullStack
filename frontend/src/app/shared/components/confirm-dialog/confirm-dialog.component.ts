import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, ConfirmRequest } from '../../../core/services/notification.service';
import { trigger, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="overlay" *ngIf="request" [@fadeIn]>
      <div class="dialog" [@scaleIn]>
        <div class="dialog-icon">
          <i class="fas fa-question-circle"></i>
        </div>
        <div class="dialog-content">
          <h3>Confirmation</h3>
          <p>{{ request.message }}</p>
        </div>
        <div class="dialog-actions">
          <button class="btn btn-outline" (click)="cancel()">Annuler</button>
          <button class="btn btn-primary" (click)="confirm()">Confirmer</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; background-color: rgba(15, 23, 42, 0.5); backdrop-filter: blur(2px); z-index: 10000; display: flex; align-items: center; justify-content: center; }
    .dialog { background: white; border-radius: 12px; width: 100%; max-width: 400px; padding: 1.5rem; text-align: center; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1), 0 10px 10px -5px rgba(0,0,0,0.04); font-family: 'Inter', system-ui, sans-serif;}
    .dialog-icon { display: inline-flex; align-items: center; justify-content: center; width: 3rem; height: 3rem; border-radius: 50%; background: #eff6ff; color: #3b82f6; font-size: 1.5rem; margin-bottom: 1rem; }
    h3 { margin-bottom: 0.5rem; color: #1e293b; font-size: 1.25rem; font-weight: 700; }
    p { color: #64748b; margin-bottom: 1.5rem; line-height: 1.5; font-size: 0.95rem; }
    .dialog-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    .btn { padding: .75rem 1rem; border-radius: 8px; font-weight: 600; cursor: pointer; border: none; transition: .2s; }
    .btn-primary { background: #3b82f6; color: white; }
    .btn-primary:hover { background: #2563eb; }
    .btn-outline { background: white; border: 1.5px solid #e2e8f0; color: #64748b; }
    .btn-outline:hover { background: #f8fafc; color: #334155; }
  `],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [style({ opacity: 0 }), animate('200ms ease-out', style({ opacity: 1 }))]),
      transition(':leave', [animate('200ms ease-in', style({ opacity: 0 }))])
    ]),
    trigger('scaleIn', [
      transition(':enter', [style({ opacity: 0, transform: 'scale(0.95)' }), animate('200ms ease-out', style({ opacity: 1, transform: 'scale(1)' }))])
    ])
  ]
})
export class ConfirmDialogComponent implements OnInit {
  request: ConfirmRequest | null = null;

  constructor(private notificationService: NotificationService) {}

  ngOnInit() {
    this.notificationService.confirm$.subscribe(req => this.request = req);
  }

  cancel() {
    if (this.request?.onCancel) this.request.onCancel();
    this.request = null;
  }

  confirm() {
    if (this.request?.onConfirm) this.request.onConfirm();
    this.request = null;
  }
}
