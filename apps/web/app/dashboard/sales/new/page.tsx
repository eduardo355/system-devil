'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button } from '@workspace/ui/components/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@workspace/ui/components/card';
import { Input } from '@workspace/ui/components/input';
import { Label } from '@workspace/ui/components/label';
import { DashboardLayout } from '../../../../components/dashboard-layout';
import { saleService } from '../../../../services/sale.service';
import { productService } from '../../../../services/product.service';
import { customerService } from '../../../../services/customer.service';
import { useAuthStore } from '../../../../lib/store';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';

interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  subtotal: number;
}

export default function NewSalePage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  
  const [customerId, setCustomerId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA'>('EFECTIVO');
  const [items, setItems] = useState<SaleItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState('1');

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [isAuthenticated, router]);

  const { data: products } = useQuery({
    queryKey: ['products'],
    queryFn: () => productService.getAll({ isActive: true }),
    enabled: isAuthenticated(),
  });

  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => customerService.getAll(),
    enabled: isAuthenticated(),
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => saleService.create(data),
    onSuccess: () => {
      toast.success('Venta registrada exitosamente');
      router.push('/dashboard/sales');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Error al registrar la venta');
    },
  });

  const addItem = () => {
    if (!selectedProduct || !quantity) return;
    
    const product = products?.find(p => p.id === selectedProduct);
    if (!product) return;

    const qty = parseInt(quantity);
    const price = Number(product.price);
    
    if (qty <= 0 || qty > product.stock) {
      toast.error(`Stock insuficiente. Disponible: ${product.stock}`);
      return;
    }

    const existingItem = items.find(item => item.productId === selectedProduct);
    if (existingItem) {
      toast.error('Este producto ya está en la lista');
      return;
    }

    setItems([...items, {
      productId: product.id,
      productName: product.name,
      quantity: qty,
      price: price,
      subtotal: qty * price,
    }]);

    setSelectedProduct('');
    setQuantity('1');
  };

  const removeItem = (productId: string) => {
    setItems(items.filter(item => item.productId !== productId));
  };

  const subtotal = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
  const tax = subtotal * 0.16; // IVA 16%
  const total = subtotal + tax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast.error('Agrega al menos un producto a la venta');
      return;
    }

    createMutation.mutate({
      customerId: customerId || undefined,
      items: items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        price: Number(item.price),
      })),
      paymentMethod,
      tax,
    });
  };

  if (!isAuthenticated()) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl space-y-6">
        <div>
          <Button variant="ghost" onClick={() => router.back()} className="mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Nueva Venta</h1>
          <p className="text-gray-600 dark:text-gray-400">Registra una nueva venta de productos</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Información General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="customerId">Cliente (opcional)</Label>
                  <select
                    id="customerId"
                    value={customerId}
                    onChange={(e) => setCustomerId(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Cliente General</option>
                    {customers?.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label htmlFor="paymentMethod">Método de Pago *</Label>
                  <select
                    id="paymentMethod"
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as any)}
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="EFECTIVO">Efectivo</option>
                    <option value="TARJETA">Tarjeta</option>
                    <option value="TRANSFERENCIA">Transferencia</option>
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Productos</CardTitle>
              <CardDescription>Agrega los productos a vender</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <div className="flex-1">
                  <select
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Seleccionar producto</option>
                    {products?.map((product) => (
                      <option key={product.id} value={product.id}>
                        {product.name} - ${Number(product.price).toFixed(2)} (Stock: {product.stock})
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-24"
                  placeholder="Cant."
                />
                <Button type="button" onClick={addItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {items.length > 0 ? (
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-2 text-left text-sm font-medium">Producto</th>
                        <th className="px-4 py-2 text-right text-sm font-medium">Precio</th>
                        <th className="px-4 py-2 text-right text-sm font-medium">Cantidad</th>
                        <th className="px-4 py-2 text-right text-sm font-medium">Subtotal</th>
                        <th className="px-4 py-2"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {items.map((item) => (
                        <tr key={item.productId}>
                          <td className="px-4 py-2">{item.productName}</td>
                          <td className="px-4 py-2 text-right">${Number(item.price).toFixed(2)}</td>
                          <td className="px-4 py-2 text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-right font-semibold">${Number(item.subtotal).toFixed(2)}</td>
                          <td className="px-4 py-2">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeItem(item.productId)}
                            >
                              <Trash2 className="h-4 w-4 text-red-600" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No hay productos agregados</p>
              )}

              {items.length > 0 && (
                <div className="space-y-2 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal:</span>
                    <span className="font-medium">${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">IVA (16%):</span>
                    <span className="font-medium">${tax.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span className="text-green-600">${total.toFixed(2)}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-2">
            <Button type="submit" disabled={createMutation.isPending || items.length === 0}>
              {createMutation.isPending ? 'Procesando...' : 'Registrar Venta'}
            </Button>
            <Button type="button" variant="outline" onClick={() => router.back()}>
              Cancelar
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
