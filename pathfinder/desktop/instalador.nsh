; Lo que dice el instalador además de los textos de Tauri. La dirección del pie sale de instalador.json.
!define MUI_WELCOMEPAGE_TITLE "AEON POE2 PathFinder"
!define MUI_WELCOMEPAGE_TEXT "EN DESARROLLO. Casi nada se ha probado jugando.$\r$\n$\r$\nLee el registro de Path of Exile 2 mientras juegas y te dice qué mejoras permanentes te dejas atrás. No toca el juego y no envía nada.$\r$\n$\r$\nProyecto independiente de la comunidad, sin afiliación con Grinding Gear Games ni aprobación suya.$\r$\n$\r$\nCódigo, versiones y fallos:$\r$\ngithub.com/Ghenwy/aeon-poe2-atlas$\r$\n$\r$\n$_CLICK"
!define MUI_FINISHPAGE_TITLE "AEON ya está instalado"
!define MUI_FINISHPAGE_TEXT "Pon Path of Exile 2 en ventana sin bordes. La primera vez, AEON te pedirá que elijas el Client.txt del juego. Se lee en tu PC y no se envía."

!macro NSIS_HOOK_PREFINISHPAGE
  !define MUI_FINISHPAGE_LINK "Código, versiones y fallos en GitHub"
  !define MUI_FINISHPAGE_LINK_LOCATION "${HOMEPAGE}"
!macroend
