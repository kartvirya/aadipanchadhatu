// API utility functions for fetching data

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api/v1';

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Products
export async function fetchProducts(params?: {
  page?: number;
  limit?: number;
  categoryId?: string;
  brand?: string;
  search?: string;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  dateFrom?: string;
  hasPaidSales?: boolean;
  featuredProduct?: boolean;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.categoryId) searchParams.append('categoryId', params.categoryId);
  if (params?.brand) searchParams.append('brand', params.brand);
  if (params?.search) searchParams.append('search', params.search);
  if (params?.sort) searchParams.append('sort', params.sort);
  if (params?.minPrice) searchParams.append('minPrice', params.minPrice.toString());
  if (params?.maxPrice) searchParams.append('maxPrice', params.maxPrice.toString());
  if (params?.inStock !== undefined) searchParams.append('inStock', params.inStock.toString());
  if (params?.dateFrom) searchParams.append('dateFrom', params.dateFrom);
  if (params?.hasPaidSales !== undefined) {
    searchParams.append('hasPaidSales', params.hasPaidSales.toString());
  }
  if (params?.featuredProduct !== undefined) {
    searchParams.append('featuredProduct', params.featuredProduct.toString());
  }

  const response = await fetch(`${API_BASE_URL}/products?${searchParams}`);
  return response.json();
}

export async function fetchBrands(params?: { q?: string }) {
  const sp = new URLSearchParams();
  if (params?.q) sp.append("q", params.q);
  const response = await fetch(`${API_BASE_URL}/brands?${sp.toString()}`);
  return response.json();
}

export async function fetchProductBySlug(slug: string) {
  const response = await fetch(`${API_BASE_URL}/products/slug/${slug}`);
  return response.json();
}

export async function fetchProductById(id: string) {
  const response = await fetch(`${API_BASE_URL}/products/${id}`);
  return response.json();
}

// Categories
export async function fetchCategories(params?: {
  page?: number;
  limit?: number;
  parentId?: string | null;
  includeInactive?: boolean;
  /** When true, only categories marked popular (home carousel). */
  popularOnly?: boolean;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.parentId !== undefined) {
    searchParams.append('parentId', params.parentId || '');
  }
  if (params?.includeInactive) searchParams.append('includeInactive', 'true');
  if (params?.popularOnly) searchParams.append('popularOnly', 'true');

  const response = await fetch(`${API_BASE_URL}/categories?${searchParams}`);
  return response.json();
}

export async function fetchCategoryBySlug(slug: string) {
  const response = await fetch(`${API_BASE_URL}/categories/slug/${slug}`);
  return response.json();
}

// Blogs
export async function fetchBlogs(params?: {
  page?: number;
  limit?: number;
  categoryId?: string;
  search?: string;
  sort?: string;
  status?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.categoryId) searchParams.append('categoryId', params.categoryId);
  if (params?.search) searchParams.append('search', params.search);
  if (params?.sort) searchParams.append('sort', params.sort);
  if (params?.status) searchParams.append('status', params.status);

  const response = await fetch(`${API_BASE_URL}/blogs?${searchParams}`);
  return response.json();
}

export async function fetchBlogBySlug(slug: string) {
  const response = await fetch(`${API_BASE_URL}/blogs/slug/${slug}`);
  return response.json();
}

export async function fetchBlogCategories() {
  const response = await fetch(`${API_BASE_URL}/blog-categories`);
  return response.json();
}

// Cart
export async function fetchCart() {
  const response = await fetch(`${API_BASE_URL}/cart`, {
    credentials: 'include',
  });
  return response.json();
}

export async function addToCart(productId: string, quantity: number = 1, variantId?: string) {
  const response = await fetch(`${API_BASE_URL}/cart/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ productId, quantity, variantId }),
  });
  return response.json();
}

export async function updateCartItem(itemId: string, quantity: number) {
  const response = await fetch(`${API_BASE_URL}/cart/items/${itemId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ quantity }),
  });
  return response.json();
}

export async function removeFromCart(itemId: string) {
  const response = await fetch(`${API_BASE_URL}/cart/items/${itemId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return response.json();
}

// Wishlist
export async function fetchWishlist() {
  const response = await fetch(`${API_BASE_URL}/wishlist`, {
    credentials: 'include',
  });
  return response.json();
}

export async function addToWishlist(productId: string) {
  const response = await fetch(`${API_BASE_URL}/wishlist/items`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ productId }),
  });
  return response.json();
}

export async function removeFromWishlist(productId: string) {
  const response = await fetch(`${API_BASE_URL}/wishlist/items/${productId}`, {
    method: 'DELETE',
    credentials: 'include',
  });
  return response.json();
}

// Orders
export async function fetchOrders(params?: {
  page?: number;
  limit?: number;
  status?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());
  if (params?.status) searchParams.append('status', params.status);

  const response = await fetch(`${API_BASE_URL}/orders?${searchParams}`, {
    credentials: 'include',
  });
  return response.json();
}

export async function fetchOrderById(id: string) {
  const response = await fetch(`${API_BASE_URL}/orders/${id}`, {
    credentials: 'include',
  });
  return response.json();
}

// Reviews
export async function fetchProductReviews(productId: string, params?: {
  page?: number;
  limit?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.append('page', params.page.toString());
  if (params?.limit) searchParams.append('limit', params.limit.toString());

  const response = await fetch(`${API_BASE_URL}/products/${productId}/reviews?${searchParams}`);
  return response.json();
}

export async function submitReview(productId: string, data: {
  rating: number;
  review: string;
}) {
  const response = await fetch(`${API_BASE_URL}/products/${productId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(data),
  });
  return response.json();
}
