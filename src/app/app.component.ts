import {
  ChangeDetectionStrategy,
  Component
} from '@angular/core';
import { TreeTableComponent } from './tree-table/tree-table.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  standalone: true,
  imports: [TreeTableComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
