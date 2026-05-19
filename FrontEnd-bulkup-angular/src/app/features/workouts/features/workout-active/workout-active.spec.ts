import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WorkoutActive } from './workout-active';

describe('WorkoutActive', () => {
  let component: WorkoutActive;
  let fixture: ComponentFixture<WorkoutActive>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WorkoutActive],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkoutActive);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
