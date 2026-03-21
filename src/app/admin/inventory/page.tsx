"use client";
export const dynamic = 'force-dynamic';
import { useEffect, useState } from "react";

export default function AdminInventory() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [lowStock, setLowStock] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/v1/admin/inventory").then((res) => res.json()),
      fetch("/api/v1/admin/inventory/low-stock").then((res) => res.json()),
    ]).then(([inventoryData, lowStockData]) => {
      if (inventoryData.success) {
        setInventory(inventoryData.data.data);
      }
      if (lowStockData.success) {
        setLowStock(lowStockData.data);
      }
      setLoading(false);
    });
  }, []);

  if (loading) {
    return <div>Loading inventory...</div>;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Inventory Management</h1>

      {lowStock.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <h2 className="text-lg font-semibold text-yellow-800 mb-2">
            Low Stock Alert ({lowStock.length} products)
          </h2>
          <ul className="list-disc list-inside">
            {lowStock.slice(0, 5).map((product: any) => (
              <li key={product.id} className="text-yellow-700">
              {product.title} - Stock: {product.stockQuantity} (Threshold: {product.lowStockThreshold})
            </li>
            ))}
          </ul>
        </div>
      )}

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                SKU
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Stock Quantity
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Low Stock Threshold
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {inventory.map((item) => (
              <tr key={item.id}>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.sku}
                </td>
                <td className="px-6 py-4 text-sm text-gray-900">{item.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.stockQuantity}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {item.lowStockThreshold}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {item.stockQuantity <= item.lowStockThreshold ? (
                    <span className="px-2 py-1 text-xs rounded bg-red-100 text-red-800">
                      Low Stock
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-800">
                      In Stock
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
