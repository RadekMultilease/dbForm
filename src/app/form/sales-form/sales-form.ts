import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-sales-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './sales-form.html',
  styleUrls: ['./sales-form.css']
})
export class SalesFormComponent implements OnInit {
  salesForm!: FormGroup;

  constructor(private fb: FormBuilder) {}

  products: any[] = [];
  loadingProducts: boolean = false;

  ngOnInit() {
    this.salesForm = this.fb.group({
      title: ['', Validators.required],
      signing_date: ['', Validators.required],
      resumption_date: [''],
      end_date: [''],
      months_count: [12], // domyślnie 12 miesięcy
      product_id: [null],
      client: [null],
      details: [''],
      vehicle_value: [null],
      commission: [null],
    });
  }

  async fetchProducts() {
    if (this.products.length > 0) return;
    this.loadingProducts = true;
    try {
      const response = await fetch('http://localhost:3000/api/products');
      const data = await response.json();

      // Sortowanie po nazwie produktu
      this.products = data.sort((a: any, b: any) => 
        a.product_name.localeCompare(b.product_name, 'pl', { sensitivity: 'base' })
      );

    } catch (err) {
      console.error('Błąd pobierania produktów:', err);
    } finally {
      this.loadingProducts = false;
    }
  }

  calculateDates() {
    const signingDate = this.salesForm.get('signing_date')?.value;
    const months = parseInt(this.salesForm.get('months_count')?.value);

    if (!signingDate || isNaN(months)) {
      alert('Podaj datę podpisania i liczbę miesięcy!');
      return;
    }

    const startDate = new Date(signingDate);
    
    // Oblicz End Date: start + miesiące
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + months);

    // Oblicz Resumption Date: end - 1 miesiąc
    const resumptionDate = new Date(endDate);
    resumptionDate.setMonth(resumptionDate.getMonth() - 1);

    this.salesForm.patchValue({
      end_date: this.formatDate(endDate),
      resumption_date: this.formatDate(resumptionDate)
    });
  }

  private formatDate(date: Date): string {
    return date.toISOString().split('T')[0]; // Format YYYY-MM-DD
  }

  submitForm() {
    console.log(this.salesForm.value);
  }
}