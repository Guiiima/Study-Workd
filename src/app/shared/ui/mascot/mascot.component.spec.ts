import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MascotComponent } from './mascot.component';

describe('MascotComponent', () => {
  let fixture: ComponentFixture<MascotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [MascotComponent] }).compileComponents();
    fixture = TestBed.createComponent(MascotComponent);
  });

  it('renders the official transparent asset with descriptive text', () => {
    fixture.componentRef.setInput('description', 'Mascote dando boas-vindas');
    fixture.detectChanges();
    const image = fixture.nativeElement.querySelector('img') as HTMLImageElement;
    expect(image.getAttribute('src')).toBe('assets/mascot/official.png');
    expect(image.alt).toBe('Mascote dando boas-vindas');
  });

  it('marks decorative artwork as hidden and supports contextual motion', () => {
    fixture.componentRef.setInput('decorative', true);
    fixture.componentRef.setInput('mood', 'loading');
    fixture.componentRef.setInput('size', 72);
    fixture.detectChanges();
    const wrapper = fixture.nativeElement.querySelector('.mascot') as HTMLElement;
    expect(wrapper.getAttribute('aria-hidden')).toBe('true');
    expect(wrapper.classList.contains('loading')).toBe(true);
    expect(wrapper.style.getPropertyValue('--mascot-size')).toBe('72px');
    expect((wrapper.querySelector('img') as HTMLImageElement).alt).toBe('');
  });

  it('uses the matching character variation for a milestone', () => {
    fixture.componentRef.setInput('mood', 'achievement');
    fixture.detectChanges();
    expect((fixture.nativeElement.querySelector('img') as HTMLImageElement).getAttribute('src')).toBe('assets/mascot/achievement.png');
  });
});
