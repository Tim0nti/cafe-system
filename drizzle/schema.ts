import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, decimal, boolean, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Customers table - информация о клиентах кафе
 */
export const customers = mysqlTable("customers", {
  customerId: int("customer_id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  email: varchar("email", { length: 100 }).unique(),
  registrationDate: timestamp("registration_date").defaultNow().notNull(),
}, (table) => ({
  phoneIdx: index("idx_customers_phone").on(table.phone),
  emailIdx: index("idx_customers_email").on(table.email),
}));

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

/**
 * Categories table - категории блюд
 */
export const categories = mysqlTable("categories", {
  categoryId: int("category_id").autoincrement().primaryKey(),
  categoryName: varchar("category_name", { length: 50 }).notNull().unique(),
  description: text("description"),
}, (table) => ({
  nameIdx: index("idx_categories_name").on(table.categoryName),
}));

export type Category = typeof categories.$inferSelect;
export type InsertCategory = typeof categories.$inferInsert;

/**
 * Dishes table - блюда меню
 */
export const dishes = mysqlTable("dishes", {
  dishId: int("dish_id").autoincrement().primaryKey(),
  dishName: varchar("dish_name", { length: 100 }).notNull(),
  categoryId: int("category_id").notNull().references(() => categories.categoryId, { onDelete: "restrict" }),
  price: int("price").notNull(), // Цена в копейках/центах для избежания проблем с decimal
  description: text("description"),
  isAvailable: boolean("is_available").default(true).notNull(),
}, (table) => ({
  categoryIdx: index("idx_dishes_category").on(table.categoryId),
  availableIdx: index("idx_dishes_available").on(table.isAvailable),
}));

export type Dish = typeof dishes.$inferSelect;
export type InsertDish = typeof dishes.$inferInsert;

/**
 * Tables table - столы в кафе
 */
export const tables = mysqlTable("tables", {
  tableId: int("table_id").autoincrement().primaryKey(),
  tableNumber: int("table_number").notNull().unique(),
  capacity: int("capacity").notNull(),
  status: mysqlEnum("status", ["free", "occupied", "reserved"]).default("free").notNull(),
}, (table) => ({
  statusIdx: index("idx_tables_status").on(table.status),
}));

export type Table = typeof tables.$inferSelect;
export type InsertTable = typeof tables.$inferInsert;

/**
 * Employees table - сотрудники кафе
 */
export const employees = mysqlTable("employees", {
  employeeId: int("employee_id").autoincrement().primaryKey(),
  fullName: varchar("full_name", { length: 100 }).notNull(),
  position: varchar("position", { length: 50 }).notNull(),
  phone: varchar("phone", { length: 20 }).notNull().unique(),
  hireDate: timestamp("hire_date").defaultNow().notNull(),
}, (table) => ({
  positionIdx: index("idx_employees_position").on(table.position),
}));

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = typeof employees.$inferInsert;

/**
 * Orders table - заказы клиентов
 */
export const orders = mysqlTable("orders", {
  orderId: int("order_id").autoincrement().primaryKey(),
  customerId: int("customer_id").references(() => customers.customerId, { onDelete: "set null" }),
  tableId: int("table_id").references(() => tables.tableId, { onDelete: "set null" }),
  employeeId: int("employee_id").references(() => employees.employeeId, { onDelete: "set null" }),
  orderDate: timestamp("order_date").defaultNow().notNull(),
  status: mysqlEnum("status", ["pending", "preparing", "ready", "served", "paid", "cancelled"]).default("pending").notNull(),
  totalAmount: int("total_amount").default(0).notNull(), // Сумма в копейках/центах
  paymentMethod: mysqlEnum("payment_method", ["cash", "card", "online"]),
  comment: text("comment"),
}, (table) => ({
  customerIdx: index("idx_orders_customer").on(table.customerId),
  dateIdx: index("idx_orders_date").on(table.orderDate),
  statusIdx: index("idx_orders_status").on(table.status),
}));

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

/**
 * OrderItems table - позиции заказа
 */
export const orderItems = mysqlTable("order_items", {
  itemId: int("item_id").autoincrement().primaryKey(),
  orderId: int("order_id").notNull().references(() => orders.orderId, { onDelete: "cascade" }),
  dishId: int("dish_id").notNull().references(() => dishes.dishId, { onDelete: "restrict" }),
  quantity: int("quantity").notNull(),
  priceAtOrder: int("price_at_order").notNull(), // Цена в копейках/центах на момент заказа
}, (table) => ({
  orderIdx: index("idx_order_items_order").on(table.orderId),
  dishIdx: index("idx_order_items_dish").on(table.dishId),
}));

export type OrderItem = typeof orderItems.$inferSelect;
export type InsertOrderItem = typeof orderItems.$inferInsert;
