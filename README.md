# Frontend — App de Facturas

SPA construida con **Angular 21** (standalone + signals + zoneless), **TailwindCSS v4** completamente tokenizado vía CSS variables y formularios reactivos.

## Requisitos
- Node.js 20+
- Backend corriendo en `http://localhost:3000` (ver carpeta `../backend`)

## Comandos

```bash
npm install
npm start          # http://localhost:4200
npm run build      # producción
```

## Estructura

```
src/
├── index.html
├── main.ts
├── styles.css                   # tokens tailwind v4 + tema claro/oscuro
├── environments/
└── app/
    ├── app.config.ts            # router, http, interceptor jwt, zoneless
    ├── app.routes.ts
    ├── app.ts                   # shell con sidebar + theme toggle
    ├── nucleo/
    │   ├── modelos/             # articulo, factura, usuario
    │   ├── servicios/           # auth, facturas, tema (signals)
    │   ├── interceptores/       # jwt
    │   ├── guardias/            # autenticado
    │   └── utilidades/          # formato, confetti
    ├── compartido/
    │   ├── command-palette/
    │   ├── confirmar-dialogo/
    │   ├── estado-vacio/
    │   ├── etiqueta-estado/
    │   └── skeleton/
    └── funcionalidades/
        ├── auth/
        │   ├── pagina-acceso/
        │   ├── pagina-registro/
        │   ├── pagina-recuperar/
        │   └── pagina-restablecer/
        ├── panel/
        │   └── pagina-panel/
        ├── facturas/
        │   ├── pagina-lista/
        │   ├── pagina-formulario/   # nueva y editar
        │   └── pagina-detalle/
        └── perfil/
            └── pagina-perfil/
```
