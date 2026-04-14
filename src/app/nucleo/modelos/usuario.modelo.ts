export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  empresaNombre?: string | null;
  empresaLogoUrl?: string | null;
  empresaCalle?: string | null;
  empresaCiudad?: string | null;
  empresaCP?: string | null;
  empresaPais?: string | null;
}

export type ActualizarPerfilInput = Partial<
  Pick<
    Usuario,
    | 'nombre'
    | 'empresaNombre'
    | 'empresaLogoUrl'
    | 'empresaCalle'
    | 'empresaCiudad'
    | 'empresaCP'
    | 'empresaPais'
  >
>;

export interface RespuestaAuth {
  accessToken: string;
  usuario: Usuario;
}
