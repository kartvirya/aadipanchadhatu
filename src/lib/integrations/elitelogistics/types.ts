export interface ShippingAddress {
  name: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface CalculateShippingRequest {
  weight: number;
  destination: ShippingAddress;
}

export interface ShippingCostResponse {
  cost: number;
  estimatedDays: number;
}

export interface CreateShipmentRequest {
  orderId: string;
  weight: number;
  origin: ShippingAddress;
  destination: ShippingAddress;
  items: Array<{
    name: string;
    quantity: number;
    value: number;
  }>;
}

export interface ShipmentResponse {
  trackingId: string;
  status: string;
  estimatedDelivery?: string;
}

export interface TrackingResponse {
  trackingId: string;
  status: string;
  currentLocation?: string;
  estimatedDelivery?: string;
  history: Array<{
    status: string;
    location?: string;
    timestamp: string;
  }>;
}
