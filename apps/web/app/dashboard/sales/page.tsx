'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Button } from '@workspace/ui/components/button';
import { DashboardLayout } from '../../../components/dashboard-layout';
import { saleService } from '../../../services/sale.service';
import { useAuthStore } from '../../../lib/store';
import { Plus, ShoppingCart, Search } from 'lucide-react';
import { Input } from '@workspace/ui/components/input';

export default function SalesPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: sales, isLoading } = useQuery({
    queryKey: ['sales'],
    queryFn: () => saleService.getAll(),
    enabled: isAuthenticated(),
  });

  if (!isAuthenticated()) {
    return null;
  }

  const filteredSales = sales?.filter(sale =>
    sale.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.customer?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Ventas</h1>
            <p className="text-gray-600 dark:text-gray-400">Historial de ventas realizadas</p>
          </div>
          <Button onClick={() => router.push('/dashboard/sales/new')}>
            <Plus className="h-4 w-4 mr-2" />
            Nueva Venta
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Buscar por número de venta o cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 dark:text-gray-400">Cargando ventas...</p>
          </div>
        ) : filteredSales && filteredSales.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <ShoppingCart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                No hay ventas registradas
              </p>
              <Button onClick={() => router.push('/dashboard/sales/new')}>
                Registrar Primera Venta
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredSales?.map((sale) => (
              <Card key={sale.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-lg">Venta #{sale.saleNumber}</CardTitle>
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          sale.status === 'COMPLETADA'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {sale.status}
                        </span>
                      </div>
                      <CardDescription>
                        Cliente: {sale.customer?.name || 'Cliente General'} | 
                        Método de Pago: {sale.paymentMethod}
                      </CardDescription>
                      <div className="flex gap-4 mt-3 text-sm">
                        <span className="text-gray-600 dark:text-gray-400">
                          Subtotal: <span className="font-semibold">${Number(sale.subtotal).toFixed(2)}</span>
                        </span>
                        <span className="text-gray-600 dark:text-gray-400">
                          IVA: <span className="font-semibold">${Number(sale.tax).toFixed(2)}</span>
                        </span>
                        <span className="text-gray-600 dark:text-gray-400">
                          Total: <span className="font-semibold text-green-600">${Number(sale.total).toFixed(2)}</span>
                        </span>
                        <span className="text-gray-600 dark:text-gray-400">
                          Productos: <span className="font-semibold">{sale.items.length}</span>
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2">
                        {new Date(sale.createdAt).toLocaleString('es-MX')}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => router.push(`/dashboard/sales/${sale.id}`)}
                    >
                      Ver Detalles
                    </Button>
                  </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
