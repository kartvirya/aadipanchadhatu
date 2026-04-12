"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Download, Upload } from "lucide-react";

type ImportRowOk = { row: number; sku: string; id: string; variantId?: string };
type ImportRowError = { row: number; sku?: string; message: string };

export default function ImportProductsCsvPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{
    created: ImportRowOk[];
    errors: ImportRowError[];
    createdCount: number;
    errorCount: number;
  } | null>(null);

  const handleImport = async () => {
    if (!file) {
      alert("Choose a CSV file first.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/v1/admin/products/import-csv", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (data.success && data.data) {
        setResult(data.data);
      } else {
        alert(data.message || "Import failed");
      }
    } catch (e) {
      console.error(e);
      alert("Import request failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/products">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to products
          </Link>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <Link href="/admin/products/new">Add single product</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Bulk import products (CSV)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Required columns: <strong>sku</strong>, <strong>title</strong>, <strong>price</strong>.
            Optional: slug, description, shortDescription, stockQuantity, status (draft | published |
            archived), categoryId or categorySlug, brand, discountedPrice, lowStockThreshold,
            freeShipping, weight, length, width, height, metaTitle, metaDescription, imageUrl.
            Stock is applied via inventory after create (same as manual flow). Max 500 rows per file.
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Variant merge:</strong> rows with the same brand + model + family title become one
            product with multiple variants. Model is taken from optional <strong>modelNumber</strong>{" "}
            (or parsed from SKU like <code className="text-xs">FN-BL53-BLACK</code> → BL53, or from{" "}
            <strong>shortDescription</strong>). Family title defaults to the title without the last{" "}
            <code className="text-xs"> - …</code> segment; override with optional{" "}
            <strong>familyTitle</strong> when several SKUs share one model but different listing titles
            (e.g. multiple wattages for the same cable line).
          </p>
          <div className="flex flex-wrap gap-3 items-center">
            <Button variant="outline" asChild>
              <a href="/api/v1/admin/products/import-csv" download>
                <Download className="w-4 h-4 mr-2" />
                Download template CSV
              </a>
            </Button>
            <input
              type="file"
              accept=".csv,text/csv"
              className="text-sm"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <Button onClick={handleImport} disabled={loading || !file}>
              <Upload className="w-4 h-4 mr-2" />
              {loading ? "Importing…" : "Import"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {result ? (
        <Card>
          <CardHeader>
            <CardTitle>Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">
              Created: <strong>{result.createdCount}</strong> — Errors:{" "}
              <strong>{result.errorCount}</strong>
            </p>
            {result.errors.length > 0 ? (
              <div className="rounded-md border max-h-64 overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-2">Row</th>
                      <th className="text-left p-2">SKU</th>
                      <th className="text-left p-2">Message</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.errors.map((e, i) => (
                      <tr key={i} className="border-b">
                        <td className="p-2">{e.row}</td>
                        <td className="p-2">{e.sku ?? "—"}</td>
                        <td className="p-2 text-red-600">{e.message}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {result.created.length > 0 ? (
              <div className="rounded-md border max-h-48 overflow-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b bg-muted/50">
                      <th className="text-left p-2">Row</th>
                      <th className="text-left p-2">SKU</th>
                      <th className="text-left p-2">Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.created.map((c) => (
                    <tr key={`${c.row}-${c.sku}-${c.variantId ?? ""}`} className="border-b">
                      <td className="p-2">{c.row}</td>
                      <td className="p-2">
                        {c.sku}
                        {c.variantId ? (
                          <span className="ml-2 text-xs text-muted-foreground">(variant)</span>
                        ) : null}
                      </td>
                        <td className="p-2">
                          <Link href={`/admin/products/${c.id}`} className="text-blue underline">
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
