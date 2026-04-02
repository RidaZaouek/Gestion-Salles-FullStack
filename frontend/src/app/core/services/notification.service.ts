import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

export interface Toast {
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface ConfirmRequest {
  message: string;
  onConfirm: () => void;
  onCancel?: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private toastSubject = new BehaviorSubject<Toast | null>(null);
  toast$ = this.toastSubject.asObservable();

  private confirmSubject = new Subject<ConfirmRequest>();
  confirm$ = this.confirmSubject.asObservable();

  toast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    this.toastSubject.next({ message, type });
    setTimeout(() => {
      this.toastSubject.next(null);
    }, 3000);
  }

  confirm(message: string, onConfirm: () => void, onCancel?: () => void) {
    this.confirmSubject.next({ message, onConfirm, onCancel });
  }
}
