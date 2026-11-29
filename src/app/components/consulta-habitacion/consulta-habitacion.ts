import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { MenuComponent } from '../../menu/menu.component';
import { Datacatalogo } from '../../models/datacatalogo';
import { Habitacion } from '../../models/habitacion';
import { HabitacionService } from '../../services/habitacion-service';
import { UtilService } from '../../services/util-service';

interface ConsultaHabitacionFormControls {
  tipo: FormControl<number>;
  estado: FormControl<number>;
}

@Component({
  selector: 'app-consulta-habitacion',
  imports: [CommonModule, ReactiveFormsModule, MatTableModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatToolbarModule,
    MatButtonModule, MatPaginatorModule, MatSortModule, MatProgressBarModule, MenuComponent],
  templateUrl: './consulta-habitacion.html',
  styleUrl: './consulta-habitacion.css',
})
export class ConsultaHabitacion implements OnInit, AfterViewInit {

  private habitacionService = inject(HabitacionService);
  private utilService = inject(UtilService);

  forms!: FormGroup<ConsultaHabitacionFormControls>;
  cargando = signal(false);

  lstTipos = signal<Datacatalogo[]>([]);
  lstEstados = signal<Datacatalogo[]>([]);

  dataSource = new MatTableDataSource<Habitacion>([]);
  displayedColumns = ['idHabitacion', 'numero', 'piso', 'precioNoche', 'tipoHabitacion', 'estadoHabitacion'];

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit() {
    this.forms = new FormGroup<ConsultaHabitacionFormControls>({
      tipo: new FormControl(-1, { nonNullable: true }),
      estado: new FormControl(-1, { nonNullable: true }),
    });

    this.utilService.listaTipoHabitacion().subscribe({ next: (r) => this.lstTipos.set(r) });
    this.utilService.listaEstadoHabitacion().subscribe({ next: (r) => this.lstEstados.set(r) });

    // Ordenar también por las columnas anidadas (tipo y estado)
    this.dataSource.sortingDataAccessor = (h: any, columna: string) => {
      switch (columna) {
        case 'tipoHabitacion':   return h.tipoHabitacion?.descripcion?.toLowerCase() ?? '';
        case 'estadoHabitacion': return h.estadoHabitacion?.descripcion?.toLowerCase() ?? '';
        case 'numero':           return Number(h.numero) || h.numero;
        default:                 return h[columna];
      }
    };

    this.buscar();   // carga inicial con todas
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  filtrar() {
    this.buscar();
  }

  limpiar() {
    this.forms.reset({ tipo: -1, estado: -1 });
    this.buscar();
  }

  claseEstado(h: Habitacion): string {
    return (h.estadoHabitacion?.descripcion ?? '').toLowerCase();
  }

  private buscar() {
    const raw = this.forms.getRawValue();
    this.cargando.set(true);
    this.habitacionService
      .consultaDinamica(raw.tipo, raw.estado)
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (response) => {
          this.dataSource.data = response;
          this.paginator?.firstPage();
        },
        error: () => Swal.fire('Error', 'No se pudo consultar las habitaciones.', 'error'),
      });
  }
}
