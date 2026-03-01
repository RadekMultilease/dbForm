import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ContactFormComponent } from '../contact-form/contact-form';
import { SalesFormComponent } from "../sales-form/sales-form";
import { ItemForm } from "../item-form/item-form";

@Component({
  selector: 'app-main-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ContactFormComponent, SalesFormComponent, ItemForm],
  templateUrl: './main-form.html',
  styleUrls: ['./main-form.css']
})
export class MainFormComponent {
  mainForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.mainForm = this.fb.group({
      client: this.createContactGroup(),
      vendor: this.createContactGroup(),
      sales: this.fb.group({
        product_name: ['', Validators.required],
        price_net: [null, [Validators.required, Validators.min(0)]],
        vat_rate: [23], 
        period_months: [24, [Validators.required, Validators.min(1)]]
      }),
      item: this.fb.group({
        item_type_id: [null, Validators.required], 
        description: ['', Validators.required],
        year: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
        vin: ['']
      })
    });
  }

  private createContactGroup(): FormGroup {
    return this.fb.group({
      contact_id: [null],
      name: ['', Validators.required],
      nip: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      regon: [''],
      type_id: [null],
      emails: this.fb.array([this.fb.control('', [Validators.required, Validators.email])]),
      phones: this.fb.array([this.fb.control('')])
    });
  }

  saveEverything() {
    if (this.mainForm.valid) {
      console.log('Zapis do bazy:', this.mainForm.value);
    } else {
      this.mainForm.markAllAsTouched();
    }
  }

  get clientGroup(): FormGroup {
  return this.mainForm.get('client') as FormGroup;
  }

  get vendorGroup(): FormGroup {
    return this.mainForm.get('vendor') as FormGroup;
  }
}