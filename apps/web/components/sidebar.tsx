'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Home, 
  ShoppingCart, 
  Package, 
  ClipboardList, 
  Users, 
  BarChart3,
  Layers,
  AlertTriangle
} from 'lucide-react';
import { cn } from '@workspace/ui/lib/utils';

const menuItems = [
  { href: '/dashboard', icon: Home, label: 'Dashboard' },
  { href: '/dashboard/sales', icon: ShoppingCart, label: 'Ventas' },
  { href: '/dashboard/products', icon: Package, label: 'Productos' },
  { href: '/dashboard/categories', icon: Layers, label: 'Categorías' },
  { href: '/dashboard/orders', icon: ClipboardList, label: 'Órdenes' },
  { href: '/dashboard/customers', icon: Users, label: 'Clientes' },
  { href: '/dashboard/inventory', icon: AlertTriangle, label: 'Inventario' },
  { href: '/dashboard/reports', icon: BarChart3, label: 'Reportes' },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 border-r min-h-screen">
      <div className="p-6">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
          System Devil
        </h2>
        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = mounted && pathname === item.href;
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 rounded-lg transition-colors',
                  isActive
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                )}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
