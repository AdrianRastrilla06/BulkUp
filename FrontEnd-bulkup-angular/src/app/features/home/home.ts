import { Component, signal } from '@angular/core';
import { UiCard } from '../../shared/components/ui-card/ui-card';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [UiCard, CommonModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  // 1. Calendario Mensual (Simulación de 31 días)
  diasSemanaNombres = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  offsetDias = new Array(4); // Espacios vacíos para que el día 1 cuadre en viernes

  diasMes = signal(
    Array.from({ length: 31 }, (_, i) => ({
      dia: i + 1,
      entrenado: [2, 4, 7, 9, 12, 14, 16, 19].includes(i + 1), // Días marcados como entrenados
      hoy: i + 1 === 20 // Marca el día actual
    }))
  );

  // 2. Gráfico de Músculos (Tailwind nativo)
  estadisticasMusculos = signal([
    { nombre: 'Pecho', porcentaje: 35, color: 'bg-blue-500' },
    { nombre: 'Espalda', porcentaje: 25, color: 'bg-indigo-500' },
    { nombre: 'Pierna', porcentaje: 20, color: 'bg-emerald-500' },
    { nombre: 'Brazos', porcentaje: 15, color: 'bg-amber-500' },
    { nombre: 'Hombros', porcentaje: 5, color: 'bg-purple-500' }
  ]);

  // 3. Cómputo Interactivo (Toggle Semana/Mes)
  vistaComputo = signal<'semana' | 'mes'>('semana');

  datosComputo = signal({
    semana: { volumen: '13.200', series: 28, tiempo: '3h 10m' },
    mes: { volumen: '54.500', series: 112, tiempo: '14h 45m' }
  });

  // 4. Último entrenamiento y Récord
  ultimoEntrenamiento = signal({
    titulo: 'Día de Pecho y Tríceps',
    fecha: 'Ayer',
    volumen: '4.500',
    tiempo: '1h 15m'
  });

  logroUltimaRutina = signal({
    ejercicio: 'Press Banca',
    peso: 100,
    detalle: 'Mejor serie histórica (+5kg)'
  });
}