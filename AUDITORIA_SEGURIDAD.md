# Auditoria de seguridad de Cercle Castellane (10 dic 2026)

Tu lista esta pensada para tiendas con pagos. Cercle Castellane es una app estatica con Supabase, asi que cuatro puntos no existen en ella (precios, cantidades, cupones, pagos) y otros se aplican de otra forma.

## Resultado punto por punto

- [x] Claves fuera del frontend: solo hay la clave publica de Supabase, que esta pensada para ir en el navegador. No hay service_role, ni claves secretas, ni en el codigo ni en el historial de GitHub.
- [x] Roles fijados en servidor: todas las funciones de administracion (cuentas, dispositivos, red) comprueban es_admin() dentro de la base de datos. El navegador no puede darse rol de admin.
- [x] IDs validados (IDOR): todas las tablas tienen RLS activado. Las tablas de salud y sincronizacion solo dejan leer lo del propio usuario. Las tablas internas no tienen politicas, o sea que nadie las toca directamente.
- [x] Inputs escapados (XSS): prueba con texto malicioso metido por eventos, apodos, alumnos, diario, apuntes y tareas. Se muestra como texto en 23 vistas y no se ejecuta en ninguna.
- [x] Subidas validadas: copias JSON con estructura comprobada y ahora tope de 12 MB, calendario .ics 5 MB, CSV 2 y 3 MB, imagenes 15 MB solo tipo imagen.
- [x] .env fuera de Git: no existe ningun .env ni clave en el repositorio. Se anade .gitignore para que no entre en el futuro.
- [x] Consultas parametrizadas (SQL): la app no construye SQL; llama a funciones con parametros. Las funciones de Supabase usan search_path fijo.
- [x] Limite de intentos: Supabase Auth limita los intentos de acceso por su cuenta. El Captcha esta apagado a proposito.
- [ ] Rutas /admin protegidas: no hay rutas admin, pero las funciones de admin llegan a authenticated y se protegen solo con es_admin(). Pendiente de endurecer (ver abajo).
- [ ] Proteccion contra prompt injection: la app no usa IA generativa, no aplica por ahora.
- n/a Cantidades, precios en servidor, cupones, pagos por webhook: no existen en la app.

## Pendiente (requiere tu aprobacion, toca la base de datos)

1. Diez funciones se pueden llamar sin iniciar sesion: tv_*, red_pedir, red_estado, registrar_cuenta, estado_cuenta, disp_latido, disp_rol, health_push. Varias son necesarias (la TV, el iPhone con su token), asi que no se pueden cerrar a ciegas. Riesgo actual bajo, tienen limites internos (500 filas, 20 cuentas por hora).
2. Veinte funciones llegan a usuarios con sesion. Las de administracion son seguras por es_admin(); las demas se revisaran una a una.
3. Proteccion de contrasenas filtradas de Supabase: desactivada, puede requerir plan de pago.
4. Cambiar la contrasena que se escribio por error en el campo del Captcha y probar la recuperacion de contrasena.
