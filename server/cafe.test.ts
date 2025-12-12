import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createTestContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return ctx;
}

describe("Cafe Order System Tests", () => {
  const ctx = createTestContext();
  const caller = appRouter.createCaller(ctx);

  describe("Categories", () => {
    it("should list all categories", async () => {
      const categories = await caller.categories.list();
      expect(categories).toBeDefined();
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
    });

    it("should get category by id", async () => {
      const category = await caller.categories.getById({ id: 1 });
      expect(category).toBeDefined();
      expect(category?.categoryId).toBe(1);
    });
  });

  describe("Dishes", () => {
    it("should list all dishes", async () => {
      const dishes = await caller.dishes.list();
      expect(dishes).toBeDefined();
      expect(Array.isArray(dishes)).toBe(true);
      expect(dishes.length).toBeGreaterThan(0);
    });

    it("should list dishes with categories", async () => {
      const dishes = await caller.dishes.listWithCategories();
      expect(dishes).toBeDefined();
      expect(Array.isArray(dishes)).toBe(true);
      if (dishes.length > 0) {
        expect(dishes[0]).toHaveProperty("categoryName");
      }
    });

    it("should get dish by id", async () => {
      const dish = await caller.dishes.getById({ id: 1 });
      expect(dish).toBeDefined();
      expect(dish?.dishId).toBe(1);
    });

    it("should get dishes by category", async () => {
      const dishes = await caller.dishes.getByCategory({ categoryId: 1 });
      expect(dishes).toBeDefined();
      expect(Array.isArray(dishes)).toBe(true);
    });
  });

  describe("Customers", () => {
    it("should list all customers", async () => {
      const customers = await caller.customers.list();
      expect(customers).toBeDefined();
      expect(Array.isArray(customers)).toBe(true);
      expect(customers.length).toBeGreaterThan(0);
    });

    it("should get customer by id", async () => {
      const customer = await caller.customers.getById({ id: 1 });
      expect(customer).toBeDefined();
      expect(customer?.customerId).toBe(1);
      expect(customer?.fullName).toBeDefined();
    });
  });

  describe("Tables", () => {
    it("should list all tables", async () => {
      const tables = await caller.tables.list();
      expect(tables).toBeDefined();
      expect(Array.isArray(tables)).toBe(true);
      expect(tables.length).toBeGreaterThan(0);
    });

    it("should get table by id", async () => {
      const table = await caller.tables.getById({ id: 1 });
      expect(table).toBeDefined();
      expect(table?.tableId).toBe(1);
      expect(table?.status).toMatch(/free|occupied|reserved/);
    });
  });

  describe("Employees", () => {
    it("should list all employees", async () => {
      const employees = await caller.employees.list();
      expect(employees).toBeDefined();
      expect(Array.isArray(employees)).toBe(true);
      expect(employees.length).toBeGreaterThan(0);
    });

    it("should get employee by id", async () => {
      const employee = await caller.employees.getById({ id: 1 });
      expect(employee).toBeDefined();
      expect(employee?.employeeId).toBe(1);
      expect(employee?.fullName).toBeDefined();
      expect(employee?.position).toBeDefined();
    });
  });

  describe("Orders", () => {
    it("should list all orders", async () => {
      const orders = await caller.orders.list();
      expect(orders).toBeDefined();
      expect(Array.isArray(orders)).toBe(true);
      expect(orders.length).toBeGreaterThan(0);
    });

    it("should list orders with details", async () => {
      const orders = await caller.orders.listWithDetails();
      expect(orders).toBeDefined();
      expect(Array.isArray(orders)).toBe(true);
      if (orders.length > 0) {
        expect(orders[0]).toHaveProperty("orderId");
        expect(orders[0]).toHaveProperty("orderDate");
        expect(orders[0]).toHaveProperty("status");
      }
    });

    it("should get order by id", async () => {
      const order = await caller.orders.getById({ id: 1 });
      expect(order).toBeDefined();
      expect(order?.orderId).toBe(1);
      expect(order?.status).toMatch(/pending|preparing|ready|served|paid|cancelled/);
    });

    it("should get orders by customer", async () => {
      const orders = await caller.orders.getByCustomer({ customerId: 1 });
      expect(orders).toBeDefined();
      expect(Array.isArray(orders)).toBe(true);
    });
  });

  describe("Order Items", () => {
    it("should get order items by order id", async () => {
      const items = await caller.orderItems.getByOrder({ orderId: 1 });
      expect(items).toBeDefined();
      expect(Array.isArray(items)).toBe(true);
      if (items.length > 0) {
        expect(items[0]).toHaveProperty("itemId");
        expect(items[0]).toHaveProperty("orderId");
        expect(items[0]).toHaveProperty("dishId");
        expect(items[0]).toHaveProperty("quantity");
        expect(items[0]).toHaveProperty("priceAtOrder");
      }
    });
  });

  describe("Analytics", () => {
    it("should get popular dishes", async () => {
      const dishes = await caller.analytics.popularDishes({ limit: 5 });
      expect(dishes).toBeDefined();
      expect(Array.isArray(dishes)).toBe(true);
      if (dishes.length > 0) {
        expect(dishes[0]).toHaveProperty("dishName");
        expect(dishes[0]).toHaveProperty("totalQuantity");
      }
    });

    it("should get sales by period", async () => {
      const startDate = new Date("2024-01-01");
      const endDate = new Date();
      const sales = await caller.analytics.salesByPeriod({ startDate, endDate });
      expect(sales).toBeDefined();
      expect(Array.isArray(sales)).toBe(true);
    });
  });

  describe("CRUD Operations", () => {
    it("should create, update and delete a category", async () => {
      // Create
      const createResult = await caller.categories.create({
        categoryName: "Test Category",
        description: "Test Description",
      });
      expect(createResult).toBeDefined();

      // Get all to find the created one
      const categories = await caller.categories.list();
      const created = categories.find(c => c.categoryName === "Test Category");
      expect(created).toBeDefined();

      if (created) {
        // Update
        const updateResult = await caller.categories.update({
          id: created.categoryId,
          categoryName: "Updated Category",
        });
        expect(updateResult.success).toBe(true);

        // Verify update
        const updated = await caller.categories.getById({ id: created.categoryId });
        expect(updated?.categoryName).toBe("Updated Category");

        // Delete
        const deleteResult = await caller.categories.delete({ id: created.categoryId });
        expect(deleteResult.success).toBe(true);
      }
    });

    it("should create, update and delete a customer", async () => {
      // Create
      const createResult = await caller.customers.create({
        fullName: "Test Customer",
        phone: "+77777777777",
        email: "test@test.com",
      });
      expect(createResult).toBeDefined();

      // Get all to find the created one
      const customers = await caller.customers.list();
      const created = customers.find(c => c.phone === "+77777777777");
      expect(created).toBeDefined();

      if (created) {
        // Update
        const updateResult = await caller.customers.update({
          id: created.customerId,
          fullName: "Updated Customer",
        });
        expect(updateResult.success).toBe(true);

        // Delete
        const deleteResult = await caller.customers.delete({ id: created.customerId });
        expect(deleteResult.success).toBe(true);
      }
    });
  });

  describe("Data Integrity", () => {
    it("should validate dish prices are positive", async () => {
      const dishes = await caller.dishes.list();
      dishes.forEach(dish => {
        expect(dish.price).toBeGreaterThan(0);
      });
    });

    it("should validate table capacity is positive", async () => {
      const tables = await caller.tables.list();
      tables.forEach(table => {
        expect(table.capacity).toBeGreaterThan(0);
      });
    });

    it("should validate order total amounts are non-negative", async () => {
      const orders = await caller.orders.list();
      orders.forEach(order => {
        expect(order.totalAmount).toBeGreaterThanOrEqual(0);
      });
    });
  });
});
