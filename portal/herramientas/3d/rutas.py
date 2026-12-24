"""Dónde está cada cosa. TALLER: carpeta de trabajo con norm.blend y los renders. PORTAL: la web, dos carpetas más arriba."""
import os
TALLER = os.environ.get('TALLER', '/tmp/taller')
PORTAL = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
