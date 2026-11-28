# ENYI MOTORS - Tienda

Abrir la carpeta en VS Code > Live Server > "Go Live". (No abrir index.html con doble clic: el catalogo no cargaria.)

## Donde se edita cada cosa
- data/productos.csv : TODOS los productos. Se abre con Excel / Google Sheets. Guardar como "CSV UTF-8".
- data/motos.csv     : motos compatibles. bajo_encargo=SI marca las motos que se fabrican por pedido (50% anticipado).
- assets/productos/  : fotos. Nombre = codigo del producto (ej: APA160-01.webp). Acepta .webp .jpg .png
- js/config.js       : WhatsApp, telefono, direccion, redes, horario, "Quienes somos", condiciones de compra.
- css/styles.css     : colores (variables al inicio).

## Columnas de productos.csv
codigo (unico) | nombre | categoria (varias: A|B) | moto (varias: A|B) | marca | precio (solo numero, ej 30000)
variantes | descripcion | bajo_encargo (SI) | nuevo (SI) | publicado (SI/NO) | foto (opcional) | nota_interna (no se muestra)

## Agregar un producto
1. Nueva fila en productos.csv: codigo nuevo y unico, nombre, categoria, moto (o marca), precio.
2. Foto: guardarla en assets/productos/ con el MISMO nombre del codigo (ej: APA160-30.jpg).
3. Guardar y recargar la pagina. Para ocultar un producto: publicado = NO.
Sin precio (vacio o 0): se muestra "Precio por confirmar" y solo se consulta por WhatsApp.

## Variantes (columna "variantes")
Formato: Grupo=Valor:incremento|Valor:incremento / OtroGrupo=Valor|Valor
- Acabado=Estandar:0|Tornasol:8000|Dorado:8000  -> precio final = precio + incremento
- Talla=S|M|L|XL|XXL / Color=Negro|Blanco
Foto por variante: CODIGO-tornasol.webp, CODIGO-m.webp (opcion en minusculas, sin tildes).

## Cambiar un precio
Editar la celda precio de esa fila. Se refleja en catalogo, ficha y carrito.
