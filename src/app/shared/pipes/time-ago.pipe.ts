import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'timeAgo'
})
export class TimeAgoPipe implements PipeTransform {

  transform(value: string | Date): string {

    const date = new Date(value);
    const now = new Date();

    const diffMs = now.getTime() - date.getTime();

    const minutes = Math.floor(diffMs / 60000);
    const hours = Math.floor(diffMs / 3600000);
    const days = Math.floor(diffMs / 86400000);

    if (minutes < 1) {
      return 'agora mesmo';
    }

    if (minutes < 60) {
      return `há ${minutes} min`;
    }

    if (hours < 24) {
      return `há ${hours} h`;
    }

    if (days < 7) {
      return `há ${days} dia${days > 1 ? 's' : ''}`;
    }

    if (days < 30) {
      const weeks = Math.floor(days / 7);
      return `há ${weeks} semana${weeks > 1 ? 's' : ''}`;
    }

    if (days < 365) {
      const months = Math.floor(days / 30);
      return `há ${months} mês${months > 1 ? 'es' : ''}`;
    }

    const years = Math.floor(days / 365);
    return `há ${years} ano${years > 1 ? 's' : ''}`;
  }
}
