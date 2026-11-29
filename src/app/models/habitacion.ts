import { Datacatalogo } from "./datacatalogo";

export interface Habitacion {

    idHabitacion?: number;
    numero: string;
    piso: number;
    precioNoche: number;
    tipoHabitacion: Datacatalogo;
    estadoHabitacion: Datacatalogo;

}
