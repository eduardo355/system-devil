'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { DashboardLayout } from '../../../components/dashboard-layout';
import { inventoryService } from '../../../services/inventory.service';
import { productService } from '../../../services/product.service';
import { useAuthStore } from '../../../lib/store';
import { AlertTriangle, Package, TrendingDown, TrendingUp } from 'lucide-react';
import { Button } from '@workspace/ui/components/button';

export default function InventoryPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: alerts, isLoading: loadingAlerts } = useQuery({
    queryKey: ['inventoryAlerts'],
    queryFn: () => inventoryService.getAlerts(),
    enabled: isAuthenticated(),
  });

  const { data: lowStockProducts } = useQuery({
    queryKey: ['lowStockProducts'],
    queryFn: () => productService.getLowStock(),
    enabled: isAuthenticated(),
  });

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Inventario</h1>
            <p className="text-gray-600 dark:text-gray-400">Monitor de stock y alertas de inventario</p>
          </div>
          <Button onClick={() => router.push('/dashboard/products')}>
            Ver Todos los Productos
          </Button>
        </div>

        {/* Estadísticas */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Productos con Stock Bajo</CardTitle>
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600">
                {lowStockProducts?.length || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Requieren atención
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Alertas Activas</CardTitle>
              <TrendingDown className="h-5 w-5 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">
                {alerts?.length || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Críticas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Productos</CardTitle>
              <Package className="h-5 w-5 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">
                <TrendingUp className="h-8 w-8" />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Monitoreando
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Alertas de Stock Bajo */}
        {loadingAlerts ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">Cargando alertas...</p>
          </div>
        ) : alerts && alerts.length > 0 ? (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <AlertTriangle className="h-5 w-5" />
                Alertas de Stock Bajo
              </CardTitle>
              <CardDescription>
                Productos que requieren reabastecimiento urgente
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.map((alert: any) => (
                  <div 
                    key={alert.id} 
                    className="flex justify-between items-center p-4 bg-orange-50 dark:bg-orange-900/10 rounded-lg border border-orange-200 dark:border-orange-800"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">
                        {alert.name}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        SKU: {alert.sku} | Categoría: {alert.category}
                      </p>
                      <div className="flex gap-4 mt-2">
                        <span className="text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Stock actual:</span>{' '}
                          <span className="font-semibold text-orange-600">{alert.stock}</span>
                        </span>
                        <span className="text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Mínimo:</span>{' '}
                          <span className="font-semibold">{alert.minStock}</span>
                        </span>
                        <span className="text-sm">
                          <span className="text-gray-600 dark:text-gray-400">Déficit:</span>{' '}
                          <span className="font-semibold text-red-600">{alert.deficit || (alert.minStock - alert.stock)}</span>
                        </span>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/dashboard/products/${alert.id}`)}
                    >
                      Ver Producto
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-green-500 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                ¡Todo en orden!
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                No hay alertas de stock bajo en este momento
              </p>
            </CardContent>
          </Card>
        )}

        {/* Lista de Productos con Stock Bajo */}
        {lowStockProducts && lowStockProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Productos con Stock Bajo</CardTitle>
              <CardDescription>
                Lista completa de productos que están por debajo del stock mínimo
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {lowStockProducts.map((product) => (
                  <div 
                    key={product.id}
                    className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                  >
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {product.name}
                      </h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        SKU: {product.sku}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className={`text-sm font-semibold ${
                          product.stock === 0 
                            ? 'text-red-600' 
                            : 'text-orange-600'
                        }`}>
                          Stock: {product.stock}
                        </p>
                        <p className="text-xs text-gray-500">
                          Mínimo: {product.minStock || 0}
                        </p>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/dashboard/products/${product.id}`)}
                      >
                        Editar
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
