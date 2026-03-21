"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, Upload, X, ArrowLeft } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface OrderItem {
  id: string;
  productSnapshot: any;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface ReturnRequestFormProps {
  order: {
    id: string;
    orderNumber: string;
    status: string;
    items: OrderItem[];
    totalAmount: number;
    createdAt: string;
  };
  onSuccess?: () => void;
}

const RETURN_REASONS = [
  { value: 'defective', label: 'Item is defective or damaged' },
  { value: 'wrong_item', label: 'Received wrong item' },
  { value: 'not_as_described', label: 'Item not as described' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'other', label: 'Other reason' },
];

const REFUND_METHODS = [
  { value: 'original_payment', label: 'Original payment method', description: 'Refund to your original payment method' },
  { value: 'store_credit', label: 'Store credit', description: 'Receive store credit for future purchases' },
];

export default function ReturnRequestForm({ order, onSuccess }: ReturnRequestFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState<'select' | 'details' | 'review'>('select');
  const [selectedItems, setSelectedItems] = useState<{ [key: string]: { quantity: number; reason: string; reasonDetails: string; images: string[] } }>({});
  const [refundMethod, setRefundMethod] = useState('original_payment');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Check if order is eligible for return
  const isEligible = order.status === 'delivered';
  const deliveryDate = new Date(order.createdAt);
  const daysAgo = Math.floor((new Date().getTime() - deliveryDate.getTime()) / (1000 * 3600 * 24));
  const isWithinReturnWindow = daysAgo <= 30;

  if (!isEligible || !isWithinReturnWindow) {
    return (
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Request Return
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Return Not Available</DialogTitle>
          </DialogHeader>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {!isEligible 
                ? "Only delivered orders can be returned."
                : "Returns are only available within 30 days of delivery."
              }
            </AlertDescription>
          </Alert>
        </DialogContent>
      </Dialog>
    );
  }

  const handleItemToggle = (itemId: string, checked: boolean) => {
    if (checked) {
      setSelectedItems(prev => ({
        ...prev,
        [itemId]: { quantity: 1, reason: '', reasonDetails: '', images: [] }
      }));
    } else {
      setSelectedItems(prev => {
        const newItems = { ...prev };
        delete newItems[itemId];
        return newItems;
      });
    }
  };

  const handleItemUpdate = (itemId: string, field: string, value: any) => {
    setSelectedItems(prev => ({
      ...prev,
      [itemId]: { ...prev[itemId], [field]: value }
    }));
  };

  const handleQuantityChange = (itemId: string, quantity: number) => {
    const orderItem = order.items.find(item => item.id === itemId);
    if (orderItem && quantity <= orderItem.quantity) {
      handleItemUpdate(itemId, 'quantity', quantity);
    }
  };

  const calculateRefundAmount = () => {
    return Object.entries(selectedItems).reduce((total, [itemId, returnItem]) => {
      const orderItem = order.items.find(item => item.id === itemId);
      if (orderItem) {
        return total + (Number(orderItem.unitPrice) * returnItem.quantity);
      }
      return total;
    }, 0);
  };

  const canProceedToDetails = () => {
    return Object.keys(selectedItems).length > 0;
  };

  const canProceedToReview = () => {
    return Object.values(selectedItems).every(item => 
      item.reason && item.reasonDetails.length >= 10
    );
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/v1/orders/${order.id}/return`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: Object.entries(selectedItems).map(([itemId, returnItem]) => ({
            orderItemId: itemId,
            quantity: returnItem.quantity,
            reason: returnItem.reason,
            reasonDetails: returnItem.reasonDetails,
            images: returnItem.images,
          })),
          refundMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit return request');
      }

      setIsOpen(false);
      setCurrentStep('select');
      setSelectedItems({});
      setRefundMethod('original_payment');
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setCurrentStep('select');
    setSelectedItems({});
    setRefundMethod('original_payment');
    setError(null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Request Return
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3">
            {currentStep !== 'select' && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (currentStep === 'details') setCurrentStep('select');
                  if (currentStep === 'review') setCurrentStep('details');
                }}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            )}
            <DialogTitle>
              Return Request - Order #{order.orderNumber}
            </DialogTitle>
          </div>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Step 1: Select Items */}
        {currentStep === 'select' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Select items to return</h3>
              <p className="text-sm text-muted-foreground">
                Choose the items you want to return from this order.
              </p>
            </div>

            <div className="space-y-3">
              {order.items.map((item) => {
                const product = item.productSnapshot;
                const isSelected = item.id in selectedItems;
                
                return (
                  <Card key={item.id} className="p-4">
                    <div className="flex gap-4">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={(checked) => handleItemToggle(item.id, checked as boolean)}
                      />
                      
                      <div className="flex-1">
                        <div className="flex gap-3">
                          {product.images?.[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.title}
                              className="w-16 h-16 object-cover rounded"
                            />
                          )}
                          <div className="flex-1">
                            <h4 className="font-semibold">{product.title}</h4>
                            <p className="text-sm text-muted-foreground">
                              Price: Rs. {Number(item.unitPrice).toLocaleString()} × {item.quantity}
                            </p>
                            <p className="text-sm font-semibold">
                              Total: Rs. {Number(item.totalPrice).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="mt-3 pt-3 border-t">
                            <Label className="text-sm">Return quantity</Label>
                            <div className="flex items-center gap-2 mt-1">
                              {[...Array(item.quantity)].map((_, i) => (
                                <Button
                                  key={i}
                                  type="button"
                                  variant={selectedItems[item.id]?.quantity === i + 1 ? "default" : "outline"}
                                  size="sm"
                                  onClick={() => handleQuantityChange(item.id, i + 1)}
                                >
                                  {i + 1}
                                </Button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button 
                onClick={() => setCurrentStep('details')}
                disabled={!canProceedToDetails()}
              >
                Continue ({Object.keys(selectedItems).length} items selected)
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Return Details */}
        {currentStep === 'details' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Return details</h3>
              <p className="text-sm text-muted-foreground">
                Please provide reasons for returning the selected items.
              </p>
            </div>

            <div className="space-y-4">
              {Object.entries(selectedItems).map(([itemId, returnItem]) => {
                const orderItem = order.items.find(item => item.id === itemId);
                if (!orderItem) return null;

                const product = orderItem.productSnapshot;

                return (
                  <Card key={itemId} className="p-4">
                    <div className="flex gap-3 mb-4">
                      {product.images?.[0] && (
                        <img
                          src={product.images[0]}
                          alt={product.title}
                          className="w-12 h-12 object-cover rounded"
                        />
                      )}
                      <div>
                        <h4 className="font-semibold text-sm">{product.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          Quantity: {returnItem.quantity}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <Label className="text-sm">Reason for return</Label>
                        <RadioGroup
                          value={returnItem.reason}
                          onValueChange={(value) => handleItemUpdate(itemId, 'reason', value)}
                          className="mt-2"
                        >
                          {RETURN_REASONS.map(reason => (
                            <div key={reason.value} className="flex items-center space-x-2">
                              <RadioGroupItem value={reason.value} id={`${itemId}-${reason.value}`} />
                              <Label 
                                htmlFor={`${itemId}-${reason.value}`} 
                                className="text-sm font-normal"
                              >
                                {reason.label}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>

                      <div>
                        <Label className="text-sm">Additional details</Label>
                        <Textarea
                          placeholder="Please provide more details about the issue (minimum 10 characters)"
                          value={returnItem.reasonDetails}
                          onChange={(e) => handleItemUpdate(itemId, 'reasonDetails', e.target.value)}
                          className="mt-1"
                          rows={3}
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {returnItem.reasonDetails.length}/500 characters (minimum 10)
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep('select')}>
                Back
              </Button>
              <Button 
                onClick={() => setCurrentStep('review')}
                disabled={!canProceedToReview()}
              >
                Review Return Request
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {currentStep === 'review' && (
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Review your return request</h3>
              <p className="text-sm text-muted-foreground">
                Please review the details before submitting your return request.
              </p>
            </div>

            {/* Return Summary */}
            <Card className="p-4">
              <h4 className="font-semibold mb-3">Return Summary</h4>
              <div className="space-y-2">
                {Object.entries(selectedItems).map(([itemId, returnItem]) => {
                  const orderItem = order.items.find(item => item.id === itemId);
                  if (!orderItem) return null;

                  const product = orderItem.productSnapshot;
                  const refundAmount = Number(orderItem.unitPrice) * returnItem.quantity;

                  return (
                    <div key={itemId} className="flex justify-between items-start py-2 border-b last:border-b-0">
                      <div className="flex gap-3">
                        {product.images?.[0] && (
                          <img
                            src={product.images[0]}
                            alt={product.title}
                            className="w-10 h-10 object-cover rounded"
                          />
                        )}
                        <div>
                          <p className="text-sm font-semibold">{product.title}</p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {returnItem.quantity} • Reason: {RETURN_REASONS.find(r => r.value === returnItem.reason)?.label}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm font-semibold">
                        Rs. {refundAmount.toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between items-center pt-3 border-t font-semibold">
                <span>Total Refund Amount:</span>
                <span>Rs. {calculateRefundAmount().toLocaleString()}</span>
              </div>
            </Card>

            {/* Refund Method */}
            <Card className="p-4">
              <h4 className="font-semibold mb-3">Refund Method</h4>
              <RadioGroup value={refundMethod} onValueChange={setRefundMethod}>
                {REFUND_METHODS.map(method => (
                  <div key={method.value} className="flex items-start space-x-2">
                    <RadioGroupItem value={method.value} id={method.value} className="mt-1" />
                    <div className="flex-1">
                      <Label htmlFor={method.value} className="font-semibold">
                        {method.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">
                        {method.description}
                      </p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </Card>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Once submitted, your return request will be reviewed by our team. 
                You'll receive updates on the status via email and your account notifications.
              </AlertDescription>
            </Alert>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setCurrentStep('details')}>
                Back
              </Button>
              <Button 
                onClick={handleSubmit} 
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Return Request'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}