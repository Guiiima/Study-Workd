import { Component, input } from '@angular/core';
import { IconComponent, IconName } from '../icon/icon.component';

@Component({
  selector: 'app-empty-visual',
  imports: [IconComponent],
  template: `<span class="visual" aria-hidden="true"><span class="visual-card back"></span><span class="visual-card front"><app-icon [name]="icon()" /></span></span>`,
  styles: [`
    :host { display: inline-flex; margin-bottom: 20px; }
    .visual { position: relative; display: block; width: 82px; height: 72px; }
    .visual-card { position: absolute; display: grid; place-items: center; width: 56px; height: 60px; border: 1px solid #b9a9e7; border-radius: 11px; background: #f7f3ff; }
    .back { left: 8px; top: 2px; transform: rotate(-12deg); }
    .front { left: 23px; top: 10px; transform: rotate(5deg); color: #6736d1; background: #fff; box-shadow: 0 7px 18px #4c2c8810; }
    app-icon { width: 26px; height: 26px; }
  `],
})
export class EmptyVisualComponent { readonly icon = input<IconName>('cards'); }
