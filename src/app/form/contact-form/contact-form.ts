import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormArray, ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

@Component({
  selector: 'app-contact-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './contact-form.html',
  styleUrls: ['./contact-form.css']
})
export class ContactFormComponent implements OnInit, OnDestroy {
  @Input() contactGroup!: FormGroup;
  
  searchResults: any[] = [];
  
  // Mechanizm do obsługi strumienia wyszukiwania
  private searchSubject = new Subject<string>();
  private destroy$ = new Subject<void>();
  isSearching: boolean = false;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    // // Konfiguracja "inteligentnego" wyszukiwania
    this.searchSubject.pipe(
      debounceTime(100),          // Czekaj 300ms po ostatnim znaku
      distinctUntilChanged(),      // Nie szukaj, jeśli tekst się nie zmienił
      takeUntil(this.destroy$)     // Posprzątaj po zamknięciu komponentu
    ).subscribe(searchText => {
      this.executeSearch(searchText);
    });

    this.contactGroup.get('nip')?.valueChanges
    .pipe(takeUntil(this.destroy$))
    .subscribe(value => {
      if (value) {
        // Usuwa spacje i myślniki
        const cleaned = value.replace(/[- ]/g, ''); 
        
        // Zmień wartość tylko jeśli faktycznie coś zostało wyczyszczone
        // emitEvent: false zapobiega nieskończonej pętli
        if (value !== cleaned) {
          this.contactGroup.get('nip')?.patchValue(cleaned, { emitEvent: false });
        }
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Ta funkcja jest wywoływana natychmiast przez (input) w HTML
  onSearchInput(event: any) {
    const text = event.target.value;
    this.searchSubject.next(text);
  }

  // Ta funkcja wykonuje realne zapytanie do API
  async executeSearch(text: string) {
    if (text.length <= 3) {
      this.searchResults = [];
      return;
    }

    this.isSearching = true; // Start animacji
    try {
      const response = await fetch(`http://localhost:3000/api/contacts/search?q=${encodeURIComponent(text)}`);
      this.searchResults = await response.json();
    } catch (err) {
      console.error('Błąd wyszukiwania:', err);
    } finally {
      this.isSearching = false; // Stop animacji (zadziała nawet przy błędzie!)
    }
  }

  // --- Reszta Twoich metod (selectContact, addItem, itp.) bez zmian ---

  async selectContact(suggestion: any) {
    try {
      const response = await fetch(`http://localhost:3000/api/contacts/${suggestion.id}`);
      const fullData = await response.json();

      const emailsArray = this.getArray('emails');
      const phonesArray = this.getArray('phones');
      
      while (emailsArray.length) emailsArray.removeAt(0);
      while (phonesArray.length) phonesArray.removeAt(0);

      this.contactGroup.patchValue({
        contact_id: fullData.id,
        name: fullData.name,
        nip: fullData.nip,
        regon: fullData.regon,
        type_id: fullData.type_id
      });

      if (fullData.emails?.length) {
        fullData.emails.forEach((e: string) => emailsArray.push(this.fb.control(e, [Validators.required, Validators.email])));
      } else { this.addItem('emails'); }

      if (fullData.phones?.length) {
        fullData.phones.forEach((p: string) => phonesArray.push(this.fb.control(p)));
      } else { this.addItem('phones'); }

      this.searchResults = [];
    } catch (err) {
      console.error('Błąd:', err);
    }
  }

  getArray(arrayName: 'emails' | 'phones'): FormArray {
    return this.contactGroup.get(arrayName) as FormArray;
  }

  addItem(arrayName: 'emails' | 'phones') {
    const arr = this.getArray(arrayName);
    const validator = arrayName === 'emails' ? [Validators.required, Validators.email] : [];
    arr.push(this.fb.control('', validator));
  }

  removeItem(arrayName: 'emails' | 'phones', i: number) {
    const arr = this.getArray(arrayName);
    if (arr.length > 1) arr.removeAt(i);
  }

  async fetchGusData() {
    console.log("fetch gus data")
    const nip = this.contactGroup.get('nip')?.value;
    if (!nip || nip.length !== 10) return alert('Wpisz poprawny NIP');
    try {
      const response = await fetch(`http://localhost:3000/api/gus/${nip}`);
      console.log(response)
      const data = await response.json();
      if (data) {
        this.contactGroup.patchValue({
          name: data.Nazwa,
          regon: data.Regon,
          type_id: data.Typ === 'P' ? 3 : 2 
        });
      }
    } catch (err) { alert('Błąd GUS'); }
  }

  clearForm() {
    // 1. Resetuje wszystkie pola typu tekst/numer do stanu null/pusty
    this.contactGroup.reset();

    // 2. Czyści tablice dynamiczne (emails i phones)
    const emailsArray = this.getArray('emails');
    const phonesArray = this.getArray('phones');

    while (emailsArray.length) {
      emailsArray.removeAt(0);
    }
    while (phonesArray.length) {
      phonesArray.removeAt(0);
    }

    // 3. Dodaje po jednym pustym polu startowym
    this.addItem('emails');
    this.addItem('phones');
  }
}