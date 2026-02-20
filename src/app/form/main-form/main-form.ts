import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-main-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './main-form.html',
  styleUrls: ['./main-form.css']
})
export class MainFormComponent {
  mainForm: FormGroup;

  constructor(private fb: FormBuilder) {
    this.mainForm = this.fb.group({
      // SEKCJA 1: KLIENT
      client: this.createContactGroup(),

      // SEKCJA 2: SPRZEDAŻ
      sales: this.fb.group({
        product_name: ['', Validators.required],
        price_net: [null, [Validators.required, Validators.min(0)]],
        vat_rate: [23], 
        period_months: [24, [Validators.required, Validators.min(1)]]
      }),

      // SEKCJA 3: DOSTAWCA (Identyczna struktura co klient)
      vendor: this.createContactGroup(),

      // SEKCJA 4: PRZEDMIOT
      item: this.fb.group({
        item_type_id: [null, Validators.required], 
        description: ['', Validators.required],
        year: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
        vin: ['']
      })
    });
  }

  // Funkcja pomocnicza, żeby nie powtarzać kodu definicji pól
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

  // --- Dynamiczne Gettery ---
  getArray(groupName: 'client' | 'vendor', arrayName: 'emails' | 'phones'): FormArray {
    return this.mainForm.get(`${groupName}.${arrayName}`) as FormArray;
  }

  // --- Obsługa List (Maile/Telefony) ---
  addItem(groupName: 'client' | 'vendor', arrayName: 'emails' | 'phones') {
    const arr = this.getArray(groupName, arrayName);
    const validator = arrayName === 'emails' ? [Validators.required, Validators.email] : [];
    arr.push(this.fb.control('', validator));
  }

  removeItem(groupName: 'client' | 'vendor', arrayName: 'emails' | 'phones', i: number) {
    const arr = this.getArray(groupName, arrayName);
    if (arr.length > 1) arr.removeAt(i);
  }

  // --- Integracja z Twoim skryptem GUS ---
  async fetchGusData(groupName: 'client' | 'vendor') {
    const nip = this.mainForm.get(`${groupName}.nip`)?.value;
    
    if (!nip || nip.length !== 10) {
      alert('Wpisz poprawny NIP (10 cyfr)');
      return;
    }

    try {
      // Wywołanie Twojego skryptu przez mostek Node.js (api.js)
      const response = await fetch(`http://localhost:3000/search/${nip}`);
      if (!response.ok) throw new Error('Błąd połączenia z GUS');
      
      const data = await response.json();

      if (data) {
        this.mainForm.get(groupName)?.patchValue({
          name: data.Nazwa,
          regon: data.Regon,
          type_id: data.Typ === 'P' ? 3 : 2 
        });
      }
    } catch (err) {
      console.error('Błąd GUS:', err);
      alert('Nie udało się pobrać danych z GUS.');
    }
  }

  saveEverything() {
    if (this.mainForm.valid) {
      console.log('Zrzut całego formularza do bazy:', this.mainForm.value);
    } else {
      this.mainForm.markAllAsTouched();
      alert('Formularz zawiera błędy. Sprawdź czerwone pola.');
    }
  }
}