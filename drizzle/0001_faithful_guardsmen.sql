CREATE TABLE `categories` (
	`category_id` int AUTO_INCREMENT NOT NULL,
	`category_name` varchar(50) NOT NULL,
	`description` text,
	CONSTRAINT `categories_category_id` PRIMARY KEY(`category_id`),
	CONSTRAINT `categories_category_name_unique` UNIQUE(`category_name`)
);
--> statement-breakpoint
CREATE TABLE `customers` (
	`customer_id` int AUTO_INCREMENT NOT NULL,
	`full_name` varchar(100) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`email` varchar(100),
	`registration_date` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `customers_customer_id` PRIMARY KEY(`customer_id`),
	CONSTRAINT `customers_phone_unique` UNIQUE(`phone`),
	CONSTRAINT `customers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `dishes` (
	`dish_id` int AUTO_INCREMENT NOT NULL,
	`dish_name` varchar(100) NOT NULL,
	`category_id` int NOT NULL,
	`price` int NOT NULL,
	`description` text,
	`is_available` boolean NOT NULL DEFAULT true,
	CONSTRAINT `dishes_dish_id` PRIMARY KEY(`dish_id`)
);
--> statement-breakpoint
CREATE TABLE `employees` (
	`employee_id` int AUTO_INCREMENT NOT NULL,
	`full_name` varchar(100) NOT NULL,
	`position` varchar(50) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`hire_date` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `employees_employee_id` PRIMARY KEY(`employee_id`),
	CONSTRAINT `employees_phone_unique` UNIQUE(`phone`)
);
--> statement-breakpoint
CREATE TABLE `order_items` (
	`item_id` int AUTO_INCREMENT NOT NULL,
	`order_id` int NOT NULL,
	`dish_id` int NOT NULL,
	`quantity` int NOT NULL,
	`price_at_order` int NOT NULL,
	CONSTRAINT `order_items_item_id` PRIMARY KEY(`item_id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`order_id` int AUTO_INCREMENT NOT NULL,
	`customer_id` int,
	`table_id` int,
	`employee_id` int,
	`order_date` timestamp NOT NULL DEFAULT (now()),
	`status` enum('pending','preparing','ready','served','paid','cancelled') NOT NULL DEFAULT 'pending',
	`total_amount` int NOT NULL DEFAULT 0,
	`payment_method` enum('cash','card','online'),
	`comment` text,
	CONSTRAINT `orders_order_id` PRIMARY KEY(`order_id`)
);
--> statement-breakpoint
CREATE TABLE `tables` (
	`table_id` int AUTO_INCREMENT NOT NULL,
	`table_number` int NOT NULL,
	`capacity` int NOT NULL,
	`status` enum('free','occupied','reserved') NOT NULL DEFAULT 'free',
	CONSTRAINT `tables_table_id` PRIMARY KEY(`table_id`),
	CONSTRAINT `tables_table_number_unique` UNIQUE(`table_number`)
);
--> statement-breakpoint
ALTER TABLE `dishes` ADD CONSTRAINT `dishes_category_id_categories_category_id_fk` FOREIGN KEY (`category_id`) REFERENCES `categories`(`category_id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_order_id_orders_order_id_fk` FOREIGN KEY (`order_id`) REFERENCES `orders`(`order_id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `order_items` ADD CONSTRAINT `order_items_dish_id_dishes_dish_id_fk` FOREIGN KEY (`dish_id`) REFERENCES `dishes`(`dish_id`) ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_customer_id_customers_customer_id_fk` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`customer_id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_table_id_tables_table_id_fk` FOREIGN KEY (`table_id`) REFERENCES `tables`(`table_id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `orders` ADD CONSTRAINT `orders_employee_id_employees_employee_id_fk` FOREIGN KEY (`employee_id`) REFERENCES `employees`(`employee_id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `idx_categories_name` ON `categories` (`category_name`);--> statement-breakpoint
CREATE INDEX `idx_customers_phone` ON `customers` (`phone`);--> statement-breakpoint
CREATE INDEX `idx_customers_email` ON `customers` (`email`);--> statement-breakpoint
CREATE INDEX `idx_dishes_category` ON `dishes` (`category_id`);--> statement-breakpoint
CREATE INDEX `idx_dishes_available` ON `dishes` (`is_available`);--> statement-breakpoint
CREATE INDEX `idx_employees_position` ON `employees` (`position`);--> statement-breakpoint
CREATE INDEX `idx_order_items_order` ON `order_items` (`order_id`);--> statement-breakpoint
CREATE INDEX `idx_order_items_dish` ON `order_items` (`dish_id`);--> statement-breakpoint
CREATE INDEX `idx_orders_customer` ON `orders` (`customer_id`);--> statement-breakpoint
CREATE INDEX `idx_orders_date` ON `orders` (`order_date`);--> statement-breakpoint
CREATE INDEX `idx_orders_status` ON `orders` (`status`);--> statement-breakpoint
CREATE INDEX `idx_tables_status` ON `tables` (`status`);