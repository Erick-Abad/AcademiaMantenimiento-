# PTE Llenadora

- **Llenadora** reúne [L6](Llenadora/Llenadora%20L6/README.md) y [L7](Llenadora/Llenadora%20L7/COBERTURA-DOCUMENTAL.md), con sus documentos, contenidos y evaluaciones.
- **Lavadora** reúne [Validación L6](Lavadora/L6/README.md) y la inspección integral de Línea 1, con ocho clases basadas en el SWI-1014 y una evaluación propia.
- **Pasteurizadora** reúne la inspección integral actualizada de Línea 1, con once clases interactivas basadas en el SWI-1013 y una evaluación por código.
- **Herramientas** reúne los cursos de taladro, herramientas eléctricas, amoladora, fresadora y soldadura, asignables por separado.

Desde la raíz ejecuta `npm.cmd start` en PowerShell. La [portada](http://localhost:3000/) ofrece los accesos por código y de administrador. Las bibliotecas están disponibles para administradores y participantes con sesión; el enlace `/bibliotecas/` de un participante lo lleva a **Todos los cursos**. Ejecuta `npm.cmd test` para verificar el proyecto. Para consultar Llenadora L6 sin servidor desde la copia local, abre `bibliotecas.html` y elige **Abrir L6**.

Los archivos de resultados de L6 se conservan en `DATA_DIR`, y L7 guarda su historial en `DATA_DIR/l7`. Con la configuración local predeterminada, `DATA_DIR` es `Llenadora/Llenadora L6/data`.

En [Administración](http://localhost:3000/administracion/), **Preparar enseñanza** permite asignar uno o más cursos con un solo código individual. En **Asignaciones → Opciones → Agregar otra evaluación** se pueden añadir cursos al mismo código sin invalidarlo. El participante utiliza [el acceso con código](http://localhost:3000/capacitacion/) para estudiar y evaluar sus cursos asignados. El panel calcula el cumplimiento por participante y curso. También puede regenerarse el código o eliminar la asignación. La eliminación requiere la contraseña del administrador de la sesión y borra el avance y los intentos asociados.

En **Cursos y Biblioteca**, cada título representa un curso con sus unidades y capítulos. El participante completa los capítulos de Seguridad requeridos antes de avanzar al procedimiento. La evaluación se habilita al completar todos los capítulos y requiere un banco de 30 preguntas distintas con al menos 10 de Seguridad y 8 del resto. Cada intento presenta 4 de Seguridad y 4 de Procedimiento, priorizando unidades y capítulos distintos. Para aprobar se requiere un puntaje de 70/100 y al menos 3 aciertos de Seguridad. Los resultados históricos por documento se conservan.

En **Administración → Ver ejemplo** puedes explorar las asignaciones y evaluaciones ficticias y el resultado de un estudiante. La demostración admite filtros y simulaciones de asignación sin guardar cambios en los registros reales.

La biblioteca y el curso asignado muestran capítulos, figuras didácticas y actividades. **Administración → Cursos y Biblioteca → Ver contenidos y respuestas** vincula cada pregunta con su capítulo. Las evaluaciones y los PDF de resultados muestran el contenido del intento sin referencias documentales. Las unidades de Herramientas mantienen contenidos didácticos y excluyen los PDF y las figuras de las fuentes externas.

Las asignaciones y los intentos de Lavadora se guardan en `DATA_DIR/capacitaciones.json`. Las cuentas configuradas localmente guardan un hash de contraseña en `DATA_DIR/administradores.json`, excluido de Git. En **Administración → Administradores** se pueden crear cuentas, y activar o desactivar las que se crearon desde el panel. Para configurar o reemplazar una clave local, pasa una contraseña de al menos 12 caracteres por la entrada estándar de `node "Llenadora/Llenadora L6/tools/configurar-admin.js" erick` o cambia el argumento a `nelson`. La cuenta de Nelson queda pendiente hasta que se configure su clave.

En el servidor publicado, configura `ADMIN_ERICK_PASSWORD` y, cuando corresponda, `ADMIN_NELSON_PASSWORD` como secretos del servicio. `ADMIN_TOKEN` se reserva para clientes existentes de las API de Llenadora. Las pruebas automatizadas usan credenciales y datos ficticios.

## Despliegue en Render

1. Vincula la rama `main` a un servicio web **Node** con `npm install` para la compilación y `npm start` para iniciar. Usa un disco persistente en `/var/data` y configura `NODE_ENV=production`, `DATA_DIR=/var/data` y la clave administrativa en **Environment**. El archivo `render.yaml` incluye el disco y la configuración para un Blueprint.
2. Desde la copia local que contiene los PDF, ejecuta `npm.cmd run empaquetar:originales`. El paquete `originales-academia.tar.gz` reúne los PDF y las páginas completas. Contiene documentos privados.
3. Usa el destino que aparece en **Connect → SSH** en el servicio de Render. Abre **Símbolo del sistema** en la carpeta del paquete y reemplaza `USUARIO@HOST` en este comando por dicho destino.

   ```cmd
   ssh -T USUARIO@HOST "umask 077 && mkdir -p /var/data/originales && tar -xzf - -C /var/data/originales" < originales-academia.tar.gz
   ```

4. Entra como administrador y abre un original en **Enseñanzas**. La biblioteca, los códigos de capacitación y las evaluaciones pueden funcionar aunque el paquete aún no se haya transferido. En ese caso, el administrador verá un error 404 al intentar abrir un original.

Render conserva los originales bajo `DATA_DIR/originales`. Si tu servicio usa otro disco, puedes indicar la ubicación exacta con `PRIVATE_DOCUMENTS_DIR`. Consulta la [configuración de SSH en Render](https://render.com/docs/ssh).

Para actualizar los recursos visuales de L7 tras cambiar las fuentes, ejecuta desde esta raíz `python "Llenadora/Llenadora L6/tools/extract_documents.py" "Llenadora/Llenadora L7"`. Las figuras de Lavadora se regeneran con `python Lavadora/L6/tools/extraer_recursos.py`.
