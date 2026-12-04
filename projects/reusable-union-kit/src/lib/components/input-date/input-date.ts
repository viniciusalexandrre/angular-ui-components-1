import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  model,
  output,
  signal,
} from '@angular/core';
import { FormValueControl, ValidationError } from '@angular/forms/signals';
import { UiField } from '../field/field';

const DATE_INPUT_PATTERN = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

@Component({
  selector: 'ui-input-date',
  imports: [UiField],
  templateUrl: './input-date.html',
  styleUrl: './input-date.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[attr.id]': 'null' },
})
export class UiInputDate implements FormValueControl<string | null> {
  // testee
  readonly value = model<string | null>('');
  readonly touched = input<boolean>(false);
  readonly touch = output<void>();
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);
  readonly invalid = input<boolean>(false);
  readonly required = input<boolean>(false);
  readonly errors = input<readonly ValidationError[]>([]);
  readonly name = input<string>('');

  readonly label = input.required<string>();
  readonly id = input.required<string>();
  readonly placeholder = input<string>('dd/mm/aaaa');
  readonly allowPastDates = input<boolean>(false);
  readonly error = input<string | undefined>(undefined);

  readonly displayValue = signal('');
  readonly dateError = signal<string | null>(null);

  readonly displayedErrors = computed(() => {
    const errors = [...this.errors()];
    const message = this.dateError() ?? this.error();
    if (message) errors.push({ kind: 'date', message });
    return errors;
  });
  readonly showErrors = computed(
    () => (this.invalid() && this.touched()) || this.dateError() !== null || Boolean(this.error()),
  );
  readonly describedBy = computed(() => {
    if (this.showErrors()) return `${this.id()}-error`;
    return null;
  });

  constructor() {
    effect(() => {
      this.displayValue.set(this.formatValue(this.value()));
    });
  }

  onChange(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const raw = inputElement.value.replace(/\D/g, '').slice(0, 8);
    const formatted = [
      raw.slice(0, 2),
      raw.length > 2 ? raw.slice(2, 4) : '',
      raw.length > 4 ? raw.slice(4, 8) : '',
    ]
      .filter((part, index) => part || index === 0)
      .join('/');

    this.displayValue.set(formatted);
    this.dateError.set(null);

    if (raw.length === 0) {
      this.value.set('');
      return;
    }

    if (raw.length < 8) return;

    const date = this.parseDisplayDate(formatted);
    if (!date) {
      this.dateError.set('Informe uma data válida.');
      this.value.set('');
      return;
    }

    if (!this.allowPastDates() && date.getTime() < this.todayStart()) {
      this.dateError.set('A data não pode ser anterior à data atual.');
      this.value.set('');
      return;
    }

    this.value.set(date.toISOString());
  }

  onBlur(): void {
    const current = this.displayValue();
    if (current && !DATE_INPUT_PATTERN.test(current)) {
      this.dateError.set('Informe uma data válida.');
      this.value.set('');
      this.displayValue.set('');
    }
    this.touch.emit();
  }

  private formatValue(value: string | null): string {
    if (!value) return '';

    const isoDate = ISO_DATE_PATTERN.exec(value);
    if (isoDate) return `${isoDate[3]}/${isoDate[2]}/${isoDate[1]}`;

    if (DATE_INPUT_PATTERN.test(value)) return value;

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';

    return [
      String(date.getUTCDate()).padStart(2, '0'),
      String(date.getUTCMonth() + 1).padStart(2, '0'),
      date.getUTCFullYear(),
    ].join('/');
  }

  private parseDisplayDate(value: string): Date | null {
    const match = DATE_INPUT_PATTERN.exec(value);
    if (!match) return null;

    const [, dayText, monthText, yearText] = match;
    const day = Number(dayText);
    const month = Number(monthText);
    const year = Number(yearText);
    const date = new Date(0);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCFullYear(year, month - 1, day);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return date;
  }

  private todayStart(): number {
    const today = new Date();
    return Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  }
}
