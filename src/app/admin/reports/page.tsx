"use client";
export const dynamic = 'force-dynamic';

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart3, Download, Package, TrendingUp } from "lucide-react";

export default function ReportsPage() {
  const [salesReport, setSalesReport] = useState<any>(null);
  const [inventoryReport, setInventoryReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("sales");
  const [salesParams, setSalesParams] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    endDate: new Date().toISOString().split("T")[0],
    groupBy: "day",
  });

  const fetchSalesReport = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: salesParams.startDate,
        endDate: salesParams.endDate,
        groupBy: salesParams.groupBy,
      });
      const res = await fetch(`/api/v1/admin/reports/sales?${params}`);
      const data = await res.json();
      if (data.success) setSalesReport(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchInventoryReport = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/reports/inventory");
      const data = await res.json();
      if (data.success) setInventoryReport(data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const downloadSalesCSV = () => {
    const params = new URLSearchParams({
      startDate: salesParams.startDate,
      endDate: salesParams.endDate,
      groupBy: salesParams.groupBy,
      format: "csv",
    });
    window.open(`/api/v1/admin/reports/sales?${params}`, "_blank");
  };

  const downloadInventoryCSV = () => {
    window.open("/api/v1/admin/reports/inventory?format=csv", "_blank");
  };

  useEffect(() => {
    fetchSalesReport();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Reports</h1>
        <p className="text-muted-foreground">
          Sales and inventory reports with export options
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); if (v === "inventory") fetchInventoryReport(); }}>
        <TabsList className="mb-6">
          <TabsTrigger value="sales" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Sales Report
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center gap-2">
            <Package className="h-4 w-4" />
            Inventory Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales">
          <Card>
            <CardHeader>
              <CardTitle>Sales Report</CardTitle>
              <div className="flex flex-wrap gap-4 mt-4">
                <div>
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={salesParams.startDate}
                    onChange={(e) => setSalesParams((p) => ({ ...p, startDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input
                    type="date"
                    value={salesParams.endDate}
                    onChange={(e) => setSalesParams((p) => ({ ...p, endDate: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>Group By</Label>
                  <select
                    value={salesParams.groupBy}
                    onChange={(e) => setSalesParams((p) => ({ ...p, groupBy: e.target.value }))}
                    className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="day">Day</option>
                    <option value="week">Week</option>
                    <option value="month">Month</option>
                  </select>
                </div>
                <div className="flex items-end gap-2">
                  <Button onClick={fetchSalesReport} disabled={loading}>
                    {loading ? "Loading..." : "Generate"}
                  </Button>
                  <Button variant="outline" onClick={downloadSalesCSV}>
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {salesReport && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Total Orders</p>
                      <p className="text-2xl font-bold">{salesReport.summary?.totalOrders ?? 0}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Total Revenue</p>
                      <p className="text-2xl font-bold">Rs {Number(salesReport.summary?.totalRevenue ?? 0).toFixed(2)}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Items Sold</p>
                      <p className="text-2xl font-bold">{salesReport.summary?.totalItemsSold ?? 0}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Avg Order Value</p>
                      <p className="text-2xl font-bold">Rs {Number(salesReport.summary?.avgOrderValue ?? 0).toFixed(2)}</p>
                    </div>
                  </div>

                  {salesReport.salesByPeriod?.length > 0 && (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Period</TableHead>
                          <TableHead>Orders</TableHead>
                          <TableHead>Revenue</TableHead>
                          <TableHead>Items Sold</TableHead>
                          <TableHead>Paid</TableHead>
                          <TableHead>Pending</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {salesReport.salesByPeriod.map((row: any) => (
                          <TableRow key={row.period}>
                            <TableCell>{row.period}</TableCell>
                            <TableCell>{row.totalOrders}</TableCell>
                            <TableCell>Rs {Number(row.totalRevenue).toFixed(2)}</TableCell>
                            <TableCell>{row.totalItemsSold}</TableCell>
                            <TableCell>{row.paidOrders}</TableCell>
                            <TableCell>{row.pendingOrders}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card>
            <CardHeader>
              <CardTitle>Inventory Report</CardTitle>
              <Button variant="outline" onClick={downloadInventoryCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </CardHeader>
            <CardContent>
              {inventoryReport && (
                <>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Total Products</p>
                      <p className="text-2xl font-bold">{inventoryReport.summary?.totalProducts ?? 0}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Total Items</p>
                      <p className="text-2xl font-bold">{inventoryReport.summary?.totalItems ?? 0}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Inventory Value</p>
                      <p className="text-2xl font-bold">Rs {Number(inventoryReport.summary?.totalInventoryValue ?? 0).toFixed(2)}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Low Stock</p>
                      <p className="text-2xl font-bold text-yellow-600">{inventoryReport.summary?.lowStockCount ?? 0}</p>
                    </div>
                    <div className="p-4 rounded-lg bg-muted">
                      <p className="text-sm text-muted-foreground">Out of Stock</p>
                      <p className="text-2xl font-bold text-red-600">{inventoryReport.summary?.outOfStockCount ?? 0}</p>
                    </div>
                  </div>

                  {inventoryReport.products?.lowStock?.length > 0 && (
                    <div className="mt-6">
                      <h3 className="font-medium mb-4">Low Stock Products</h3>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>SKU</TableHead>
                            <TableHead>Product</TableHead>
                            <TableHead>Stock</TableHead>
                            <TableHead>Threshold</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {inventoryReport.products.lowStock.slice(0, 20).map((p: any) => (
                            <TableRow key={p.id}>
                              <TableCell>{p.sku}</TableCell>
                              <TableCell>{p.title}</TableCell>
                              <TableCell>{p.stockQuantity}</TableCell>
                              <TableCell>{p.lowStockThreshold}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
