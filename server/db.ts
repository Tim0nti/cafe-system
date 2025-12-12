import { eq, desc, and, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  customers, categories, dishes, tables, employees, orders, orderItems,
  type Customer, type Category, type Dish, type Table, type Employee, type Order, type OrderItem,
  type InsertCustomer, type InsertCategory, type InsertDish, type InsertTable, 
  type InsertEmployee, type InsertOrder, type InsertOrderItem
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ CUSTOMERS ============
export async function getAllCustomers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(customers).orderBy(desc(customers.registrationDate));
}

export async function getCustomerById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(customers).where(eq(customers.customerId, id)).limit(1);
  return result[0];
}

export async function createCustomer(data: InsertCustomer) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(customers).values(data);
  return result;
}

export async function updateCustomer(id: number, data: Partial<InsertCustomer>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(customers).set(data).where(eq(customers.customerId, id));
}

export async function deleteCustomer(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(customers).where(eq(customers.customerId, id));
}

// ============ CATEGORIES ============
export async function getAllCategories() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(categories);
}

export async function getCategoryById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(categories).where(eq(categories.categoryId, id)).limit(1);
  return result[0];
}

export async function createCategory(data: InsertCategory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(categories).values(data);
  return result;
}

export async function updateCategory(id: number, data: Partial<InsertCategory>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(categories).set(data).where(eq(categories.categoryId, id));
}

export async function deleteCategory(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(categories).where(eq(categories.categoryId, id));
}

// ============ DISHES ============
export async function getAllDishes() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dishes);
}

export async function getDishById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(dishes).where(eq(dishes.dishId, id)).limit(1);
  return result[0];
}

export async function getDishesByCategory(categoryId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(dishes).where(eq(dishes.categoryId, categoryId));
}

export async function createDish(data: InsertDish) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(dishes).values(data);
  return result;
}

export async function updateDish(id: number, data: Partial<InsertDish>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(dishes).set(data).where(eq(dishes.dishId, id));
}

export async function deleteDish(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(dishes).where(eq(dishes.dishId, id));
}

// ============ TABLES ============
export async function getAllTables() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tables);
}

export async function getTableById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(tables).where(eq(tables.tableId, id)).limit(1);
  return result[0];
}

export async function createTable(data: InsertTable) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(tables).values(data);
  return result;
}

export async function updateTable(id: number, data: Partial<InsertTable>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(tables).set(data).where(eq(tables.tableId, id));
}

export async function deleteTable(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(tables).where(eq(tables.tableId, id));
}

// ============ EMPLOYEES ============
export async function getAllEmployees() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(employees).orderBy(desc(employees.hireDate));
}

export async function getEmployeeById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(employees).where(eq(employees.employeeId, id)).limit(1);
  return result[0];
}

export async function createEmployee(data: InsertEmployee) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(employees).values(data);
  return result;
}

export async function updateEmployee(id: number, data: Partial<InsertEmployee>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(employees).set(data).where(eq(employees.employeeId, id));
}

export async function deleteEmployee(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(employees).where(eq(employees.employeeId, id));
}

// ============ ORDERS ============
export async function getAllOrders() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).orderBy(desc(orders.orderDate));
}

export async function getOrderById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(orders).where(eq(orders.orderId, id)).limit(1);
  return result[0];
}

export async function getOrdersByCustomer(customerId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orders).where(eq(orders.customerId, customerId)).orderBy(desc(orders.orderDate));
}

export async function createOrder(data: InsertOrder) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orders).values(data);
  return result;
}

export async function updateOrder(id: number, data: Partial<InsertOrder>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orders).set(data).where(eq(orders.orderId, id));
}

export async function deleteOrder(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orders).where(eq(orders.orderId, id));
}

// ============ ORDER ITEMS ============
export async function getOrderItems(orderId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(orderItems).where(eq(orderItems.orderId, orderId));
}

export async function createOrderItem(data: InsertOrderItem) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(orderItems).values(data);
  return result;
}

export async function updateOrderItem(id: number, data: Partial<InsertOrderItem>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(orderItems).set(data).where(eq(orderItems.itemId, id));
}

export async function deleteOrderItem(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(orderItems).where(eq(orderItems.itemId, id));
}

// ============ ANALYTICS ============
export async function getOrdersWithDetails() {
  const db = await getDb();
  if (!db) return [];
  
  // Сложный JOIN запрос для получения полной информации о заказах
  const result = await db
    .select({
      orderId: orders.orderId,
      orderDate: orders.orderDate,
      status: orders.status,
      totalAmount: orders.totalAmount,
      paymentMethod: orders.paymentMethod,
      customerName: customers.fullName,
      customerPhone: customers.phone,
      tableNumber: tables.tableNumber,
      employeeName: employees.fullName,
    })
    .from(orders)
    .leftJoin(customers, eq(orders.customerId, customers.customerId))
    .leftJoin(tables, eq(orders.tableId, tables.tableId))
    .leftJoin(employees, eq(orders.employeeId, employees.employeeId))
    .orderBy(desc(orders.orderDate));
  
  return result;
}

export async function getDishesWithCategories() {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      dishId: dishes.dishId,
      dishName: dishes.dishName,
      price: dishes.price,
      description: dishes.description,
      isAvailable: dishes.isAvailable,
      categoryName: categories.categoryName,
    })
    .from(dishes)
    .leftJoin(categories, eq(dishes.categoryId, categories.categoryId));
  
  return result;
}

export async function getPopularDishes(limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select({
      dishId: dishes.dishId,
      dishName: dishes.dishName,
      categoryName: categories.categoryName,
      totalOrders: sql<number>`COUNT(${orderItems.itemId})`,
      totalQuantity: sql<number>`SUM(${orderItems.quantity})`,
    })
    .from(orderItems)
    .leftJoin(dishes, eq(orderItems.dishId, dishes.dishId))
    .leftJoin(categories, eq(dishes.categoryId, categories.categoryId))
    .groupBy(dishes.dishId, dishes.dishName, categories.categoryName)
    .orderBy(desc(sql`SUM(${orderItems.quantity})`))
    .limit(limit);
  
  return result;
}

export async function getSalesByPeriod(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  
  // Используем сырой SQL для корректной работы с GROUP BY
  const result = await db.execute<{
    date: string;
    totalOrders: number;
    totalRevenue: number;
  }>(sql`
    SELECT 
      DATE(order_date) as date,
      COUNT(order_id) as totalOrders,
      SUM(total_amount) as totalRevenue
    FROM orders
    WHERE order_date >= ${startDate} AND order_date <= ${endDate}
    GROUP BY DATE(order_date)
    ORDER BY DATE(order_date)
  `);
  
  return result[0] as any;
}
