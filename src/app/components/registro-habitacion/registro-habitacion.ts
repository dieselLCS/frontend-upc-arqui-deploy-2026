import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import Swal from 'sweetalert2';
import { UtilService } from '../../services/util-service';
import { HabitacionService } from '../../services/habitacion-service';
import { Datacatalogo } from '../../models/datacatalogo';
import { Habitacion } from '../../models/habitacion';
import { MenuComponent } from '../../menu/menu.component';

interface HabitacionFormControls {
  numero: FormControl<string>;
  piso: FormControl<number | null>;
  precioNoche: FormControl<number | null>;
  tipoHabitacion: FormControl<number | null>;
  estadoHabitacion: FormControl<number | null>;
}

@Component({
  selector: 'app-registro-habitacion',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MenuComponent,
  ],
  templateUrl: './registro-habitacion.html',
  styleUrl: './registro-habitacion.css',
})
export class RegistroHabitacion implements OnInit {

  forms!: FormGroup<HabitacionFormControls>;

  lstTipos: Datacatalogo[] = [];
  lstEstados: Datacatalogo[] = [];

  private readonly utilService = inject(UtilService);
  private readonly habitacionService = inject(HabitacionService);

  ngOnInit(): void {

    this.forms = new FormGroup<HabitacionFormControls>({
      numero: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.pattern('^[0-9]{1,10}$')],
        updateOn: 'blur',
      }),
      piso: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(1), Validators.max(50)],
        updateOn: 'blur',
      }),
      precioNoche: new FormControl<number | null>(null, {
        validators: [Validators.required, Validators.min(50), Validators.max(9999)],
        updateOn: 'blur',
      }),
      tipoHabitacion: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
      estadoHabitacion: new FormControl<number | null>(null, {
        validators: [Validators.required],
      }),
    });

    this.utilService.listaTipoHabitacion().subscribe({
      next: (response) => (this.lstTipos = response),
    });

    this.utilService.listaEstadoHabitacion().subscribe({
      next: (response) => (this.lstEstados = response),
    });
  }

  enviar() {

    if (this.forms.invalid) {
      this.forms.markAllAsTouched();
      return;
    }

    const raw = this.forms.getRawValue();
    const datos: Habitacion = {
      numero: raw.numero,
      piso: raw.piso as number,
      precioNoche: raw.precioNoche as number,
      tipoHabitacion: {
        idDataCatalogo: raw.tipoHabitacion as number,
        iso: '',
        descripcion: '',
      },
      estadoHabitacion: {
        idDataCatalogo: raw.estadoHabitacion as number,
        iso: '',
        descripcion: '',
      },
    };

    this.habitacionService.registrarHabitacion(datos).subscribe({
      next: (response: any) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: response?.mensaje ?? 'Habitación registrada correctamente',
          icon: 'info',
        });
        this.forms.reset();
      },
      error: (err) => {
        Swal.fire({
          title: 'UPC : Mensajes',
          text: err?.error?.mensaje ?? 'Error al registrar la habitación',
          icon: 'error',
        });
      },
    });
  }
}
