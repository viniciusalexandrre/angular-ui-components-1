import { Component, computed, input, output, signal } from '@angular/core';
import { UiButton } from 'reusable-union-kit';
import { NgOptimizedImage } from '@angular/common';

interface CardAction {
  id: string;
  visible: boolean;
  label: string;
  name: string;
  run: () => void;
}

@Component({
  imports: [UiButton, NgOptimizedImage],
  selector: 'ui-card',
  styleUrl: './card.scss',
  templateUrl: './card.html',
})
export class Card {
  readonly informative = input.required<{ title: string; description: string | Date | number }[]>();
  readonly imgExpandBtn = input.required<{ open: string; closed: string }>();
  readonly status = input<{ title: string; style: string }>();
  readonly actions = input.required<CardAction[]>();
  readonly selectedActionId = input<string | null>(null);
  readonly actionSelected = output<string>();
  protected readonly open = signal<boolean>(false);

  protected readonly visibleActions = computed(() =>
    this.actions().filter((action) => action.visible),
  );

  protected toggleOpen(): void {
    this.open.update((isOpen) => !isOpen);
  }

  protected selectAction(action: CardAction): void {
    action.run();
    this.actionSelected.emit(action.id);
  }
}
