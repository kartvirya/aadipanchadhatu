import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/config";
import { userQuerySchema, createUserSchema } from "@/lib/validations/user.schema";
import { getUsers, createUser } from "@/lib/services/user.service";
import { successResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin" && session.user.role !== "staff") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const searchParams = request.nextUrl.searchParams;
    
    // Only get parameters that are actually present (not empty strings)
    const query: any = {
      page: searchParams.get("page") || undefined,
      limit: searchParams.get("limit") || undefined,
    };
    
    const role = searchParams.get("role");
    if (role && role !== "") query.role = role;
    
    const isActive = searchParams.get("isActive");
    if (isActive !== null && isActive !== "") query.isActive = isActive;
    
    const emailVerified = searchParams.get("emailVerified");
    if (emailVerified !== null && emailVerified !== "") query.emailVerified = emailVerified;
    
    const search = searchParams.get("search");
    if (search && search !== "") query.search = search;
    
    const sortBy = searchParams.get("sortBy");
    if (sortBy && sortBy !== "") query.sortBy = sortBy;
    
    const sortOrder = searchParams.get("sortOrder");
    if (sortOrder && sortOrder !== "") query.sortOrder = sortOrder;
    
    const dateFrom = searchParams.get("dateFrom");
    if (dateFrom && dateFrom !== "") query.dateFrom = dateFrom;
    
    const dateTo = searchParams.get("dateTo");
    if (dateTo && dateTo !== "") query.dateTo = dateTo;
    
    console.log("Raw query params:", Object.fromEntries(searchParams.entries()));
    console.log("Processed query:", query);

    const validatedQuery = userQuerySchema.parse(query);
    
    // Build filters object, only including defined values
    const filters: any = {};
    if (validatedQuery.role) filters.role = validatedQuery.role;
    if (validatedQuery.isActive !== undefined) filters.isActive = validatedQuery.isActive;
    if (validatedQuery.emailVerified !== undefined) filters.emailVerified = validatedQuery.emailVerified;
    if (validatedQuery.search) filters.search = validatedQuery.search;
    if (validatedQuery.sortBy) filters.sortBy = validatedQuery.sortBy;
    if (validatedQuery.sortOrder) filters.sortOrder = validatedQuery.sortOrder;
    if (validatedQuery.dateFrom) filters.dateFrom = validatedQuery.dateFrom;
    if (validatedQuery.dateTo) filters.dateTo = validatedQuery.dateTo;
    
    console.log("API Filters applied:", filters);
    
    const result = await getUsers(
      filters,
      validatedQuery.page,
      validatedQuery.limit
    );

    return successResponse(result);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    console.error("Error fetching users:", error);
    return errorResponse(error.message || "Failed to fetch users", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    if (session.user.role !== "admin") {
      return errorResponse("Forbidden: Admin access required", 403);
    }

    const body = await request.json();
    const validatedData = createUserSchema.parse(body) as {
      email: string;
      password: string;
      fullName?: string;
      phone?: string;
      role?: string;
      permissions?: string[];
      emailVerified?: boolean;
      isActive?: boolean;
    };

    const user = await createUser(validatedData);

    return successResponse(user, "User created successfully", 201);
  } catch (error: any) {
    if (error.name === "ZodError") {
      return errorResponse("Validation error", 400, error.errors);
    }
    
    // Handle Prisma unique constraint errors (duplicate email)
    if (error.code === "P2002") {
      const target = error.meta?.target || [];
      if (target.includes("email")) {
        return errorResponse("A user with this email already exists", 409);
      }
      return errorResponse("A record with this value already exists", 409);
    }
    
    console.error("Error creating user:", error);
    return errorResponse(error.message || "Failed to create user", 500);
  }
}
