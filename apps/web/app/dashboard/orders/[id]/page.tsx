'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { DashboardLayout } from '../../../../components/dashboard-layout';
import { orderService } from '../../../../services/order.service';
import { useAuthStore } from '../../../../lib/store';
import { ArrowLeft, User, Calendar, Package, Truck } from 'lucide-react';
import { Button } from '@workspace/ui/components/button';
import { toast } from 'sonner';

const STATUS_OPTIONS = [
  { value: 'PENDIENTE', label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  { value: 'EN_PROCESO', label: 'En Proceso', color: 'bg-blue-100 text-blue-800' },
  { value: 'COMPLETADO', label: 'Completado', color: 'bg-green-100 text-green-800' },
  { value: 'CANCELADO', label: 'Cancelado', color: 'bg-red-100 text-red-800' },
];

export default function OrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const orderId = params.id as string;
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => orderService.getById(orderId),
    enabled: isAuthenticated() && !!orderId,
  });

  useEffect(() => {
    if (order) {
      setSelectedStatus(order.status);
    }
  }, [order]);

  const updateStatusMutation = useMutation({
    mutationFn: (status: string) => {
      console.log('Updating status to:', status);
      return orderService.updateStatus(orderId, status as any);
    },
    onSuccess: (data) => {
      console.log('Status updated successfully:', data);
      toast.success('Estado actualizado correctamente');
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['pendingOrders'] });
    },
    onError: (error: any) => {
      console.error('Error updating status:', error);
      toast.error(error?.response?.data?.error || 'Error al actualizar el estado');
    },
  });

  const handleStatusChange = (newStatus: string) => {
    console.log('Changing status from', order?.status, 'to', newStatus);
    if (newStatus !== order?.status) {
      updateStatusMutation.mutate(newStatus);
      setSelectedStatus(newStatus);
    }
  };

  if (!isAuthenticated()) {
    return null;
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p>Cargando...</p>
        </div>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Button onClick={() => router.push('/dashboard/orders')} variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <Card>
            <CardContent className="p-6">
              <p>Orden no encontrada</p>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  const total = Number(order.total);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <Button onClick={() => router.push('/dashboard/orders')} variant="ghost" className="mb-2">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Volver a Órdenes
            </Button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Orden #{order.orderNumber}
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Detalles de la orden
            </p>
          </div>
        </div>

        {/* Cambiar Estado */}
        <Card>
          <CardHeader>
            <CardTitle>Estado de la Orden</CardTitle>
            <CardDescription>Actualiza el estado según el progreso</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {STATUS_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  onClick={() => handleStatusChange(option.value)}
                  variant={selectedStatus === option.value ? 'default' : 'outline'}
                  className={selectedStatus === option.value ? '' : ''}
                  disabled={updateStatusMutation.isPending}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Información General */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                Información del Cliente
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm text-gray-500">Cliente</p>
                <p className="font-medium">{order.customer?.name}</p>
              </div>
              {order.customer?.email && (
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-medium">{order.customer.email}</p>
                </div>
              )}
              {order.customer?.phone && (
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-medium">{order.customer.phone}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Información de la Orden
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <p className="text-sm text-gray-500">Fecha de Creación</p>
                <p className="font-medium">
                  {new Date(order.createdAt).toLocaleDateString('es-MX', {
                    day: '2-digit',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {order.deliveryDate && (
                <div>
                  <p className="text-sm text-gray-500">Fecha de Entrega</p>
                  <p className="font-medium flex items-center gap-2">
                    <Truck className="h-4 w-4" />
                    {new Date(order.deliveryDate).toLocaleDateString('es-MX', {
                      day: '2-digit',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-500">Estado</p>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  STATUS_OPTIONS.find(s => s.value === order.status)?.color || 'bg-gray-100 text-gray-800'
                }`}>
                  {STATUS_OPTIONS.find(s => s.value === order.status)?.label || order.status}
                </span>
              </div>
              {order.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notas</p>
                  <p className="font-medium">{order.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Productos */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Productos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Producto</th>
                    <th className="text-right py-3 px-4">Precio</th>
                    <th className="text-center py-3 px-4">Cantidad</th>
                    <th className="text-right py-3 px-4">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item: any) => (
                    <tr key={item.id} className="border-b">
                      <td className="py-3 px-4">{item.product?.name || 'Producto'}</td>
                      <td className="text-right py-3 px-4">
                        ${Number(item.price).toFixed(2)}
                      </td>
                      <td className="text-center py-3 px-4">{item.quantity}</td>
                      <td className="text-right py-3 px-4">
                        ${Number(item.subtotal).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Total */}
            <div className="mt-6 space-y-2 border-t pt-4">
              <div className="flex justify-between text-lg font-bold">
                <span>Total:</span>
                <span className="text-blue-600">${total.toFixed(2)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
