import { Component, Input } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms'; // 1. Dodaj ReactiveFormsModule
import { CommonModule } from '@angular/common'; // 2. Dodaj CommonModule (dla *ngFor, *ngIf)

@Component({
  selector: 'app-item-form',
  standalone: true, // 3. Upewnij się, że to jest true
  imports: [ReactiveFormsModule, CommonModule], // 4. KLUCZOWE: Dodaj tutaj
  templateUrl: './item-form.html',
  styleUrls: ['./item-form.css']
})
export class ItemForm {
  @Input() itemGroup!: FormGroup; // To jest ta grupa, którą przekazujesz z rodzica
  itemTypes: any[] = [];
  loading = false;

  async fetchItemTypes() {
    if (this.itemTypes.length > 0) return;

    this.loading = true;
    try {
      const response = await fetch('http://localhost:3000/api/item-types');
      const data = await response.json();

      // Sortowanie (opcjonalnie: najpierw po grupie, potem po nazwie)
      this.itemTypes = data.sort((a: any, b: any) => {
        if (a.group !== b.group) return a.group.localeCompare(b.group);
        return a.name.localeCompare(b.name);
      });
    } catch (err) {
      console.error('Błąd pobierania typów:', err);
    } finally {
      this.loading = false;
    }
  }
}