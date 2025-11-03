import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ElementRef,
  ViewChild,
  OnDestroy,
  ChangeDetectorRef,
} from '@angular/core';
import { Component } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { TreeTableModule } from 'primeng/treetable';

export interface StatusType {
  active: string;
  inactive: string;
  suspended: string;
}

@Component({
  selector: 'ingos-tree-table',
  standalone: true,
  templateUrl: './tree-table.component.html',
  styleUrls: ['./tree-table.component.scss'],
  imports: [TreeTableModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'tree-table' }
})
export class TreeTableComponent implements OnDestroy {
  constructor(private cd: ChangeDetectorRef) {}
  @ViewChild('tableContainer', { static: true, read: ElementRef })
  tableContainer!: ElementRef;
  nodes: TreeNode[] = [];
  loading = false;
  totalRecords = 0;
  first = 0;
  rows = 30;

  private lastNames = [
    'Иванов', 'Петров', 'Сидоров', 'Смирнов', 'Кузнецов',
    'Попов', 'Васильев', 'Соколов', 'Михайлов', 'Новиков'
  ];
  
  private firstNames = [
    'Александр', 'Дмитрий', 'Максим', 'Сергей', 'Андрей',
    'Алексей', 'Артём', 'Илья', 'Кирилл', 'Михаил'
  ];
  
  private middleNames = [
    'Александрович', 'Дмитриевич', 'Максимович', 'Сергеевич', 'Андреевич',
    'Алексеевич', 'Артёмович', 'Ильич', 'Кириллович', 'Михайлович'
  ];

  private getRandomName(): string {
    const lastName = this.lastNames[Math.floor(Math.random() * this.lastNames.length)];
    const firstName = this.firstNames[Math.floor(Math.random() * this.firstNames.length)];
    const middleName = this.middleNames[Math.floor(Math.random() * this.middleNames.length)];
    return `${lastName} ${firstName} ${middleName}`;
  }
  private _boundOnScroll: any;
  private _scrollTarget?: HTMLElement | null;

  ngOnInit() {
    this.loadMoreData();
  }

  loadMoreData() {
    if (this.loading) return;

    this.loading = true;

    // Имитация загрузки данных
    const newNodes: TreeNode[] = [];

    for (let i = this.first; i < this.first + this.rows; i++) {
      // Randomly decide if this node will have children (50% chance)
      const hasChildren = Math.random() > 0.5;
      const children: TreeNode[] = [];
      
      if (hasChildren) {
        // Random number of children (1-3)
        const numChildren = Math.floor(Math.random() * 3) + 1;
        for (let j = 0; j < numChildren; j++) {
          const fullName = this.getRandomName();
          children.push({
            data: {
              fullName,
              email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
              phone: `+7 (999) ${String(i * 10 + j).padStart(3, '0')}-00-00`,
              agent: `Агент ${Math.floor(Math.random() * 10) + 1}`,
              status: ['Активен', 'Неактивен', 'Приостановлен'][
                Math.floor(Math.random() * 3)
              ],
              region: `Регион ${Math.floor(Math.random() * 5) + 1}`,
              department: `Подразделение ${Math.floor(Math.random() * 8) + 1}`,
              holding: `Холдинг ${Math.floor(Math.random() * 3) + 1}`,
            },
            children: [],
          });
        }
      }

      const fullName = this.getRandomName();
      newNodes.push({
        data: {
          fullName,
          email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
          phone: `+7 (999) ${String(i).padStart(3, '0')}-00-00`,
          agent: `Агент ${Math.floor(Math.random() * 10) + 1}`,
          status: ['Активен', 'Неактивен', 'Приостановлен'][
            Math.floor(Math.random() * 3)
          ],
          region: `Регион ${Math.floor(Math.random() * 5) + 1}`,
          department: `Подразделение ${Math.floor(Math.random() * 8) + 1}`,
          holding: `Холдинг ${Math.floor(Math.random() * 3) + 1}`,
        },
        children: children,
      });
    }

    this.nodes = [...this.nodes, ...newNodes];
    this.totalRecords += this.rows;
    this.first += this.rows;
    this.loading = false;
    console.log(this.nodes.length);

    console.log('DATA LOADED!!!');
    // Вызов детектирования изменений на случай, если обработчик скролла сработал вне Angular-зоны
    try {
      this.cd.detectChanges();
    } catch (e) {
      /* ignore */
    }
  }

  ngAfterViewInit() {
    // В PrimeNG p-treeTable с scrollable=true реальный скроллируемый элемент находится
    // внутри с классом .p-treetable-scrollable-body. Ищем его и вешаем обработчик.
    const hostEl = this.tableContainer.nativeElement as HTMLElement;
    const scrollEl = hostEl.querySelector(
      '.p-treetable-scrollable-body'
    ) as HTMLElement | null;

    const target = scrollEl || hostEl;
    // Привязываем контекст и сохраняем ссылку на привязанный обработчик, чтобы можно было
    // удалить слушатель в ngOnDestroy
    this._boundOnScroll = this.onScroll.bind(this);
    this._scrollTarget = target;
    target.addEventListener('scroll', this._boundOnScroll);
  }

  toggleNode(rowNode: any): void {
    rowNode.node.expanded = !rowNode.node.expanded;
    this.nodes = [...this.nodes]; // заставляем Angular обновить ссылку
  }

  getStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      'Активен': 'tree-table-status-chip active',
      'Неактивен': 'tree-table-status-chip inactive',
      'Приостановлен': 'tree-table-status-chip suspended'
    };
    return statusMap[status] || 'status-chip';
  }

  ngOnDestroy(): void {
    try {
      if (this._scrollTarget && this._boundOnScroll) {
        this._scrollTarget.removeEventListener('scroll', this._boundOnScroll);
      }
    } catch (e) {
      // безопасно игнорируем
    }
  }

  onScroll(event: any) {
    const scrollTop = event.target.scrollTop;
    const scrollHeight = event.target.scrollHeight;
    const clientHeight = event.target.clientHeight;

    // Проверяем, достиг ли скролл конца
    if (scrollTop + clientHeight >= scrollHeight - 10) {
      this.loadMoreData();
    }
  }
}
