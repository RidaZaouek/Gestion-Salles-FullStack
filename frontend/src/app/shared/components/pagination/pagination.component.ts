import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="pagination" *ngIf="totalPages > 1">
      <button class="page-btn" [disabled]="currentPage === 1" (click)="setPage(currentPage - 1)">
        <i class="fas fa-chevron-left"></i> Précédent
      </button>
      
      <div class="page-numbers">
        <button class="num-btn" *ngFor="let p of pages" 
                [class.active]="p === currentPage" 
                (click)="setPage(p)">
          {{ p }}
        </button>
      </div>
      
      <button class="page-btn" [disabled]="currentPage === totalPages" (click)="setPage(currentPage + 1)">
        Suivant <i class="fas fa-chevron-right"></i>
      </button>
    </div>
  `,
  styles: [`
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 2.5rem; }
    .page-btn { display: flex; align-items: center; gap: .5rem; padding: .6rem 1rem; background: white; border: 1.5px solid #e2e8f0; border-radius: 8px; color: #64748b; font-weight: 600; cursor: pointer; transition: .2s; font-family: 'Inter', system-ui, sans-serif;}
    .page-btn:hover:not(:disabled) { background: #f8fafc; color: #3b82f6; border-color: #cbd5e1; }
    .page-btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .page-numbers { display: flex; gap: .4rem; flex-wrap: wrap; justify-content: center;}
    .num-btn { width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; border: 1.5px solid #e2e8f0; border-radius: 8px; background: white; color: #64748b; font-weight: 600; cursor: pointer; transition: .2s; font-family: 'Inter', system-ui, sans-serif;}
    .num-btn:hover { background: #f8fafc; color: #3b82f6; }
    .num-btn.active { background: #3b82f6; border-color: #3b82f6; color: white; }
  `]
})
export class PaginationComponent implements OnChanges {
  @Input() totalItems = 0;
  @Input() pageSize = 10;
  @Input() currentPage = 1;
  @Output() pageChange = new EventEmitter<number>();
  
  pages: number[] = [];
  totalPages = 0;

  ngOnChanges() {
    this.totalPages = Math.ceil(this.totalItems / this.pageSize);
    // Recalcule la page courante si on dépasse (par ex suite à un filtre ou suppression)
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
        this.currentPage = this.totalPages;
        this.pageChange.emit(this.currentPage);
    }
    this.pages = Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  setPage(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.currentPage = page;
      this.pageChange.emit(this.currentPage);
    }
  }
}
