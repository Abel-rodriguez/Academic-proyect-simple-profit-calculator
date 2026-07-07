import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/contexts/AuthContext";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ManualsModal = ({ open, onOpenChange }: Props) => {
  const { isAdmin } = useAuth();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] w-[95vw] sm:w-full">
        <DialogHeader>
          <DialogTitle>Manuales del Sistema M.A.J.A</DialogTitle>
          <DialogDescription>Documentación completa del sistema de optimización de producción y ventas</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="user">
          <TabsList className="w-full">
            <TabsTrigger value="user" className="flex-1 text-xs sm:text-sm">Usuario</TabsTrigger>
            {isAdmin && <TabsTrigger value="admin" className="flex-1 text-xs sm:text-sm">Administrativo</TabsTrigger>}
            <TabsTrigger value="dev" className="flex-1 text-xs sm:text-sm">Programador</TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[60vh] mt-4 pr-2 sm:pr-4">
            <TabsContent value="user" className="space-y-5 text-sm">
              <h3 className="text-lg font-semibold text-foreground">Manual de Usuario</h3>
              
              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">1. Acceso al sistema</h4>
                <p className="text-muted-foreground leading-relaxed">Para ingresar al sistema M.A.J.A, diríjase a la pantalla de inicio de sesión e introduzca sus credenciales. Si es un usuario estándar, utilice el correo <code className="bg-muted px-1 rounded text-xs">usuario@test.com</code> con la contraseña <code className="bg-muted px-1 rounded text-xs">123456</code>. Una vez autenticado, será redirigido automáticamente al panel principal de la calculadora.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">2. Panel de variables del modelo</h4>
                <p className="text-muted-foreground leading-relaxed">En la parte superior del panel principal encontrará las variables económicas que rigen el modelo de optimización. Estas incluyen el precio de venta unitario, el costo variable por unidad, el costo fijo semanal y la meta de ganancia. Como usuario estándar, estos valores son de solo lectura y únicamente el administrador puede modificarlos.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">3. Uso de la calculadora semanal</h4>
                <p className="text-muted-foreground leading-relaxed">En la sección "Calculadora Semanal", ingrese la cantidad de unidades que planea producir por semana en el campo correspondiente. El sistema computará automáticamente los siguientes indicadores en tiempo real:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
                  <li><strong>Ingreso semanal:</strong> resultado de multiplicar el precio de venta por la cantidad de unidades producidas — I(x) = Precio × x.</li>
                  <li><strong>Costo semanal:</strong> suma del costo variable total más el costo fijo — C(x) = (Costo variable × x) + Costo fijo.</li>
                  <li><strong>Ganancia semanal:</strong> diferencia entre el ingreso y el costo total — G(x) = I(x) − C(x).</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">4. Proyección por período (semanal y mensual)</h4>
                <p className="text-muted-foreground leading-relaxed">El sistema permite proyectar los resultados económicos a lo largo de varias semanas. En la tarjeta "Proyección por Período", seleccione el número de semanas que desea evaluar (desde 1 hasta 12 semanas). El sistema calculará el ingreso acumulado, el costo acumulado y la ganancia o pérdida total del período seleccionado. Si elige 4 semanas, obtendrá la proyección mensual completa.</p>
                <p className="text-muted-foreground leading-relaxed">Cuando seleccione más de una semana, se desplegará automáticamente una tabla de desglose semanal que muestra los valores de cada semana individual junto con la ganancia acumulada, permitiéndole visualizar la evolución financiera semana a semana.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">5. Interpretación de indicadores de color</h4>
                <p className="text-muted-foreground leading-relaxed">El sistema utiliza un código de colores intuitivo para facilitar la lectura rápida de resultados:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
                  <li><span className="text-destructive font-semibold">Rojo (zona de pérdida):</span> la producción está por debajo del punto de equilibrio. Los costos superan los ingresos y la operación genera pérdidas.</li>
                  <li><span className="text-yellow-500 font-semibold">Amarillo (punto de equilibrio):</span> la producción cubre exactamente los costos totales. No se genera ganancia ni pérdida.</li>
                  <li><span className="text-green-500 font-semibold">Verde (zona de ganancia):</span> la producción supera el punto de equilibrio. Cada unidad adicional contribuye directamente a la utilidad.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">6. Resultados clave</h4>
                <p className="text-muted-foreground leading-relaxed">La tarjeta de "Resultados Clave" presenta tres métricas fundamentales:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
                  <li><strong>Margen de contribución:</strong> la ganancia bruta por cada unidad vendida (Precio − Costo variable). Es la cantidad que cada unidad aporta para cubrir los costos fijos.</li>
                  <li><strong>Punto de equilibrio:</strong> la cantidad mínima de unidades que se deben producir y vender para cubrir todos los costos. Se calcula como Costo fijo ÷ Margen de contribución.</li>
                  <li><strong>Unidades para la meta:</strong> la cantidad de unidades necesarias para alcanzar la meta de ganancia establecida por el administrador.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">7. Lectura de la gráfica</h4>
                <p className="text-muted-foreground leading-relaxed">La gráfica interactiva muestra tres curvas: la línea verde representa los ingresos I(x), la línea roja el costo total C(x) y la línea azul punteada la ganancia G(x). La línea vertical amarilla señala el punto de equilibrio y la línea azul vertical indica las unidades actualmente ingresadas en la calculadora. El área sombreada en verde representa visualmente la zona de ganancia. Pase el cursor sobre cualquier punto de la gráfica para ver los valores exactos.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">8. Tabla de valores</h4>
                <p className="text-muted-foreground leading-relaxed">La tabla presenta un conjunto de puntos representativos con sus respectivos ingresos, costos y ganancias. Las filas resaltadas en amarillo indican el punto de equilibrio y las resaltadas en azul corresponden a las unidades actualmente seleccionadas en la calculadora.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">9. Tema visual</h4>
                <p className="text-muted-foreground leading-relaxed">El sistema ofrece dos modos de visualización: tema claro y tema oscuro. Puede alternar entre ambos mediante el ícono de sol/luna ubicado en la barra superior (escritorio) o en el menú lateral (dispositivos móviles). La preferencia se guarda automáticamente para su próxima sesión.</p>
              </section>
            </TabsContent>

            <TabsContent value="admin" className="space-y-5 text-sm">
              <h3 className="text-lg font-semibold text-foreground">Manual Administrativo</h3>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">1. Acceso con privilegios de administrador</h4>
                <p className="text-muted-foreground leading-relaxed">Inicie sesión utilizando las credenciales de administrador: correo <code className="bg-muted px-1 rounded text-xs">admin@test.com</code> y contraseña <code className="bg-muted px-1 rounded text-xs">admin123</code>. Al autenticarse como administrador, tendrá acceso completo al sistema, incluyendo la capacidad de modificar las variables del modelo económico y acceder al manual administrativo exclusivo.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">2. Modificación de las variables del modelo</h4>
                <p className="text-muted-foreground leading-relaxed">Como administrador, el panel de variables mostrará campos editables en lugar de valores estáticos. Puede ajustar las siguientes variables según las condiciones reales del negocio:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-2 leading-relaxed">
                  <li><strong>Precio de venta unitario (Bs):</strong> el monto al que se vende cada unidad del producto al consumidor final. Valor predeterminado: 1.150 Bs. Incremente este valor si los precios de mercado han subido o redúzcalo para simular promociones.</li>
                  <li><strong>Costo variable unitario (Bs):</strong> el costo directo de producir cada unidad, incluyendo materia prima, insumos y mano de obra directa. Valor predeterminado: 950 Bs. Este valor fluctúa según los costos de materiales y proveedores.</li>
                  <li><strong>Costo fijo semanal (Bs):</strong> los gastos operativos semanales que se mantienen constantes independientemente del volumen de producción: alquiler del local, servicios públicos, nómina fija, seguros. Valor predeterminado: 8.000 Bs.</li>
                  <li><strong>Meta de ganancia (Bs):</strong> el objetivo de utilidad que la empresa desea alcanzar. El sistema calculará automáticamente cuántas unidades se necesitan producir y vender para alcanzar dicha meta. Valor predeterminado: 2.000.000 Bs.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">3. Proceso de guardado de cambios</h4>
                <p className="text-muted-foreground leading-relaxed">Después de ajustar cualquier variable, presione el botón "Guardar cambios" ubicado debajo del panel. El sistema confirmará la operación con un indicador visual verde "✓ Guardado". Los valores se almacenan en el almacenamiento local del navegador, por lo que se preservarán entre sesiones en el mismo dispositivo. Todos los cálculos, la gráfica, la tabla de valores y las proyecciones se actualizarán automática e instantáneamente.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">4. Impacto de las modificaciones en el modelo</h4>
                <p className="text-muted-foreground leading-relaxed">Al modificar las variables, tenga en cuenta los siguientes efectos en cascada:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1.5 leading-relaxed">
                  <li><strong>Reducir el margen (subir costo o bajar precio):</strong> el punto de equilibrio aumentará y se necesitarán más unidades para cubrir los costos fijos y alcanzar la meta.</li>
                  <li><strong>Aumentar el margen (bajar costo o subir precio):</strong> el punto de equilibrio disminuirá, haciendo la operación más eficiente.</li>
                  <li><strong>Incrementar el costo fijo:</strong> se requerirá mayor volumen de producción para alcanzar el equilibrio y las metas.</li>
                  <li><strong>Cambiar la meta de ganancia:</strong> afectará únicamente el cálculo de "unidades necesarias para la meta", sin impactar el punto de equilibrio.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">5. Uso de la proyección por período</h4>
                <p className="text-muted-foreground leading-relaxed">La función de proyección por período es especialmente útil para la planificación administrativa. Seleccione 4 semanas para obtener una proyección mensual completa y determinar si la operación genera ganancias o pérdidas a nivel mensual. Use la tabla de desglose semanal para identificar el punto exacto en el que la operación se vuelve rentable de forma acumulada.</p>
              </section>
            </TabsContent>

            <TabsContent value="dev" className="space-y-5 text-sm">
              <h3 className="text-lg font-semibold text-foreground">Manual del Programador</h3>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">1. Stack tecnológico</h4>
                <p className="text-muted-foreground leading-relaxed">El sistema M.A.J.A está construido sobre las siguientes tecnologías:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                  <li><strong>React 18 + TypeScript:</strong> framework principal para la interfaz de usuario, con tipado estático para mayor robustez del código.</li>
                  <li><strong>Vite:</strong> herramienta de construcción (bundler) que proporciona compilación rápida y recarga en caliente durante el desarrollo.</li>
                  <li><strong>Tailwind CSS + shadcn/ui:</strong> sistema de diseño basado en utilidades CSS con componentes prediseñados accesibles y personalizables.</li>
                  <li><strong>Recharts:</strong> librería de visualización de datos basada en React para la generación de gráficas interactivas SVG.</li>
                  <li><strong>React Router DOM v6:</strong> gestión de rutas del lado del cliente con soporte para navegación declarativa.</li>
                  <li><strong>localStorage:</strong> mecanismo de persistencia local del navegador para almacenar sesión y variables del modelo.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">2. Arquitectura del proyecto</h4>
                <p className="text-muted-foreground leading-relaxed">El proyecto sigue una arquitectura basada en contextos de React para el manejo del estado global, con separación clara de responsabilidades:</p>
                <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
{`src/
├── contexts/
│   ├── AuthContext.tsx      # Autenticación y gestión de sesión
│   ├── ThemeContext.tsx      # Control de tema claro/oscuro
│   └── VariablesContext.tsx  # Estado de las variables del modelo
├── components/
│   ├── ManualsModal.tsx     # Modal con documentación del sistema
│   └── ui/                  # Componentes base (shadcn/ui)
├── pages/
│   ├── Index.tsx            # Dashboard principal y calculadora
│   ├── Login.tsx            # Pantalla de autenticación
│   └── NotFound.tsx         # Página 404
└── App.tsx                  # Configuración de rutas y providers`}
                </pre>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">3. Modelo matemático implementado</h4>
                <p className="text-muted-foreground leading-relaxed">Las fórmulas del modelo de optimización lineal se implementan directamente en el componente Index.tsx:</p>
                <pre className="bg-muted p-3 rounded text-xs overflow-x-auto">
{`// === Funciones base (por semana) ===

// Ingreso total semanal
I(x) = precioVenta × x

// Costo total semanal
C(x) = (costoVariable × x) + costoFijo

// Ganancia semanal
G(x) = I(x) − C(x)

// Margen de contribución unitario
MC = precioVenta − costoVariable

// Punto de equilibrio (unidades)
PE = costoFijo / MC

// Unidades necesarias para alcanzar la meta
UM = (metaGanancia + costoFijo) / MC

// === Proyección por período ===

// Ingreso del período
Ip = I(x) × semanas

// Costo del período
Cp = C(x) × semanas

// Ganancia del período
Gp = G(x) × semanas`}
                </pre>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">4. Sistema de autenticación</h4>
                <p className="text-muted-foreground leading-relaxed">La autenticación se implementa mediante un contexto de React (<code className="bg-muted px-1 rounded text-xs">AuthContext</code>) con usuarios hardcodeados. Este esquema es exclusivamente para fines de demostración académica y no constituye un sistema de seguridad real. Los usuarios se definen como constantes dentro del contexto:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                  <li><strong>Usuario estándar:</strong> <code className="bg-muted px-1 rounded text-xs">usuario@test.com</code> / <code className="bg-muted px-1 rounded text-xs">123456</code> — acceso de solo lectura a las variables.</li>
                  <li><strong>Administrador:</strong> <code className="bg-muted px-1 rounded text-xs">admin@test.com</code> / <code className="bg-muted px-1 rounded text-xs">admin123</code> — acceso completo con edición de variables.</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">La sesión se persiste en <code className="bg-muted px-1 rounded text-xs">localStorage</code> bajo la clave <code className="bg-muted px-1 rounded text-xs">currentUser</code>. Al cerrar sesión, se elimina la entrada correspondiente.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">5. Persistencia de datos</h4>
                <p className="text-muted-foreground leading-relaxed">El sistema utiliza dos claves de <code className="bg-muted px-1 rounded text-xs">localStorage</code> para la persistencia:</p>
                <ul className="list-disc pl-5 text-muted-foreground space-y-1 leading-relaxed">
                  <li><code className="bg-muted px-1 rounded text-xs">currentUser</code>: almacena el objeto de sesión del usuario autenticado (email, nombre, rol).</li>
                  <li><code className="bg-muted px-1 rounded text-xs">productionVars</code>: almacena las variables del modelo económico configuradas por el administrador.</li>
                  <li><code className="bg-muted px-1 rounded text-xs">theme</code>: almacena la preferencia de tema visual (claro/oscuro).</li>
                </ul>
                <p className="text-muted-foreground leading-relaxed">No se utiliza base de datos externa ni servicios backend. Toda la lógica se ejecuta en el cliente.</p>
              </section>

              <section className="space-y-2">
                <h4 className="font-semibold text-foreground">6. Diseño responsivo</h4>
                <p className="text-muted-foreground leading-relaxed">La interfaz implementa un diseño adaptativo utilizando las utilidades responsivas de Tailwind CSS. En dispositivos móviles, el menú de navegación se colapsa en un panel lateral (Sheet), las tarjetas se apilan verticalmente y los tamaños de fuente se ajustan para optimizar la legibilidad. Los breakpoints principales son <code className="bg-muted px-1 rounded text-xs">sm:</code> (640px) y <code className="bg-muted px-1 rounded text-xs">md:</code> (768px).</p>
              </section>
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default ManualsModal;