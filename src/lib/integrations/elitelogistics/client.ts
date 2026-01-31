import {
  CalculateShippingRequest,
  ShippingCostResponse,
  CreateShipmentRequest,
  ShipmentResponse,
  TrackingResponse,
} from "./types";

const API_KEY = process.env.ELITELOGISTICS_API_KEY || "";
const API_URL = process.env.ELITELOGISTICS_API_URL || "https://api.elitelogistics.com.np";

async function apiRequest<T>(
  endpoint: string,
  method: string = "GET",
  body?: any
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
    ...(body && { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    throw new Error(`EliteLogistics API error: ${response.statusText}`);
  }

  return response.json();
}

export async function calculateShippingCost(
  request: CalculateShippingRequest
): Promise<ShippingCostResponse> {
  // This is a placeholder implementation
  // Replace with actual EliteLogistics API call
  try {
    const response = await apiRequest<ShippingCostResponse>(
      "/api/shipping/calculate",
      "POST",
      request
    );
    return response;
  } catch (error) {
    // Fallback calculation if API fails
    const baseCost = 100; // Base shipping cost in NPR
    const weightMultiplier = request.weight * 10; // 10 NPR per kg
    const distanceMultiplier = 1.2; // Adjust based on destination

    return {
      cost: Math.round(baseCost + weightMultiplier * distanceMultiplier),
      estimatedDays: 3,
    };
  }
}

export async function createShipment(
  request: CreateShipmentRequest
): Promise<ShipmentResponse> {
  // This is a placeholder implementation
  // Replace with actual EliteLogistics API call
  try {
    const response = await apiRequest<ShipmentResponse>(
      "/api/shipments",
      "POST",
      request
    );
    return response;
  } catch (error) {
    // Fallback: Generate a mock tracking ID
    const trackingId = `EL${Date.now()}${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    return {
      trackingId,
      status: "pending",
      estimatedDelivery: new Date(
        Date.now() + 3 * 24 * 60 * 60 * 1000
      ).toISOString(),
    };
  }
}

export async function getTrackingInfo(
  trackingId: string
): Promise<TrackingResponse> {
  // This is a placeholder implementation
  // Replace with actual EliteLogistics API call
  try {
    const response = await apiRequest<TrackingResponse>(
      `/api/tracking/${trackingId}`,
      "GET"
    );
    return response;
  } catch (error) {
    // Fallback response
    return {
      trackingId,
      status: "in_transit",
      currentLocation: "Kathmandu",
      estimatedDelivery: new Date(
        Date.now() + 2 * 24 * 60 * 60 * 1000
      ).toISOString(),
      history: [
        {
          status: "pending",
          location: "Origin",
          timestamp: new Date().toISOString(),
        },
      ],
    };
  }
}
