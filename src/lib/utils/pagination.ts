export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export function getPaginationParams(
  page?: number,
  limit?: number
): PaginationParams {
  const pageNum = page && page > 0 ? page : 1;
  const limitNum = limit && limit > 0 && limit <= 100 ? limit : 20;
  return { page: pageNum, limit: limitNum };
}

export function getPaginationResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): PaginatedResponse<T> {
  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}
