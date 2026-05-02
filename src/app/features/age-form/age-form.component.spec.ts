import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AgeFormComponent } from './age-form.component';
import { AuthService } from '../../core/auth.service';

describe('AgeFormComponent', () => {
  let component: AgeFormComponent;
  let fixture: ComponentFixture<AgeFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AgeFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: AuthService, useValue: { logout: jasmine.createSpy('logout') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AgeFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders the form with name and date of birth fields', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('#name')).toBeTruthy();
    expect(compiled.querySelector('#dateOfBirth')).toBeTruthy();
    expect(compiled.querySelector('#age')).toBeFalsy();
  });

  it('shows errors when submitting an empty form', () => {
    component.onSubmit();
    fixture.detectChanges();
    expect(component.submitted).toBeTrue();
    expect(component.nameErrors?.['required']).toBeTrue();
    expect(component.dobErrors?.['required']).toBeTrue();
    expect(component.calculatedAge).toBeNull();
  });

  it('accepts valid input and shows result', () => {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - 25);
    const dobStr = dob.toISOString().split('T')[0];

    component.ageForm.setValue({ name: 'Jane Doe', dateOfBirth: dobStr });
    component.onSubmit();
    fixture.detectChanges();

    expect(component.calculatedAge).not.toBeNull();
    const result = fixture.nativeElement.querySelector('.result');
    expect(result).toBeTruthy();
    expect(result.textContent).toContain('years old!');
  });

  it('calculateAge returns correct value for a known DOB', () => {
    const dob = new Date(1990, 0, 1); // local time, avoids UTC parse issues
    const today = new Date();
    let expected = today.getFullYear() - 1990;
    if (
      today.getMonth() < dob.getMonth() ||
      (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate())
    ) {
      expected -= 1;
    }
    expect(component.calculateAge(dob)).toBe(expected);
  });

  it('rejects a future date of birth', () => {
    const future = new Date();
    future.setFullYear(future.getFullYear() + 1);
    const futureStr = future.toISOString().split('T')[0];

    component.ageForm.get('dateOfBirth')?.setValue(futureStr);
    component.onSubmit();
    fixture.detectChanges();

    expect(component.dobErrors?.['futureDate']).toBeTrue();
    expect(component.calculatedAge).toBeNull();
  });

  it('hides result after form reset', () => {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - 30);
    component.ageForm.setValue({
      name: 'John Smith',
      dateOfBirth: dob.toISOString().split('T')[0],
    });
    component.onSubmit();
    expect(component.calculatedAge).not.toBeNull();

    component.resetForm();
    expect(component.calculatedAge).toBeNull();
    expect(component.submitted).toBeFalse();
  });
});
