import { Component, signal } from '@angular/core';
import { Card } from 'reusable-union-kit';

@Component({
  imports: [Card],
  selector: 'app-cards',
  template: `
    <header class="page-header">
      <h1>Lista de cards</h1>
      <section>
        <ui-card
          [informative]="informative()"
          [actions]="actions"
          [selectedActionId]="selectedAction()"
          (actionSelected)="onActionSelected($event)"
          [imgExpandBtn]="img"
        >
          @switch (selectedAction()) {
            @case ('details') {
              <h2>Detalhes do pedido</h2>
              <p>Pedido #1024 — 3 itens, total de R$ 189,90.</p>
            }
            @case ('history') {
              <h2>Histórico</h2>
              <p>Pedido criado em 28/11/2026 e atualizado hoje.</p>
            }
            @case ('customer') {
              <h2>Cliente</h2>
              <p>Mariana Costa — mariana@example.com.</p>
            }
            @default {
              <p>Selecione um botão para ver mais informações.</p>
            }
          }
        </ui-card>
      </section>
    </header>
  `,
})
export class Cards {
  readonly informative = signal([
    { title: 'Pedido', description: '#1024' },
    { title: 'Cliente', description: 'Mariana Costa' },
    { title: 'Total', description: 189.9 },
  ]);

  readonly img = {
    open: '/open-angle.svg',
    closed: '/closed-angle.svg',
  };

  readonly actions = [
    {
      id: 'details',
      name: 'details',
      label: 'Detalhes',
      visible: true,
      run: () => this.onActionSelected('details'),
    },
    {
      id: 'history',
      name: 'history',
      label: 'Histórico',
      visible: true,
      run: () => this.onActionSelected('history'),
    },
    {
      id: 'customer',
      name: 'customer',
      label: 'Cliente',
      visible: true,
      run: () => this.onActionSelected('customer'),
    },
  ];

  readonly selectedAction = signal<string | null>(null);

  onActionSelected(actionId: string): void {
    this.selectedAction.set(actionId);
  }
}
