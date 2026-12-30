import { Component, input } from '@angular/core';

export type IconName = 'layers' | 'zap' | 'calendar' | 'chart' | 'trophy' | 'mail' | 'lock' | 'eye' | 'eye-off' | 'login' | 'user-plus' | 'play' | 'home' | 'users' | 'cards' | 'tag' | 'settings' | 'logout' | 'menu' | 'search' | 'chevron' | 'arrow' | 'plus';

@Component({
  selector: 'app-icon',
  template: `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      @switch (name()) {
        @case ('layers') { <path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/> }
        @case ('zap') { <path d="m13 2-3 8H4l7 12 3-8h6L13 2Z"/> }
        @case ('calendar') { <rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/> }
        @case ('chart') { <path d="M4 20V10M10 20V4M16 20v-8M22 20V2"/> }
        @case ('trophy') { <path d="M8 21h8M12 17v4M7 4h10v7a5 5 0 0 1-10 0V4ZM7 6H4v3a4 4 0 0 0 4 4M17 6h3v3a4 4 0 0 1-4 4"/> }
        @case ('mail') { <rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 8 10-8"/> }
        @case ('lock') { <rect x="4" y="10" width="16" height="12" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 15v2"/> }
        @case ('eye') { <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/> }
        @case ('eye-off') { <path d="M3 3 21 21M10.6 6.1A11 11 0 0 1 12 6c6.5 0 10 6 10 6a16 16 0 0 1-3.2 3.6M6.1 6.1C3.4 8 2 12 2 12s3.5 6 10 6c1.5 0 2.9-.3 4.1-.9M10 10a3 3 0 0 0 4 4"/> }
        @case ('login') { <path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/> }
        @case ('user-plus') { <circle cx="9" cy="8" r="4"/><path d="M2 21v-2a6 6 0 0 1 12 0v2M19 8v6M16 11h6"/> }
        @case ('play') { <path d="m7 4 14 8-14 8V4Z"/> }
        @case ('home') { <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z"/> }
        @case ('users') { <path d="M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 4.2a4 4 0 0 1 0 7.6M22 20v-2a4 4 0 0 0-3-3.9"/><circle cx="9" cy="8" r="4"/> }
        @case ('cards') { <rect x="6" y="5" width="15" height="16" rx="2"/><path d="M3 17V5a2 2 0 0 1 2-2h12M9 10h9M9 14h6"/> }
        @case ('tag') { <path d="M20 13 13 20a2 2 0 0 1-3 0l-8-8V3h9l9 8a2 2 0 0 1 0 2Z"/><circle cx="7" cy="8" r="1"/> }
        @case ('settings') { <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-2.8 2.8-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21h-4v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1-2.8-2.8.1-.1a1.7 1.7 0 0 0 .3-1.9A1.7 1.7 0 0 0 3 14H3v-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1 2.8-2.8.1.1a1.7 1.7 0 0 0 1.9.3A1.7 1.7 0 0 0 10 3.1V3h4v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 2.8 2.8-.1.1a1.7 1.7 0 0 0-.3 1.9A1.7 1.7 0 0 0 21 10h.1v4H21a1.7 1.7 0 0 0-1.6 1Z"/> }
        @case ('logout') { <path d="M10 17l5-5-5-5M15 12H3M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/> }
        @case ('menu') { <path d="M3 6h18M3 12h18M3 18h18"/> }
        @case ('search') { <circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/> }
        @case ('chevron') { <path d="m9 18 6-6-6-6"/> }
        @case ('arrow') { <path d="M4 12h16m-6-6 6 6-6 6"/> }
        @case ('plus') { <path d="M12 4v16M4 12h16"/> }
      }
    </svg>
  `,
  styles: [`:host { display: inline-flex; flex: none; width: 1.25em; height: 1.25em; vertical-align: middle; } svg { width: 100%; height: 100%; }`],
})
export class IconComponent { readonly name = input.required<IconName>(); }
