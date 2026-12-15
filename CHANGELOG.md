# CHANGELOG · AEON POE2 PathFinder

## 0.1.0-alpha.2 · 2026-12-15

- Nueva guía del acto I, con 16 zonas, 23 objetivos, cinco permanentes y orientación basada en 12 pistas. Publicación en GitHub Pages. Se mantiene el laboratorio independiente.
- Registro opcional de última escena en navegador y de escenas nuevas en escritorio. Estados manuales y perfiles locales. Se ignoran los mensajes de chat en las pruebas.
- Contenedor Tauri con F8 global y ventana siempre visible opcionales, compilación Windows y macOS, prueba de arranque WebView2 y ensayo de Client.txt sintético.
- Corregidos los avances desde el cementerio y el regreso de Villafrey. Nueva documentación para jugadores, capturas y formulario de correcciones.
- El destino concreto permanece seleccionado al recorrer las zonas intermedias y sus requisitos previos.

- Fijada la prueba de Chromium en Ubuntu 24.04 para mantener compatibilidad con Playwright 1.55.

Pendiente de partida real: comprobar formato de escenas, foco, rendimiento y pistas de orientación.

## 0.1.0-alpha.1 · 2026-12-15

- Incorporados PRD 1.0, bitácora y revisión focal de tres proyectos.
- Laboratorio offline con mapa ficticio, dos perfiles, F8, filtros, destinos, recorrido y aviso de salida.
- Motor determinista de rutas con abstención para objetivos sin ubicación.
- Ensayos aislados de escena y consenso entre rotaciones y reflejos.
- Pruebas Node y prueba de navegador. Configuración inicial de CI multiplataforma.
- Sin acceso al cliente, captura ni instalador. Código publicado bajo licencia MIT.
