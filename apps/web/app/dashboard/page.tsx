'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { useAuthStore } from '../../lib/store';
import { productService } from '../../services/product.service';
import { saleService } from '../../services/sale.service';
import { inventoryService } from '../../services/inventory.service';
import { orderService } from '../../services/order.service';
import { DashboardLayout } from '../../components/dashboard-layout';
import { ShoppingCart, Package, AlertTriangle, DollarSign, ClipboardList, TrendingUp, Plus } from 'lucide-react';
import { Button } from '@workspace/ui/components/button';

export default function DashboardPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: dailySales, isLoading: loadingSales, error: errorSales } = useQuery({
    queryKey: ['dailySales'],
    queryFn: () => saleService.getDailySales(),
    enabled: isAuthenticated(),
  });

  const { data: lowStockAlerts, isLoading: loadingAlerts, error: errorAlerts } = useQuery({
    queryKey: ['lowStockAlerts'],
    queryFn: () => inventoryService.getAlerts(),
    enabled: isAuthenticated(),
  });

  const { data: pendingOrders, isLoading: loadingOrders, error: errorOrders } = useQuery({
    queryKey: ['pendingOrders'],
    queryFn: () => orderService.getAll({ status: 'PENDIENTE' }),
    enabled: isAuthenticated(),
  });

  const { data: lowStockProducts, isLoading: loadingProducts, error: errorProducts } = useQuery({
    queryKey: ['lowStockProducts'],
    queryFn: () => productService.getLowStock(),
    enabled: isAuthenticated(),
  });

  const { data: allProducts } = useQuery({
    queryKey: ['allProducts'],
    queryFn: () => productService.getAll(),
    enabled: isAuthenticated(),
  });

  const totalDailySales = dailySales?.reduce((sum, sale) => sum + Number(sale.total), 0) || 0;
  const totalPendingOrders = pendingOrders?.length || 0;
  const totalLowStock = lowStockProducts?.length || 0;
  const totalSalesToday = dailySales?.length || 0;
  const totalProducts = allProducts?.length || 0;

  if (!isAuthenticated()) {
    return null;
  }

  // Mostrar errores si los hay (para debugging)
  if (errorSales || errorAlerts || errorOrders || errorProducts) {
    console.error('Dashboard errors:', {
      sales: errorSales,
      alerts: errorAlerts,
      orders: errorOrders,
      products: errorProducts,
    });
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Estadísticas Principales */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Ventas del Día</CardTitle>
              <DollarSign className="h-5 w-5 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">${totalDailySales.toLocaleString('es-MX', { minimumFractionDigits: 2 })}</div>
              <p className="text-xs text-gray-500 mt-1">{totalSalesToday} {totalSalesToday === 1 ? 'venta' : 'ventas'}</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Órdenes Pendientes</CardTitle>
              <ClipboardList className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{totalPendingOrders}</div>
              <p className="text-xs text-gray-500 mt-1">Por procesar</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Stock Bajo</CardTitle>
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">{totalLowStock}</div>
              <p className="text-xs text-gray-500 mt-1">Productos requieren atención</p>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-400">Inventario</CardTitle>
              <Package className="h-5 w-5 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-600">{totalProducts}</div>
              <p className="text-xs text-gray-500 mt-1">Productos en catálogo</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button 
            onClick={() => router.push('/dashboard/sales/new')}
            className="h-20 text-lg"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nueva Venta
          </Button>
          <Button 
            onClick={() => router.push('/dashboard/products/new')}
            variant="outline"
            className="h-20 text-lg"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Producto
          </Button>
          <Button 
            onClick={() => router.push('/dashboard/orders/new')}
            variant="outline"
            className="h-20 text-lg"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nueva Orden
          </Button>
          <Button 
            onClick={() => router.push('/dashboard/customers/new')}
            variant="outline"
            className="h-20 text-lg"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nuevo Cliente
          </Button>
        </div>
      </div>
    </DashboardLayout>
  );
}
