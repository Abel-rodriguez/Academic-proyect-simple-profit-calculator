import { useState, useMemo, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useVariables } from "@/contexts/VariablesContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import ManualsModal from "@/components/ManualsModal";
import { Moon, Sun, LogOut, BookOpen, Save, TrendingUp, Target, DollarSign, CalendarDays, Menu } from "lucide-react";
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine, Line, ComposedChart, Area, BarChart, Bar, Cell } from "recharts";
import { Navigate } from "react-router-dom";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

const formatBs = (n: number) =>
  n.toLocaleString("es-VE", { minimumFractionDigits: 0, maximumFractionDigits: 2 }) + " Bs";

const Index = () => {
  const { user, logout, isAdmin } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { variables, setVariables } = useVariables();

  const [weeks, setWeeks] = useState(1);
  const [weeklySales, setWeeklySales] = useState<number[]>([0]);
  const [manualsOpen, setManualsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [editPrecio, setEditPrecio] = useState(variables.precioVenta);
  const [editCosto, setEditCosto] = useState(variables.costoVariable);
  const [editFijo, setEditFijo] = useState(variables.costoFijo);
  const [editCostoMensual, setEditCostoMensual] = useState(variables.costoEsMensual);
  const [saved, setSaved] = useState(false);

  const { precioVenta, costoVariable, costoFijo, costoEsMensual } = variables;

  // If cost is monthly, divide by 4 to get weekly cost
  const costoFijoSemanal = costoEsMensual ? costoFijo / 4 : costoFijo;

  const margen = precioVenta - costoVariable;
  const puntoEquilibrio = margen > 0 ? Math.ceil(costoFijoSemanal / margen) : 0;

  // Handle weeks change - resize weeklySales array
  const handleWeeksChange = useCallback((newWeeks: number) => {
    setWeeks(newWeeks);
    setWeeklySales((prev) => {
      if (newWeeks > prev.length) {
        return [...prev, ...Array(newWeeks - prev.length).fill(0)];
      }
      return prev.slice(0, newWeeks);
    });
  }, []);

  const handleWeeklySaleChange = useCallback((weekIndex: number, value: number) => {
    setWeeklySales((prev) => {
      const next = [...prev];
      next[weekIndex] = Math.max(0, value);
      return next;
    });
  }, []);

  // Per-week breakdown with individual sales
  const weeklyBreakdown = useMemo(() => {
    let acumulado = 0;
    return weeklySales.map((units, i) => {
      const ingreso = precioVenta * units;
      const costo = costoVariable * units + costoFijoSemanal;
      const ganancia = ingreso - costo;
      acumulado += ganancia;
      return { semana: i + 1, unidades: units, ingreso, costo, ganancia, acumulado };
    });
  }, [weeklySales, precioVenta, costoVariable, costoFijoSemanal]);

  const totalUnidades = weeklySales.reduce((a, b) => a + b, 0);
  const ingresoPeriodo = weeklyBreakdown.reduce((a, r) => a + r.ingreso, 0);
  const costoPeriodo = weeklyBreakdown.reduce((a, r) => a + r.costo, 0);
  const gananciaPeriodo = ingresoPeriodo - costoPeriodo;
  const statusPeriodo = gananciaPeriodo < 0 ? "loss" : gananciaPeriodo === 0 ? "even" : "profit";

  const handleSave = () => {
    setVariables({
      precioVenta: editPrecio,
      costoVariable: editCosto,
      costoFijo: editFijo,
      metaGanancia: variables.metaGanancia,
      costoEsMensual: editCostoMensual,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  // Chart data based on total units across the period
  const chartData = useMemo(() => {
    const maxX = Math.max(puntoEquilibrio * 2, totalUnidades * 2, 200);
    const step = Math.max(1, Math.floor(maxX / 30));
    const data: { unidades: number; ingreso: number; costo: number; ganancia: number; esSemana?: string }[] = [];
    for (let x = 0; x <= maxX; x += step) {
      data.push({
        unidades: x,
        ingreso: precioVenta * x,
        costo: costoVariable * x + costoFijoSemanal * weeks,
        ganancia: precioVenta * x - (costoVariable * x + costoFijoSemanal * weeks),
      });
    }
    // Add cumulative weekly points
    let cumUnits = 0;
    for (let i = 0; i < weeklySales.length; i++) {
      cumUnits += weeklySales[i];
      if (cumUnits > 0 && cumUnits <= maxX && !data.find((d) => d.unidades === cumUnits)) {
        data.push({
          unidades: cumUnits,
          ingreso: precioVenta * cumUnits,
          costo: costoVariable * cumUnits + costoFijoSemanal * weeks,
          ganancia: precioVenta * cumUnits - (costoVariable * cumUnits + costoFijoSemanal * weeks),
          esSemana: `S${i + 1}`,
        });
      }
    }
    data.sort((a, b) => a.unidades - b.unidades);
    return data;
  }, [precioVenta, costoVariable, costoFijoSemanal, totalUnidades, puntoEquilibrio, weeks, weeklySales]);

  // Reference table
  const tableData = useMemo(() => {
    const peMulti = margen > 0 ? Math.ceil((costoFijoSemanal * weeks) / margen) : 0;
    const points = new Set<number>();
    points.add(0);
    points.add(peMulti);
    if (totalUnidades > 0) points.add(totalUnidades);
    const step = Math.max(1, Math.floor(peMulti / 4));
    for (let i = step; i <= peMulti * 3; i += step) points.add(i);
    return Array.from(points)
      .filter((x) => x >= 0)
      .sort((a, b) => a - b)
      .slice(0, 15)
      .map((x) => ({
        x,
        ingreso: precioVenta * x,
        costo: costoVariable * x + costoFijoSemanal * weeks,
        ganancia: precioVenta * x - (costoVariable * x + costoFijoSemanal * weeks),
      }));
  }, [precioVenta, costoVariable, costoFijoSemanal, weeks, totalUnidades, margen]);

  const peMulti = margen > 0 ? Math.ceil((costoFijoSemanal * weeks) / margen) : 0;

  if (!user) return <Navigate to="/login" replace />;

  const headerActions = (
    <>
      <Button variant="ghost" size="icon" onClick={() => { setManualsOpen(true); setMobileMenuOpen(false); }} title="Manuales">
        <BookOpen className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={toggleTheme}>
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={logout} title="Cerrar sesión">
        <LogOut className="h-4 w-4" />
      </Button>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
              <TrendingUp className="h-4 w-4 text-primary-foreground" />
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-foreground leading-tight">M.A.J.A</h1>
              <p className="text-[10px] sm:text-xs text-muted-foreground leading-tight truncate">Optimización de Producción</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1">
            <span className="text-xs text-muted-foreground mr-1">
              {user.name} ({user.role === "admin" ? "Admin" : "Usuario"})
            </span>
            {headerActions}
          </div>

          <div className="flex sm:hidden items-center gap-1">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 pt-10">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    {user.name} ({user.role === "admin" ? "Admin" : "Usuario"})
                  </p>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <Button variant="ghost" className="justify-start" onClick={() => { setManualsOpen(true); setMobileMenuOpen(false); }}>
                      <BookOpen className="h-4 w-4 mr-2" /> Manuales
                    </Button>
                    <Button variant="ghost" className="justify-start" onClick={() => { toggleTheme(); setMobileMenuOpen(false); }}>
                      {theme === "dark" ? <Sun className="h-4 w-4 mr-2" /> : <Moon className="h-4 w-4 mr-2" />}
                      {theme === "dark" ? "Tema claro" : "Tema oscuro"}
                    </Button>
                    <Button variant="ghost" className="justify-start text-destructive" onClick={logout}>
                      <LogOut className="h-4 w-4 mr-2" /> Cerrar sesión
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
        {/* Variables Panel */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Variables del Modelo
              {!isAdmin && <span className="text-xs font-normal text-muted-foreground">(solo lectura)</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div className="space-y-1">
                <Label className="text-[11px] sm:text-xs">Precio de venta (Bs)</Label>
                {isAdmin ? (
                  <Input type="number" value={editPrecio} onChange={(e) => setEditPrecio(Number(e.target.value))} className="h-9" />
                ) : (
                  <p className="text-sm font-semibold text-foreground">{formatBs(precioVenta)}</p>
                )}
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] sm:text-xs">Costo variable (Bs)</Label>
                {isAdmin ? (
                  <Input type="number" value={editCosto} onChange={(e) => setEditCosto(Number(e.target.value))} className="h-9" />
                ) : (
                  <p className="text-sm font-semibold text-foreground">{formatBs(costoVariable)}</p>
                )}
              </div>
              <div className="space-y-1">
                <Label className="text-[11px] sm:text-xs">
                  Costo fijo {costoEsMensual ? "(mensual)" : "(semanal)"} (Bs)
                </Label>
                {isAdmin ? (
                  <Input type="number" value={editFijo} onChange={(e) => setEditFijo(Number(e.target.value))} className="h-9" />
                ) : (
                  <p className="text-sm font-semibold text-foreground">{formatBs(costoFijo)}</p>
                )}
              </div>
            </div>
            {isAdmin && (
              <>
                <div className="mt-3 flex items-center gap-2">
                  <Checkbox
                    id="costoMensual"
                    checked={editCostoMensual}
                    onCheckedChange={(checked) => setEditCostoMensual(checked === true)}
                  />
                  <Label htmlFor="costoMensual" className="text-xs cursor-pointer">
                    El costo fijo es <span className="font-semibold">{editCostoMensual ? "mensual" : "semanal"}</span>
                    <span className="text-muted-foreground ml-1">
                      {editCostoMensual ? "(se dividirá entre 4 para cálculo semanal)" : "(se usa directamente por semana)"}
                    </span>
                  </Label>
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Button onClick={handleSave} size="sm">
                    <Save className="h-3 w-3 mr-1" /> Guardar cambios
                  </Button>
                  {saved && <span className="text-xs text-green-500">✓ Guardado</span>}
                </div>
              </>
            )}
            {!isAdmin && costoEsMensual && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                ℹ Costo fijo mensual → equivale a {formatBs(costoFijoSemanal)} semanales
              </p>
            )}
          </CardContent>
        </Card>

        {/* Period setup + per-week sales */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base flex items-center gap-2">
              <CalendarDays className="h-4 w-4" /> Ventas por Semana
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <Label className="text-xs">Número de semanas del período</Label>
              <Select value={String(weeks)} onValueChange={(v) => handleWeeksChange(Number(v))}>
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((w) => (
                    <SelectItem key={w} value={String(w)}>
                      {w} semana{w > 1 ? "s" : ""} {w === 4 ? "(1 mes)" : w === 8 ? "(2 meses)" : w === 12 ? "(3 meses)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Separator />
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {weeklySales.map((val, i) => (
                <div key={i} className="space-y-1">
                  <Label className="text-[11px] text-muted-foreground">Semana {i + 1}</Label>
                  <Input
                    type="number"
                    min={0}
                    value={val}
                    onChange={(e) => handleWeeklySaleChange(i, Number(e.target.value))}
                    className="h-9"
                    placeholder="Unidades"
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">
              Total unidades: <span className="font-semibold text-foreground">{totalUnidades.toLocaleString()}</span> en {weeks} semana{weeks > 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        {/* Results row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Key results */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm sm:text-base flex items-center gap-2">
                <Target className="h-4 w-4" /> Resultados Clave (por semana)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="rounded-lg border p-3 space-y-1">
                <p className="text-[11px] sm:text-xs text-muted-foreground">Margen de contribución</p>
                <p className="text-base sm:text-lg font-bold text-foreground">{formatBs(margen)}</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground">por unidad</p>
              </div>
              <div className="rounded-lg border p-3 space-y-1">
                <p className="text-[11px] sm:text-xs text-muted-foreground">Punto de equilibrio semanal</p>
                <p className="text-base sm:text-lg font-bold text-foreground">{puntoEquilibrio.toLocaleString()} uds</p>
                <p className="text-[11px] sm:text-xs text-muted-foreground">Costo fijo semanal: {formatBs(costoFijoSemanal)}</p>
              </div>
              <div className="rounded-lg border p-3 space-y-1">
                <p className="text-[11px] sm:text-xs text-muted-foreground">Punto de equilibrio del período ({weeks} sem.)</p>
                <p className="text-base sm:text-lg font-bold text-foreground">{peMulti.toLocaleString()} uds</p>
              </div>
            </CardContent>
          </Card>

          {/* Period summary */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm sm:text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4" /> Resumen del Período ({weeks} sem.)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs sm:text-sm">Total unidades vendidas</span>
                  <span className="font-semibold text-foreground text-xs sm:text-sm">{totalUnidades.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs sm:text-sm">Ingreso total</span>
                  <span className="font-semibold text-foreground text-xs sm:text-sm">{formatBs(ingresoPeriodo)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground text-xs sm:text-sm">Costo total</span>
                  <span className="font-semibold text-foreground text-xs sm:text-sm">{formatBs(costoPeriodo)}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground text-xs sm:text-sm font-medium">Resultado del período</span>
                  <span className={`font-bold text-lg ${statusPeriodo === "loss" ? "text-destructive" : statusPeriodo === "even" ? "text-yellow-500" : "text-green-500"}`}>
                    {formatBs(gananciaPeriodo)}
                  </span>
                </div>
              </div>
              <div className={`rounded-md px-3 py-2 text-xs font-medium text-center ${statusPeriodo === "loss" ? "bg-destructive/10 text-destructive" : statusPeriodo === "even" ? "bg-yellow-500/10 text-yellow-600" : "bg-green-500/10 text-green-600"}`}>
                {statusPeriodo === "loss" && `⚠ Pérdida en ${weeks} semana(s)`}
                {statusPeriodo === "even" && "⚖ Sin ganancia ni pérdida"}
                {statusPeriodo === "profit" && `✓ Ganancia en ${weeks} semana(s)`}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Weekly breakdown table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base">Desglose Semanal ({weeks} semana{weeks > 1 ? "s" : ""})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-auto max-h-72">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">Semana</TableHead>
                    <TableHead className="text-xs">Uds.</TableHead>
                    <TableHead className="text-xs">Ingreso</TableHead>
                    <TableHead className="text-xs">Costo</TableHead>
                    <TableHead className="text-xs">Ganancia</TableHead>
                    <TableHead className="text-xs">Acumulado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {weeklyBreakdown.map((row) => (
                    <TableRow key={row.semana}>
                      <TableCell className="text-xs font-medium">S{row.semana}</TableCell>
                      <TableCell className="text-xs">{row.unidades.toLocaleString()}</TableCell>
                      <TableCell className="text-xs">{formatBs(row.ingreso)}</TableCell>
                      <TableCell className="text-xs">{formatBs(row.costo)}</TableCell>
                      <TableCell className={`text-xs font-medium ${row.ganancia < 0 ? "text-destructive" : "text-green-500"}`}>{formatBs(row.ganancia)}</TableCell>
                      <TableCell className={`text-xs font-bold ${row.acumulado < 0 ? "text-destructive" : "text-green-500"}`}>{formatBs(row.acumulado)}</TableCell>
                    </TableRow>
                  ))}
                  {weeks > 1 && (
                    <TableRow className="bg-muted/50 font-bold">
                      <TableCell className="text-xs font-bold">Total</TableCell>
                      <TableCell className="text-xs font-bold">{totalUnidades.toLocaleString()}</TableCell>
                      <TableCell className="text-xs font-bold">{formatBs(ingresoPeriodo)}</TableCell>
                      <TableCell className="text-xs font-bold">{formatBs(costoPeriodo)}</TableCell>
                      <TableCell className={`text-xs font-bold ${gananciaPeriodo < 0 ? "text-destructive" : "text-green-500"}`}>{formatBs(gananciaPeriodo)}</TableCell>
                      <TableCell className="text-xs">—</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Weekly Bar Chart */}
        {weeks > 1 && (
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm sm:text-base">Ganancia por Semana</CardTitle>
            </CardHeader>
            <CardContent className="px-1 sm:px-6">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={weeklyBreakdown} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="semana" tick={{ fontSize: 10 }} tickFormatter={(v) => `S${v}`} />
                  <YAxis
                    tick={{ fontSize: 10 }}
                    tickFormatter={(v: number) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
                    width={45}
                  />
                  <Tooltip formatter={(value: number) => formatBs(value)} labelFormatter={(l) => `Semana ${l}`} contentStyle={{ fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="ingreso" name="Ingreso" radius={[4, 4, 0, 0]} fill="hsl(142, 71%, 45%)" opacity={0.7} />
                  <Bar dataKey="costo" name="Costo" radius={[4, 4, 0, 0]} fill="hsl(0, 84%, 60%)" opacity={0.7} />
                  <Bar dataKey="ganancia" name="Ganancia" radius={[4, 4, 0, 0]}>
                    {weeklyBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.ganancia >= 0 ? "hsl(142, 71%, 45%)" : "hsl(0, 84%, 60%)"} />
                    ))}
                  </Bar>
                  <ReferenceLine y={0} stroke="hsl(var(--foreground))" strokeWidth={1} opacity={0.5} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Line Chart - Ingreso vs Costo */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base">Gráfica de Análisis ({weeks} semana{weeks > 1 ? "s" : ""})</CardTitle>
          </CardHeader>
          <CardContent className="px-1 sm:px-6">
            <ResponsiveContainer width="100%" height={300}>
              <ComposedChart data={chartData} margin={{ top: 20, right: 10, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="profitGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis
                  dataKey="unidades"
                  tick={{ fontSize: 10 }}
                  angle={-35}
                  textAnchor="end"
                  height={50}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tick={{ fontSize: 10 }}
                  tickFormatter={(v: number) => (v >= 1000000 ? `${(v / 1000000).toFixed(1)}M` : v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v))}
                  width={45}
                />
                <Tooltip
                  formatter={(value: number) => formatBs(value)}
                  labelFormatter={(label) => `${label} unidades`}
                  contentStyle={{ fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
                <ReferenceLine
                  x={peMulti}
                  stroke="hsl(45, 90%, 50%)"
                  strokeDasharray="5 5"
                  label={{ value: `PE: ${peMulti}`, position: "top", fontSize: 10 }}
                />
                {(() => {
                  let cum = 0;
                  return weeklySales.map((s, i) => {
                    cum += s;
                    if (cum <= 0) return null;
                    return (
                      <ReferenceLine
                        key={`week-${i}`}
                        x={cum}
                        stroke="hsl(280, 60%, 60%)"
                        strokeDasharray="3 3"
                        strokeWidth={1}
                        label={{ value: `S${i + 1}: ${cum}`, position: "top", fontSize: 9, fill: "hsl(280, 60%, 60%)" }}
                      />
                    );
                  });
                })()}
                <Area type="monotone" dataKey="ganancia" name="Ganancia G(x)" fill="url(#profitGradient)" stroke="none" />
                <Line type="monotone" dataKey="ingreso" name="Ingreso I(x)" stroke="hsl(142, 71%, 45%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="costo" name="Costo C(x)" stroke="hsl(0, 84%, 60%)" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="ganancia" name="Ganancia G(x)" stroke="hsl(217, 91%, 60%)" strokeWidth={2} dot={false} strokeDasharray="4 4" />
              </ComposedChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Values table */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm sm:text-base">Tabla de Valores de Referencia</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-auto max-h-72">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-xs">x (uds)</TableHead>
                    <TableHead className="text-xs">I(x)</TableHead>
                    <TableHead className="text-xs">C(x)</TableHead>
                    <TableHead className="text-xs">G(x)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tableData.map((row) => (
                    <TableRow
                      key={row.x}
                      className={row.x === peMulti ? "bg-yellow-500/10" : row.x === totalUnidades ? "bg-primary/5" : ""}
                    >
                      <TableCell className="text-xs font-medium">{row.x}</TableCell>
                      <TableCell className="text-xs">{formatBs(row.ingreso)}</TableCell>
                      <TableCell className="text-xs">{formatBs(row.costo)}</TableCell>
                      <TableCell className={`text-xs font-medium ${row.ganancia < 0 ? "text-destructive" : row.ganancia > 0 ? "text-green-500" : "text-yellow-500"}`}>
                        {formatBs(row.ganancia)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <footer className="text-center text-xs text-muted-foreground py-4">
          M.A.J.A — Sistema de Optimización de Producción y Ventas · Investigación de Operaciones
        </footer>
      </main>

      <ManualsModal open={manualsOpen} onOpenChange={setManualsOpen} />
    </div>
  );
};

export default Index;
