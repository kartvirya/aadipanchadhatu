"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { CalendarDays, Package, MapPin, CreditCard, Truck, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import ReturnRequestForm from "./ReturnRequestForm";

interface OrderDetailsModalProps {
  orderId: string;
  children: React.ReactNode;
}

const STATUS_COLORS = {
  pending: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-200" },
  processing: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-200" },
  shipped: { bg: "bg-purple-100", text: "text-purple-800", border: "border-purple-200" },
  delivered: { bg: "bg-green-100", text: "text-green-800", border: "border-green-200" },
  cancelled: { bg: "bg-red-100", text: "text-red-800", border: "border-red-200" },
  refunded: { bg: "bg-gray-100", text: "text-gray-800", border: "border-gray-200" },
};

const PAYMENT_STATUS_COLORS = {
  pending: { bg: "bg-yellow-100", text: "text-yellow-800" },
  paid: { bg: "bg-green-100", text: "text-green-800" },
  failed: { bg: "bg-red-100", text: "text-red-800" },
  refunded: { bg: "bg-gray-100", text: "text-gray-800" },
};

export default function OrderDetailsModal({ orderId, children }: OrderDetailsModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [returnDetails, setReturnDetails] = useState<any>(null);
  const [loadingReturn, setLoadingReturn] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrderDetails = async () => {
    if (!orderId || loading) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`/api/v1/user/orders/${orderId}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load order details');
      }

      if (data.success && data.data) {
        setOrder(data.data);
      } else {
        throw new Error('Invalid response format');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchReturnDetails = async () => {
    if (!orderId || loadingReturn) return;
    
    setLoadingReturn(true);
    
    try {
      const response = await fetch(`/api/v1/orders/${orderId}/return`);
      const data = await response.json();

      if (response.ok && data.success) {
        setReturnDetails(data.data);
      }
      // If return doesn't exist (404), that's fine - just means no return request
    } catch (err) {
      // Ignore errors for return fetch - it's optional
    } finally {
      setLoadingReturn(false);
    }
  };

  useEffect(() => {
    if (isOpen && orderId) {
      fetchOrderDetails();
      fetchReturnDetails();
    }
  }, [isOpen, orderId]);

  const handleReturnRequestSuccess = () => {
    fetchReturnDetails(); // Refresh return details after successful submission
  };

  const handleCancelOrder = async () => {
    if (!order?.id || isCancelling) return;
    if (!confirm("Are you sure you want to cancel this order?")) return;

    setIsCancelling(true);
    try {
      const response = await fetch(`/api/v1/user/orders/${order.id}/cancel`, {
        method: "POST",
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to cancel order");
      }
      await fetchOrderDetails();
      alert("Order cancelled successfully");
    } catch (err: any) {
      alert(err?.message || "Failed to cancel order");
    } finally {
      setIsCancelling(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const parseAddress = (addressData: any) => {
    if (typeof addressData === 'string') {
      try {
        return JSON.parse(addressData);
      } catch {
        return { addressLine1: addressData };
      }
    }
    return addressData || {};
  };

  const canCancelOrder = order?.status === 'pending' || order?.status === 'processing';
  const canRequestReturn = order?.status === 'delivered' && !returnDetails;
  const statusColors = STATUS_COLORS[order?.status as keyof typeof STATUS_COLORS] || STATUS_COLORS.pending;
  const paymentColors = PAYMENT_STATUS_COLORS[order?.paymentStatus as keyof typeof PAYMENT_STATUS_COLORS] || PAYMENT_STATUS_COLORS.pending;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            {order ? `Order Details - #${order.orderNumber}` : 'Loading...'}
          </DialogTitle>
        </DialogHeader>

        {loading && (
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading order details...</p>
            </div>
          </div>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {order && (
          <div className="space-y-6">
            {/* Order Status & Actions */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Badge 
                  className={`${statusColors.bg} ${statusColors.text} ${statusColors.border} border`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </Badge>
                <Badge 
                  variant="outline"
                  className={`${paymentColors.bg} ${paymentColors.text}`}
                >
                  Payment: {order.paymentStatus}
                </Badge>
              </div>
              <div className="flex gap-2">
                {canCancelOrder && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                  >
                    {isCancelling ? "Cancelling..." : "Cancel Order"}
                  </Button>
                )}
                {canRequestReturn && (
                  <ReturnRequestForm 
                    order={order} 
                    onSuccess={handleReturnRequestSuccess}
                  />
                )}
              </div>
            </div>

            {/* Return Status Alert */}
            {returnDetails && (
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <div className="font-semibold">Return Request Status: {returnDetails.status}</div>
                  {returnDetails.adminNotes && (
                    <p className="mt-1 text-sm">{returnDetails.adminNotes}</p>
                  )}
                  {returnDetails.refundAmount && (
                    <p className="mt-1 text-sm">
                      Refund Amount: Rs. {Number(returnDetails.refundAmount).toLocaleString()}
                    </p>
                  )}
                </AlertDescription>
              </Alert>
            )}

            {/* Order Information */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Order Date</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Payment Method</p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {order.paymentMethod || 'Not specified'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <Truck className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Tracking</p>
                      <p className="text-xs text-muted-foreground">
                        {order.eliteLogisticsTrackingId || 'Not available'}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">Total Amount</p>
                      <p className="text-xs font-semibold text-green-600">
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Order Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items?.map((item: any, index: number) => {
                    const product = item.productSnapshot || item.product || {};
                    const productImages = (product.images || [])
                      .map((img: any) => img?.imageUrl || img)
                      .filter(Boolean);
                    const primaryImage = productImages[0] || null;
                    
                    return (
                      <div key={item.id || index} className="flex gap-4 py-3 border-b last:border-b-0">
                        {primaryImage && (
                          <img
                            src={primaryImage}
                            alt={product.title}
                            className="w-16 h-16 object-cover rounded-md border"
                          />
                        )}
                        <div className="flex-1">
                          <h4 className="font-medium">{product.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            SKU: {product.sku || 'N/A'}
                          </p>
                          {productImages.length > 1 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {productImages.slice(1, 5).map((img: string, idx: number) => (
                                <img
                                  key={`${item.id || index}-thumb-${idx}`}
                                  src={img}
                                  alt={`${product.title || "Product"} ${idx + 2}`}
                                  className="h-10 w-10 rounded border object-cover"
                                />
                              ))}
                            </div>
                          )}
                          <div className="flex items-center justify-between mt-2">
                            <p className="text-sm">
                              Rs. {Number(item.unitPrice).toLocaleString()} × {item.quantity}
                            </p>
                            <p className="text-sm font-semibold">
                              Rs. {Number(item.totalPrice).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Separator className="my-4" />

                {/* Order Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>Rs. {Number(order.subtotal).toLocaleString()}</span>
                  </div>
                  {Number(order.shippingCost) > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Shipping:</span>
                      <span>Rs. {Number(order.shippingCost).toLocaleString()}</span>
                    </div>
                  )}
                  {Number(order.discountAmount) > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Discount:</span>
                      <span>-Rs. {Number(order.discountAmount).toLocaleString()}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between font-semibold">
                    <span>Total:</span>
                    <span>Rs. {Number(order.totalAmount).toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Addresses */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const address = parseAddress(order.shippingAddress);
                    return (
                      <div className="text-sm">
                        <p className="font-medium">{address.fullName}</p>
                        <p>{address.addressLine1}</p>
                        {address.addressLine2 && <p>{address.addressLine2}</p>}
                        <p>
                          {address.city}
                          {address.state && `, ${address.state}`}
                          {address.postalCode && ` ${address.postalCode}`}
                        </p>
                        <p>{address.country || 'Nepal'}</p>
                        {address.phone && <p className="mt-1">Phone: {address.phone}</p>}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <CreditCard className="h-4 w-4" />
                    Billing Address
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const address = parseAddress(order.billingAddress);
                    return (
                      <div className="text-sm">
                        <p className="font-medium">{address.fullName}</p>
                        <p>{address.addressLine1}</p>
                        {address.addressLine2 && <p>{address.addressLine2}</p>}
                        <p>
                          {address.city}
                          {address.state && `, ${address.state}`}
                          {address.postalCode && ` ${address.postalCode}`}
                        </p>
                        <p>{address.country || 'Nepal'}</p>
                        {address.phone && <p className="mt-1">Phone: {address.phone}</p>}
                      </div>
                    );
                  })()}
                </CardContent>
              </Card>
            </div>

            {/* Order Notes */}
            {order.notes && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Order Notes</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm">{order.notes}</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}