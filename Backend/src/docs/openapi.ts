export const openapi = {
  openapi: "3.0.3",
  info: {
    title: "GlowBag API",
    version: "1.0.0",
    description: "E-commerce backend: auth, catalog, cart, wishlist, orders",
  },
  servers: [{ url: "/" }],
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
    schemas: {
      Address: {
        type: "object",
        required: ["fullName", "line1", "city", "postalCode", "country"],
        properties: {
          fullName: { type: "string", example: "Test User" },
          line1: { type: "string", example: "Main St 1" },
          city: { type: "string", example: "Baku" },
          postalCode: { type: "string", example: "1000" },
          country: { type: "string", example: "AZ" },
        },
      },
      Order: {
        type: "object",
        properties: {
          id: { type: "integer" },
          status: { type: "string", enum: ["PENDING", "PAID", "CANCELLED"] },
          subtotalCents: { type: "integer" },
          shippingCents: { type: "integer" },
          totalCents: { type: "integer" },
          items: { type: "array", items: { type: "object" } },
        },
      },
      Error: {
        type: "object",
        properties: {
          error: {
            type: "object",
            properties: {
              code: { type: "string" },
              message: { type: "string" },
            },
          },
        },
      },
    },
  },
  security: [{ bearerAuth: [] }],
  paths: {
    "/auth/register": {
      post: {
        tags: ["Auth"],
        security: [],
        summary: "Register a new user",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "firstName", "lastName", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  firstName: { type: "string" },
                  lastName: { type: "string" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Created" }, "409": { description: "Email already used" } },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        security: [],
        summary: "Login and get a JWT",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", format: "email" },
                  password: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "200": { description: "OK, returns data.token" }, "401": { description: "Invalid credentials" } },
      },
    },
    "/orders": {
      post: {
        tags: ["Orders"],
        summary: "Create an order from the cart",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["shippingAddress"],
                properties: { shippingAddress: { $ref: "#/components/schemas/Address" } },
              },
            },
          },
        },
        responses: {
          "201": { description: "Order created" },
          "400": { description: "Empty cart or validation error" },
          "409": { description: "Not enough stock" },
        },
      },
      get: {
        tags: ["Orders"],
        summary: "List my orders",
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", default: 10, maximum: 50 } },
          { name: "status", in: "query", schema: { type: "string", enum: ["PENDING", "PAID", "CANCELLED"] } },
        ],
        responses: { "200": { description: "Paginated orders" } },
      },
    },
    "/orders/{id}": {
      get: {
        tags: ["Orders"],
        summary: "Get one of my orders",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          "200": { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/Order" } } } },
          "404": { description: "Not found" },
        },
      },
    },
    "/orders/{id}/pay": {
      post: {
        tags: ["Orders"],
        summary: "Pay a PENDING order",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Paid" }, "404": { description: "Not found" }, "409": { description: "Invalid status" } },
      },
    },
    "/orders/{id}/cancel": {
      post: {
        tags: ["Orders"],
        summary: "Cancel a PENDING order and restore stock",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { "200": { description: "Cancelled" }, "404": { description: "Not found" }, "409": { description: "Invalid status" } },
      },
    },
  },
};