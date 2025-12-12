import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, ".env") });

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

console.log("🌱 Starting database seeding...");

// Очистка таблиц в правильном порядке (учитывая FK)
console.log("Clearing existing data...");
await connection.execute("SET FOREIGN_KEY_CHECKS = 0");
await connection.execute("TRUNCATE TABLE order_items");
await connection.execute("TRUNCATE TABLE orders");
await connection.execute("TRUNCATE TABLE dishes");
await connection.execute("TRUNCATE TABLE categories");
await connection.execute("TRUNCATE TABLE customers");
await connection.execute("TRUNCATE TABLE tables");
await connection.execute("TRUNCATE TABLE employees");
await connection.execute("SET FOREIGN_KEY_CHECKS = 1");

// Категории блюд
console.log("Seeding categories...");
await connection.execute(`
  INSERT INTO categories (category_name, description) VALUES
  ('Горячие блюда', 'Основные горячие блюда'),
  ('Холодные закуски', 'Салаты и холодные закуски'),
  ('Супы', 'Первые блюда'),
  ('Напитки', 'Горячие и холодные напитки'),
  ('Десерты', 'Сладкие блюда и выпечка')
`);

// Блюда (цены в копейках: 1000 = 10.00)
console.log("Seeding dishes...");
await connection.execute(`
  INSERT INTO dishes (dish_name, category_id, price, description, is_available) VALUES
  ('Стейк из говядины', 1, 2500, 'Сочный стейк средней прожарки', 1),
  ('Куриное филе гриль', 1, 1500, 'Филе курицы на гриле с овощами', 1),
  ('Паста Карбонара', 1, 1200, 'Классическая итальянская паста', 1),
  ('Цезарь с курицей', 2, 800, 'Салат Цезарь с куриным филе', 1),
  ('Греческий салат', 2, 600, 'Свежие овощи с сыром фета', 1),
  ('Борщ украинский', 3, 500, 'Традиционный борщ со сметаной', 1),
  ('Солянка мясная', 3, 600, 'Сборная мясная солянка', 1),
  ('Эспрессо', 4, 200, 'Крепкий итальянский кофе', 1),
  ('Капучино', 4, 300, 'Кофе с молочной пенкой', 1),
  ('Сок апельсиновый', 4, 250, 'Свежевыжатый апельсиновый сок', 1),
  ('Тирамису', 5, 450, 'Классический итальянский десерт', 1),
  ('Чизкейк', 5, 400, 'Нежный чизкейк с ягодами', 1)
`);

// Клиенты
console.log("Seeding customers...");
await connection.execute(`
  INSERT INTO customers (full_name, phone, email) VALUES
  ('Иванов Иван Иванович', '+77011234567', 'ivanov@example.com'),
  ('Петрова Мария Сергеевна', '+77011234568', 'petrova@example.com'),
  ('Сидоров Петр Алексеевич', '+77011234569', 'sidorov@example.com'),
  ('Козлова Анна Дмитриевна', '+77011234570', 'kozlova@example.com'),
  ('Смирнов Алексей Викторович', '+77011234571', 'smirnov@example.com')
`);

// Столы
console.log("Seeding tables...");
await connection.execute(`
  INSERT INTO tables (table_number, capacity, status) VALUES
  (1, 2, 'free'),
  (2, 4, 'free'),
  (3, 2, 'free'),
  (4, 6, 'free'),
  (5, 4, 'free'),
  (6, 2, 'occupied'),
  (7, 4, 'reserved'),
  (8, 8, 'free')
`);

// Сотрудники
console.log("Seeding employees...");
await connection.execute(`
  INSERT INTO employees (full_name, position, phone) VALUES
  ('Алексеева Ольга Петровна', 'Официант', '+77021234567'),
  ('Николаев Дмитрий Иванович', 'Официант', '+77021234568'),
  ('Васильева Елена Сергеевна', 'Старший официант', '+77021234569'),
  ('Морозов Андрей Викторович', 'Бармен', '+77021234570')
`);

// Заказы
console.log("Seeding orders...");
await connection.execute(`
  INSERT INTO orders (customer_id, table_id, employee_id, order_date, status, total_amount, payment_method, comment) VALUES
  (1, 1, 1, NOW() - INTERVAL 2 HOUR, 'paid', 3200, 'card', 'Без лука'),
  (2, 2, 2, NOW() - INTERVAL 1 HOUR, 'served', 2100, 'cash', NULL),
  (3, 6, 1, NOW() - INTERVAL 30 MINUTE, 'preparing', 1800, NULL, 'Средняя прожарка'),
  (4, 7, 3, NOW() - INTERVAL 15 MINUTE, 'pending', 1500, NULL, NULL),
  (5, 4, 2, NOW() - INTERVAL 3 HOUR, 'paid', 4500, 'online', 'Праздничный заказ')
`);

// Позиции заказов
console.log("Seeding order items...");
await connection.execute(`
  INSERT INTO order_items (order_id, dish_id, quantity, price_at_order) VALUES
  (1, 1, 1, 2500),
  (1, 8, 2, 200),
  (1, 9, 1, 300),
  (2, 3, 1, 1200),
  (2, 4, 1, 800),
  (2, 10, 1, 250),
  (3, 2, 1, 1500),
  (3, 9, 1, 300),
  (4, 5, 2, 600),
  (4, 9, 1, 300),
  (5, 1, 2, 2500),
  (5, 6, 2, 500),
  (5, 11, 2, 450),
  (5, 12, 1, 400)
`);

console.log("✅ Database seeding completed successfully!");

await connection.end();
