import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'equipements',
  standalone: true
})
export class EquipementsPipe implements PipeTransform {
  transform(value: string | string[] | null | undefined): string[] {
    if (!value) return [];
    if (Array.isArray(value)) return value;
    if (typeof value === 'string') {
        return value.split(',').map(e => e.trim()).filter(e => e.length > 0);
    }
    return [];
  }
}
