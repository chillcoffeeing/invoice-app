import { Articulo } from './articulo.modelo';

export type EstadoFactura = 'BORRADOR' | 'PENDIENTE' | 'PAGADA';

export interface Factura {
  id: string;
  usuarioId: string;
  estado: EstadoFactura;
  fechaEmision: string;
  plazoPagoDias: number;
  fechaVencimiento: string;
  descripcion: string;
  remitenteCalle: string;
  remitenteCiudad: string;
  remitenteCP: string;
  remitentePais: string;
  clienteNombre: string;
  clienteEmail: string;
  clienteCalle: string;
  clienteCiudad: string;
  clienteCP: string;
  clientePais: string;
  articulos: Articulo[];
  total: string | number;
  fechaPagada?: string | null;
  fechaEnviada?: string | null;
  creadaEn: string;
  actualizadaEn: string;
}

export interface FacturaInput {
  estado: EstadoFactura;
  fechaEmision: string;
  plazoPagoDias: number;
  descripcion?: string;
  remitenteCalle?: string;
  remitenteCiudad?: string;
  remitenteCP?: string;
  remitentePais?: string;
  clienteNombre?: string;
  clienteEmail?: string;
  clienteCalle?: string;
  clienteCiudad?: string;
  clienteCP?: string;
  clientePais?: string;
  articulos?: { nombre: string; cantidad: number; precio: number }[];
}
