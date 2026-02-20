import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MainFormComponent } from './main-form';

describe('MainForm', () => {
  let component: MainFormComponent;
  let fixture: ComponentFixture<MainFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MainFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
