export interface Asociado {
  id: string;
  nombre: string;
  identificacion: string;
  estado_pipeline: string;
  aporte_49900_pagado?: boolean;
  ultima_actualizacion?: string;
}
