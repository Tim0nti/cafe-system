import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  // Customers
  customers: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCustomers();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCustomerById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        phone: z.string().min(1),
        email: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCustomer(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        fullName: z.string().min(1).optional(),
        phone: z.string().min(1).optional(),
        email: z.string().email().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCustomer(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCustomer(input.id);
        return { success: true };
      }),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(async () => {
      return await db.getAllCategories();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getCategoryById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        categoryName: z.string().min(1),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createCategory(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        categoryName: z.string().min(1).optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateCategory(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteCategory(input.id);
        return { success: true };
      }),
  }),

  // Dishes
  dishes: router({
    list: publicProcedure.query(async () => {
      return await db.getAllDishes();
    }),
    
    listWithCategories: publicProcedure.query(async () => {
      return await db.getDishesWithCategories();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getDishById(input.id);
      }),
    
    getByCategory: publicProcedure
      .input(z.object({ categoryId: z.number() }))
      .query(async ({ input }) => {
        return await db.getDishesByCategory(input.categoryId);
      }),
    
    create: publicProcedure
      .input(z.object({
        dishName: z.string().min(1),
        categoryId: z.number(),
        price: z.number().positive(),
        description: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createDish(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        dishName: z.string().min(1).optional(),
        categoryId: z.number().optional(),
        price: z.number().positive().optional(),
        description: z.string().optional(),
        isAvailable: z.boolean().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateDish(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteDish(input.id);
        return { success: true };
      }),
  }),

  // Tables
  tables: router({
    list: publicProcedure.query(async () => {
      return await db.getAllTables();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getTableById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        tableNumber: z.number().positive(),
        capacity: z.number().positive(),
        status: z.enum(["free", "occupied", "reserved"]).optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createTable(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        tableNumber: z.number().positive().optional(),
        capacity: z.number().positive().optional(),
        status: z.enum(["free", "occupied", "reserved"]).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateTable(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteTable(input.id);
        return { success: true };
      }),
  }),

  // Employees
  employees: router({
    list: publicProcedure.query(async () => {
      return await db.getAllEmployees();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getEmployeeById(input.id);
      }),
    
    create: publicProcedure
      .input(z.object({
        fullName: z.string().min(1),
        position: z.string().min(1),
        phone: z.string().min(1),
      }))
      .mutation(async ({ input }) => {
        return await db.createEmployee(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        fullName: z.string().min(1).optional(),
        position: z.string().min(1).optional(),
        phone: z.string().min(1).optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateEmployee(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteEmployee(input.id);
        return { success: true };
      }),
  }),

  // Orders
  orders: router({
    list: publicProcedure.query(async () => {
      return await db.getAllOrders();
    }),
    
    listWithDetails: publicProcedure.query(async () => {
      return await db.getOrdersWithDetails();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getOrderById(input.id);
      }),
    
    getByCustomer: publicProcedure
      .input(z.object({ customerId: z.number() }))
      .query(async ({ input }) => {
        return await db.getOrdersByCustomer(input.customerId);
      }),
    
    create: publicProcedure
      .input(z.object({
        customerId: z.number().optional(),
        tableId: z.number().optional(),
        employeeId: z.number().optional(),
        status: z.enum(["pending", "preparing", "ready", "served", "paid", "cancelled"]).optional(),
        totalAmount: z.number().optional(),
        paymentMethod: z.enum(["cash", "card", "online"]).optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createOrder(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        customerId: z.number().optional(),
        tableId: z.number().optional(),
        employeeId: z.number().optional(),
        status: z.enum(["pending", "preparing", "ready", "served", "paid", "cancelled"]).optional(),
        totalAmount: z.number().optional(),
        paymentMethod: z.enum(["cash", "card", "online"]).optional(),
        comment: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateOrder(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOrder(input.id);
        return { success: true };
      }),
  }),

  // Order Items
  orderItems: router({
    getByOrder: publicProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ input }) => {
        return await db.getOrderItems(input.orderId);
      }),
    
    create: publicProcedure
      .input(z.object({
        orderId: z.number(),
        dishId: z.number(),
        quantity: z.number().positive(),
        priceAtOrder: z.number().positive(),
      }))
      .mutation(async ({ input }) => {
        return await db.createOrderItem(input);
      }),
    
    update: publicProcedure
      .input(z.object({
        id: z.number(),
        quantity: z.number().positive().optional(),
        priceAtOrder: z.number().positive().optional(),
      }))
      .mutation(async ({ input }) => {
        const { id, ...data } = input;
        await db.updateOrderItem(id, data);
        return { success: true };
      }),
    
    delete: publicProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteOrderItem(input.id);
        return { success: true };
      }),
  }),

  // Analytics
  analytics: router({
    popularDishes: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return await db.getPopularDishes(input.limit || 10);
      }),
    
    salesByPeriod: publicProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        return await db.getSalesByPeriod(input.startDate, input.endDate);
      }),
  }),
});

export type AppRouter = typeof appRouter;
