/* eslint-disable @typescript-eslint/no-explicit-any */
const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
const wrap = (schema: any) => ({ type: "object", properties: { data: schema } });
const listOf = (schema: any) => ({
  type: "object",
  properties: {
    data: { type: "array", items: schema },
    page: { type: "integer" },
    limit: { type: "integer" },
    total: { type: "integer" },
  },
});
const idParam = { name: "id", in: "path", required: true, schema: { type: "integer" } };
const query = (name: string, schema: any) => ({ name, in: "query", schema });

const errorText: Record<number, string> = {
  400: "Validation error",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not found",
  409: "Conflict",
  422: "Business rule violated",
};

function op(
  tag: string,
  summary: string,
  o: {
    auth?: boolean;
    body?: any;
    params?: any[];
    code?: number;
    data?: any;
    errors?: number[];
  } = {},
) {
  const code = o.code ?? 200;
  const responses: Record<string, any> = {};
  responses[code] =
    code === 204
      ? { description: "No content" }
      : {
          description: "Success",
          content: { "application/json": { schema: o.data ?? { type: "object" } } },
        };
  for (const e of o.errors ?? []) {
    responses[e] = {
      description: errorText[e],
      content: { "application/json": { schema: ref("Error") } },
    };
  }
  return {
    tags: [tag],
    summary,
    ...(o.auth ? { security: [{ bearerAuth: [] }] } : {}),
    ...(o.params ? { parameters: o.params } : {}),
    ...(o.body
      ? { requestBody: { required: true, content: { "application/json": { schema: o.body } } } }
      : {}),
    responses,
  };
}

const orderListParams = [
  query("status", { type: "string", enum: ["PENDING", "PAID", "CANCELLED"] }),
  query("sort", { type: "string", enum: ["createdAt", "totalCents"], default: "createdAt" }),
  query("order", { type: "string", enum: ["asc", "desc"], default: "desc" }),
  query("page", { type: "integer", default: 1 }),
  query("limit", { type: "integer", default: 10, maximum: 50 }),
];

export const openapi: Record<string, any> = {
  openapi: "3.0.3",
  info: {
    title: "Charlotte Tilbury Clone API",
    version: "1.0.0",
    description:
      "Cosmetics online store backend. Money is always an integer in cents (32.00$ = 3200). Errors: { error: { code, message } }.",
  },
  servers: [{ url: "/" }],
  tags: [
    { name: "Auth" },
    { name: "Categories" },
    { name: "Products" },
    { name: "Cart" },
    { name: "Wishlist" },
    { name: "Coupons" },
    { name: "Orders" },
    { name: "Admin" },
    { name: "System" },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: { code: { type: "string" }, message: { type: "string" } },
          },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer" },
          email: { type: "string" },
          firstName: { type: "string" },
          lastName: { type: "string" },
          role: { type: "string", enum: ["USER", "ADMIN"] },
          coinBalance: { type: "integer" },
        },
      },
      Category: {
        type: "object",
        properties: { id: { type: "integer" }, name: { type: "string" } },
      },
      Product: {
        type: "object",
        properties: {
          id: { type: "integer" },
          name: { type: "string" },
          description: { type: "string" },
          price: { type: "integer", description: "cents" },
          stock: { type: "integer" },
          isActive: { type: "boolean" },
          categoryId: { type: "integer" },
        },
      },
      CartItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          productId: { type: "integer" },
          quantity: { type: "integer" },
        },
      },
      Coupon: {
        type: "object",
        properties: {
          id: { type: "integer" },
          code: { type: "string" },
          type: { type: "string", enum: ["PERCENT", "FIXED"] },
          value: { type: "integer" },
          minSubtotalCents: { type: "integer" },
          maxUses: { type: "integer", nullable: true },
          usedCount: { type: "integer" },
          expiresAt: { type: "string", format: "date-time", nullable: true },
          isActive: { type: "boolean" },
        },
      },
      Address: {
        type: "object",
        required: ["fullName", "line1", "city", "postalCode", "country"],
        properties: {
          fullName: { type: "string" },
          line1: { type: "string" },
          line2: { type: "string" },
          city: { type: "string" },
          postalCode: { type: "string" },
          country: { type: "string" },
          phone: { type: "string" },
        },
      },
      OrderItem: {
        type: "object",
        properties: {
          id: { type: "integer" },
          productId: { type: "integer" },
          quantity: { type: "integer" },
          unitPriceCents: { type: "integer" },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "integer" },
          status: { type: "string", enum: ["PENDING", "PAID", "CANCELLED"] },
          shippingAddress: ref("Address"),
          subtotalCents: { type: "integer" },
          discountCents: { type: "integer" },
          shippingCents: { type: "integer" },
          totalCents: { type: "integer" },
          couponId: { type: "integer", nullable: true },
          items: { type: "array", items: ref("OrderItem") },
        },
      },
    },
  },
  paths: {
    "/health": { get: op("System", "Health check (DB ping)", { errors: [] }) },

    "/auth/register": {
      post: op("Auth", "Register (password: 10+ chars, digit, upper, lower, special)", {
        code: 201,
        body: {
          type: "object",
          required: ["email", "password", "firstName", "lastName"],
          properties: {
            email: { type: "string" },
            password: { type: "string" },
            firstName: { type: "string" },
            lastName: { type: "string" },
          },
        },
        data: wrap(ref("User")),
        errors: [400, 409],
      }),
    },
    "/auth/login": {
      post: op("Auth", "Login, returns JWT", {
        body: {
          type: "object",
          required: ["email", "password"],
          properties: { email: { type: "string" }, password: { type: "string" } },
        },
        errors: [400, 401],
      }),
    },
    "/auth/me": {
      get: op("Auth", "Current user", { auth: true, data: wrap(ref("User")), errors: [401] }),
      patch: op("Auth", "Update profile", {
        auth: true,
        body: {
          type: "object",
          properties: {
            firstName: { type: "string" },
            lastName: { type: "string" },
            phone: { type: "string" },
          },
        },
        errors: [400, 401],
      }),
    },
    "/auth/change-password": {
      post: op("Auth", "Change password", {
        auth: true,
        code: 204,
        body: {
          type: "object",
          properties: { currentPassword: { type: "string" }, newPassword: { type: "string" } },
        },
        errors: [400, 401],
      }),
    },

    "/categories": {
      get: op("Categories", "List categories", { data: listOf(ref("Category")) }),
      post: op("Categories", "Create category (ADMIN)", {
        auth: true,
        code: 201,
        body: { type: "object", required: ["name"], properties: { name: { type: "string" } } },
        data: wrap(ref("Category")),
        errors: [400, 401, 403, 409],
      }),
    },

    "/products": {
      get: op("Products", "List products: pagination + filter + sort", {
        params: [
          query("search", { type: "string" }),
          query("categoryId", { type: "integer" }),
          query("minPrice", { type: "integer" }),
          query("maxPrice", { type: "integer" }),
          query("sort", { type: "string", enum: ["createdAt", "price", "name"] }),
          query("order", { type: "string", enum: ["asc", "desc"] }),
          query("page", { type: "integer" }),
          query("limit", { type: "integer", maximum: 50 }),
        ],
        data: listOf(ref("Product")),
        errors: [400],
      }),
      post: op("Products", "Create product (ADMIN)", {
        auth: true,
        code: 201,
        body: {
          type: "object",
          required: ["name", "price", "stock", "categoryId"],
          properties: {
            name: { type: "string" },
            description: { type: "string" },
            price: { type: "integer" },
            stock: { type: "integer" },
            categoryId: { type: "integer" },
          },
        },
        data: wrap(ref("Product")),
        errors: [400, 401, 403, 404],
      }),
    },

    "/cart": {
      get: op("Cart", "My cart with subtotal", { auth: true, errors: [401] }),
      post: op("Cart", "Add to cart (quantity increases if already there)", {
        auth: true,
        code: 201,
        body: {
          type: "object",
          required: ["productId", "quantity"],
          properties: { productId: { type: "integer" }, quantity: { type: "integer" } },
        },
        data: wrap(ref("CartItem")),
        errors: [400, 401, 404],
      }),
    },
    "/cart/{id}": {
      patch: op("Cart", "Set cart item quantity", {
        auth: true,
        params: [idParam],
        body: {
          type: "object",
          required: ["quantity"],
          properties: { quantity: { type: "integer" } },
        },
        data: wrap(ref("CartItem")),
        errors: [400, 401, 404],
      }),
      delete: op("Cart", "Remove cart item", {
        auth: true,
        params: [idParam],
        code: 204,
        errors: [401, 404],
      }),
    },

    "/wishlist": {
      get: op("Wishlist", "My wishlist", { auth: true, errors: [401] }),
      post: op("Wishlist", "Add to wishlist", {
        auth: true,
        code: 201,
        body: {
          type: "object",
          required: ["productId"],
          properties: { productId: { type: "integer" } },
        },
        errors: [400, 401, 404, 409],
      }),
    },
    "/wishlist/{id}": {
      delete: op("Wishlist", "Remove from wishlist", {
        auth: true,
        params: [idParam],
        code: 204,
        errors: [401, 404],
      }),
    },

    "/coupons": {
      get: op("Coupons", "List coupons (ADMIN)", {
        auth: true,
        data: wrap({ type: "array", items: ref("Coupon") }),
        errors: [401, 403],
      }),
      post: op("Coupons", "Create coupon (ADMIN)", {
        auth: true,
        code: 201,
        body: {
          type: "object",
          required: ["code", "type", "value"],
          properties: {
            code: { type: "string" },
            type: { type: "string", enum: ["PERCENT", "FIXED"] },
            value: { type: "integer", description: "PERCENT: 1-100, FIXED: cents" },
            minSubtotalCents: { type: "integer" },
            maxUses: { type: "integer" },
            expiresAt: { type: "string", format: "date-time" },
          },
        },
        data: wrap(ref("Coupon")),
        errors: [400, 401, 403, 409],
      }),
    },

    "/orders": {
      post: op("Orders", "Create order from cart (stock reserved in a transaction)", {
        auth: true,
        code: 201,
        body: {
          type: "object",
          required: ["shippingAddress"],
          properties: {
            shippingAddress: ref("Address"),
            couponCode: { type: "string" },
          },
        },
        data: wrap(ref("Order")),
        errors: [400, 401, 404, 409, 422],
      }),
      get: op("Orders", "My orders: pagination + filter + sort", {
        auth: true,
        params: orderListParams,
        data: listOf(ref("Order")),
        errors: [400, 401],
      }),
    },
    "/orders/{id}": {
      get: op("Orders", "My order by id (someone else's order: 404)", {
        auth: true,
        params: [idParam],
        data: wrap(ref("Order")),
        errors: [401, 404],
      }),
    },
    "/orders/{id}/pay": {
      post: op("Orders", "Pay my PENDING order", {
        auth: true,
        params: [idParam],
        data: wrap(ref("Order")),
        errors: [401, 404, 409],
      }),
    },
    "/orders/{id}/cancel": {
      post: op("Orders", "Cancel PENDING order, stock restored", {
        auth: true,
        params: [idParam],
        data: wrap(ref("Order")),
        errors: [401, 404, 409],
      }),
    },

    "/admin/orders": {
      get: op("Admin", "All orders (ADMIN)", {
        auth: true,
        params: orderListParams,
        data: listOf(ref("Order")),
        errors: [400, 401, 403],
      }),
    },
    "/admin/orders/{id}/pay": {
      patch: op("Admin", "Mark PENDING order as PAID (ADMIN)", {
        auth: true,
        params: [idParam],
        data: wrap(ref("Order")),
        errors: [401, 403, 404, 409],
      }),
    },
  },
};
