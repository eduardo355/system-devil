'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { DashboardLayout } from '../../../components/dashboard-layout';
import { saleService } from '../../../services/sale.service';
import { orderService } from '../../../services/order.service';
import { productService } from '../../../services/product.service';
import { inventoryService } from '../../../services/inventory.service';
import { useAuthStore } from '../../../lib/store';
import { BarChart3, TrendingUp, DollarSign, Package, ShoppingCart, ClipboardList } from 'lucide-react';
import { Button } from '@workspace/ui/components/button';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';

export default function ReportsPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  
  // Fechas por defecto: últimos 30 días
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  
  const defaultStartDate = thirtyDaysAgo.toISOString().split('T')[0] || '';
  const defaultEndDate = today.toISOString().split('T')[0] || '';
  
  const [startDate, setStartDate] = useState<string>(defaultStartDate);
  const [endDate, setEndDate] = useState<string>(defaultEndDate);
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ 
    start: defaultStartDate, 
    end: defaultEndDate
  });
  const [hasGeneratedReport, setHasGeneratedReport] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  // Reportes de ventas
  const { data: salesReport, isLoading: loadingSalesReport, error: errorSalesReport } = useQuery({
    queryKey: ['salesReport', dateRange.start, dateRange.end],
    queryFn: async () => {
      console.log('Fetching sales report:', dateRange.start, dateRange.end);
      const result = await saleService.getSalesReport(dateRange.start, dateRange.end);
      console.log('Sales report result:', result);
      return result;
    },
    enabled: isAuthenticated(),
  });

  // Todas las ventas en el rango
  const { data: allSales, isLoading: loadingAllSales } = useQuery({
    queryKey: ['allSales', dateRange.start, dateRange.end],
    queryFn: async () => {
      console.log('Fetching all sales:', dateRange.start, dateRange.end);
      const result = await saleService.getAll({
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
      console.log('All sales result:', result);
      return result;
    },
    enabled: isAuthenticated(),
  });

  // Todas las órdenes
  const { data: allOrders, isLoading: loadingAllOrders } = useQuery({
    queryKey: ['allOrders', dateRange.start, dateRange.end],
    queryFn: async () => {
      console.log('Fetching all orders:', dateRange.start, dateRange.end);
      const result = await orderService.getAll({
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
      console.log('All orders result:', result);
      return result;
    },
    enabled: isAuthenticated(),
  });

  // Productos con bajo stock
  const { data: lowStockProducts } = useQuery({
    queryKey: ['lowStockProducts'],
    queryFn: () => productService.getLowStock(),
    enabled: isAuthenticated(),
  });

  // Alertas de inventario
  const { data: inventoryAlerts } = useQuery({
    queryKey: ['inventoryAlerts'],
    queryFn: () => inventoryService.getAlerts(),
    enabled: isAuthenticated(),
  });

  const handleGenerateReport = () => {
    console.log('Generating report with dates:', startDate, endDate);
    setDateRange({ start: startDate, end: endDate });
    setHasGeneratedReport(true);
  };

  if (!isAuthenticated()) {
    return null;
  }

  // Log de debugging
  console.log('Current dateRange:', dateRange);
  console.log('Sales Report:', salesReport);
  console.log('All Sales:', allSales);
  console.log('All Orders:', allOrders);

  // Calcular métricas
  const totalSales = salesReport?.totalSales || 0;
  const salesCount = salesReport?.count || 0;
  const averageSale = salesReport?.averageSale || 0;

  // Agrupar órdenes por status
  const ordersByStatus = {
    PENDIENTE: allOrders?.filter(o => o.status === 'PENDIENTE').length || 0,
    EN_PROCESO: allOrders?.filter(o => o.status === 'EN_PROCESO').length || 0,
    COMPLETADO: allOrders?.filter(o => o.status === 'COMPLETADO').length || 0,
    CANCELADO: allOrders?.filter(o => o.status === 'CANCELADO').length || 0,
  };

  // Top 5 productos más vendidos
  const productSales = new Map<string, { name: string; quantity: number; revenue: number }>();
  
  allSales?.forEach(sale => {
    sale.items?.forEach((item: any) => {
      const productId = item.productId;
      const productName = item.product?.name || 'Producto';
      const quantity = item.quantity;
      const revenue = Number(item.subtotal);

      if (productSales.has(productId)) {
        const current = productSales.get(productId)!;
        productSales.set(productId, {
          name: productName,
          quantity: current.quantity + quantity,
          revenue: current.revenue + revenue,
        });
      } else {
        productSales.set(productId, { name: productName, quantity, revenue });
      }
    });
  });

  const topProducts = Array.from(productSales.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reportes</h1>
          <p className="text-gray-600 dark:text-gray-400">Análisis y métricas del negocio</p>
        </div>

        {/* Selector de Fechas */}
        <Card>
          <CardHeader>
            <CardTitle>Rango de Fechas</CardTitle>
            <CardDescription>Selecciona el período para generar el reporte</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="startDate">Fecha Inicio</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="endDate">Fecha Fin</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
              <div className="flex items-end">
                <Button onClick={handleGenerateReport} className="w-full">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Generar Reporte
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {!hasGeneratedReport ? (
          <Card>
            <CardContent className="p-12 text-center">
              <BarChart3 className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Genera tu primer reporte</h3>
              <p className="text-gray-500">
                Selecciona un rango de fechas y haz clic en "Generar Reporte" para ver las métricas
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
        {/* Métricas de Ventas */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            Ventas
            {loadingSalesReport && <span className="text-sm text-gray-500 ml-2">(Cargando...)</span>}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total de Ventas</CardTitle>
                <DollarSign className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  ${Number(totalSales).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500 mt-1">{salesCount} ventas realizadas</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Venta Promedio</CardTitle>
                <TrendingUp className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  ${Number(averageSale).toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-gray-500 mt-1">Por transacción</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total de Transacciones</CardTitle>
                <ShoppingCart className="h-5 w-5 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{salesCount}</div>
                <p className="text-xs text-gray-500 mt-1">En el período seleccionado</p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Métricas de Órdenes */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            Órdenes
            {loadingAllOrders && <span className="text-sm text-gray-500 ml-2">(Cargando...)</span>}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Pendientes</CardTitle>
                <ClipboardList className="h-5 w-5 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">{ordersByStatus.PENDIENTE}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">En Proceso</CardTitle>
                <ClipboardList className="h-5 w-5 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{ordersByStatus.EN_PROCESO}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Completadas</CardTitle>
                <ClipboardList className="h-5 w-5 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{ordersByStatus.COMPLETADO}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Canceladas</CardTitle>
                <ClipboardList className="h-5 w-5 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">{ordersByStatus.CANCELADO}</div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Top Productos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Top 5 Productos Más Vendidos
            </CardTitle>
            <CardDescription>Por ingresos generados</CardDescription>
          </CardHeader>
          <CardContent>
            {topProducts.length > 0 ? (
              <div className="space-y-4">
                {topProducts.map((product, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div>
                      <p className="font-medium">{index + 1}. {product.name}</p>
                      <p className="text-sm text-gray-500">{product.quantity} unidades vendidas</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-green-600">
                        ${product.revenue.toLocaleString('es-MX', { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No hay datos de ventas en este período</p>
            )}
          </CardContent>
        </Card>

        {/* Alertas de Inventario */}
        <Card>
          <CardHeader>
            <CardTitle>Alertas de Inventario</CardTitle>
            <CardDescription>Productos que requieren atención</CardDescription>
          </CardHeader>
          <CardContent>
            {lowStockProducts && lowStockProducts.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Producto</th>
                      <th className="text-center py-3 px-4">Stock Actual</th>
                      <th className="text-center py-3 px-4">Stock Mínimo</th>
                      <th className="text-center py-3 px-4">Déficit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockProducts.map((product: any) => (
                      <tr key={product.id} className="border-b">
                        <td className="py-3 px-4">{product.name}</td>
                        <td className="text-center py-3 px-4">
                          <span className="text-orange-600 font-medium">{product.stock}</span>
                        </td>
                        <td className="text-center py-3 px-4">{product.minStock}</td>
                        <td className="text-center py-3 px-4">
                          <span className="text-red-600 font-medium">
                            {product.minStock - product.stock}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center text-gray-500 py-8">No hay productos con stock bajo</p>
            )}
          </CardContent>
        </Card>
        </>
        )}
      </div>
    </DashboardLayout>
  );
}
