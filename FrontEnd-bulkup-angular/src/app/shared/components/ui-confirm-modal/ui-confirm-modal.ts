import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-ui-confirm-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-confirm-modal.html'
})
export class UiConfirmModal {
  @Input() isOpen = false;
  @Input() title = '';
  @Input() message = '';
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';
  @Input() type: 'danger' | 'info' | 'success' = 'info';
  @Input() icon = 'ti ti-info-circle';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}