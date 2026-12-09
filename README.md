# OKTØ — Experiencias Digitales que Conectan

Landing page oficial de **OKTØ** (*"Hacemos tu web realidad"*), construida en HTML5, CSS3 y JavaScript Vanilla con shader WebGL interactivo en tiempo real, storytelling fijado por scroll (`sticky`), galería panorámica de videos de proyectos y diseño responsive optimizado para PC y celular.

## Estructura del proyecto

```text
.
├── index.html
├── README.md
├── .gitignore
├── css/
│   └── styles.css
├── js/
│   ├── hero-flow.js        # Shader WebGL del fondo azul fluido interactivo
│   └── main.js             # Preloader, storytelling por scroll, videos y showreel
├── fonts/
│   └── Satoshi-Variable.woff2
├── images/
│   ├── backgrounds/
│   │   └── hero-gradient.jpg
│   ├── brand/
│   │   ├── favicon-okto.png
│   │   ├── logo-okto.png
│   │   ├── logo-okto-loader.png
│   │   ├── logo-okto-icon.png
│   │   ├── logo-okto-bubbles.png
│   │   ├── logo-okto-word.png
│   │   ├── logo-ale-white.png
│   │   └── logo-colaborador-white.png
│   └── clients/
│       ├── logo-benedet-white.png
│       └── logo-drvicsmile-white.png
└── videos/
    ├── benedec.mp4
    └── doc-vic.mp4
```

## Secciones incluidas

1. **Pantalla de carga (`Preloader`)**: Animación del pulpo `OKTØ`, burbujas flotantes y lema *"Hacemos tu web realidad"*.
2. **Hero interactivo**: Fondo WebGL fluido en paleta azul eléctrico, cobalto, turquesa y menta con respuesta al cursor.
3. **¿Cómo lo hacemos?**: Storytelling fijado por scroll con 5 fases superpuestas e ilustraciones SVG animadas.
4. **Nuestros Resultados**: Marquesina doble en sentidos opuestos con fragmentos en vivo de los proyectos reales y enlaces directos a [Benedet](https://benedet.vercel.app/) y [Dr. VicSmile](https://drvictor-delta.vercel.app/).
5. **Logos de clientes**: Marquesina doble en blanco con `Dr. VicSmile` y `Benedet`.
6. **Showreel OKTØ**: Presentación coreografiada de 4 escenas combinando ambas webs con control de reproducción y enlaces directos.
7. **¿Por qué OKTO?**: Storytelling superpuesto con iluminación palabra por palabra al hacer scroll y cierre con el logo completo de `OKTØ`.
8. **Cierre**: Firmas de **Fundador** (`Ale`) y **Colaborador**.

## Despliegue rápido

Al ser un proyecto 100% estático (sin paso de build ni dependencias externas):

- **Vercel**: Importa el repositorio desde GitHub y haz clic en **Deploy** (Framework Preset: `Other`, Root Directory: `./`).
- **GitHub Pages**: En tu repositorio ve a **Settings → Pages → Source: Deploy from a branch (`main` / `/root`)**.
