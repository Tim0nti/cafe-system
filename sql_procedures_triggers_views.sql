-- ============================================
-- ПРЕДСТАВЛЕНИЯ (VIEWS)
-- ============================================

-- Представление: Полная информация о заказах
CREATE OR REPLACE VIEW v_orders_full AS
SELECT 
    o.order_id,
    o.order_date,
    o.status,
    o.total_amount,
    o.payment_method,
    o.comment,
    c.full_name AS customer_name,
    c.phone AS customer_phone,
    c.email AS customer_email,
    t.table_number,
    t.capacity AS table_capacity,
    e.full_name AS employee_name,
    e.position AS employee_position
FROM orders o
LEFT JOIN customers c ON o.customer_id = c.customer_id
LEFT JOIN tables t ON o.table_id = t.table_id
LEFT JOIN employees e ON o.employee_id = e.employee_id;

-- Представление: Блюда с категориями
CREATE OR REPLACE VIEW v_dishes_with_categories AS
SELECT 
    d.dish_id,
    d.dish_name,
    d.price,
    d.description,
    d.is_available,
    c.category_name,
    c.description AS category_description
FROM dishes d
LEFT JOIN categories c ON d.category_id = c.category_id;

-- Представление: Детали заказов с блюдами
CREATE OR REPLACE VIEW v_order_details AS
SELECT 
    oi.item_id,
    oi.order_id,
    oi.quantity,
    oi.price_at_order,
    (oi.quantity * oi.price_at_order) AS item_total,
    d.dish_name,
    d.description AS dish_description,
    c.category_name,
    o.order_date,
    o.status AS order_status
FROM order_items oi
JOIN dishes d ON oi.dish_id = d.dish_id
JOIN categories c ON d.category_id = c.category_id
JOIN orders o ON oi.order_id = o.order_id;

-- Представление: Статистика по блюдам
CREATE OR REPLACE VIEW v_dish_statistics AS
SELECT 
    d.dish_id,
    d.dish_name,
    c.category_name,
    d.price AS current_price,
    COUNT(oi.item_id) AS times_ordered,
    COALESCE(SUM(oi.quantity), 0) AS total_quantity_sold,
    COALESCE(SUM(oi.quantity * oi.price_at_order), 0) AS total_revenue
FROM dishes d
LEFT JOIN categories c ON d.category_id = c.category_id
LEFT JOIN order_items oi ON d.dish_id = oi.dish_id
GROUP BY d.dish_id, d.dish_name, c.category_name, d.price;

-- Представление: Статистика по клиентам
CREATE OR REPLACE VIEW v_customer_statistics AS
SELECT 
    c.customer_id,
    c.full_name,
    c.phone,
    c.email,
    c.registration_date,
    COUNT(o.order_id) AS total_orders,
    COALESCE(SUM(o.total_amount), 0) AS total_spent,
    MAX(o.order_date) AS last_order_date
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
GROUP BY c.customer_id, c.full_name, c.phone, c.email, c.registration_date;

-- ============================================
-- ХРАНИМЫЕ ПРОЦЕДУРЫ (STORED PROCEDURES)
-- ============================================

-- Процедура: Расчет общей суммы заказа
DELIMITER //
CREATE PROCEDURE sp_calculate_order_total(IN p_order_id INT)
BEGIN
    DECLARE v_total INT;
    
    SELECT COALESCE(SUM(quantity * price_at_order), 0) INTO v_total
    FROM order_items
    WHERE order_id = p_order_id;
    
    UPDATE orders
    SET total_amount = v_total
    WHERE order_id = p_order_id;
END //
DELIMITER ;

-- Процедура: Создание нового заказа с позициями
DELIMITER //
CREATE PROCEDURE sp_create_order_with_items(
    IN p_customer_id INT,
    IN p_table_id INT,
    IN p_employee_id INT,
    IN p_comment TEXT,
    OUT p_order_id INT
)
BEGIN
    INSERT INTO orders (customer_id, table_id, employee_id, status, comment)
    VALUES (p_customer_id, p_table_id, p_employee_id, 'pending', p_comment);
    
    SET p_order_id = LAST_INSERT_ID();
    
    -- Обновить статус стола на "занят"
    IF p_table_id IS NOT NULL THEN
        UPDATE tables SET status = 'occupied' WHERE table_id = p_table_id;
    END IF;
END //
DELIMITER ;

-- Процедура: Добавление позиции в заказ
DELIMITER //
CREATE PROCEDURE sp_add_order_item(
    IN p_order_id INT,
    IN p_dish_id INT,
    IN p_quantity INT
)
BEGIN
    DECLARE v_price INT;
    
    -- Получить текущую цену блюда
    SELECT price INTO v_price FROM dishes WHERE dish_id = p_dish_id;
    
    -- Добавить позицию в заказ
    INSERT INTO order_items (order_id, dish_id, quantity, price_at_order)
    VALUES (p_order_id, p_dish_id, p_quantity, v_price);
    
    -- Пересчитать общую сумму заказа
    CALL sp_calculate_order_total(p_order_id);
END //
DELIMITER ;

-- Процедура: Завершение заказа
DELIMITER //
CREATE PROCEDURE sp_complete_order(
    IN p_order_id INT,
    IN p_payment_method VARCHAR(20)
)
BEGIN
    DECLARE v_table_id INT;
    
    -- Получить ID стола
    SELECT table_id INTO v_table_id FROM orders WHERE order_id = p_order_id;
    
    -- Обновить статус заказа
    UPDATE orders
    SET status = 'paid', payment_method = p_payment_method
    WHERE order_id = p_order_id;
    
    -- Освободить стол
    IF v_table_id IS NOT NULL THEN
        UPDATE tables SET status = 'free' WHERE table_id = v_table_id;
    END IF;
END //
DELIMITER ;

-- Процедура: Отмена заказа
DELIMITER //
CREATE PROCEDURE sp_cancel_order(IN p_order_id INT)
BEGIN
    DECLARE v_table_id INT;
    
    SELECT table_id INTO v_table_id FROM orders WHERE order_id = p_order_id;
    
    UPDATE orders SET status = 'cancelled' WHERE order_id = p_order_id;
    
    IF v_table_id IS NOT NULL THEN
        UPDATE tables SET status = 'free' WHERE table_id = v_table_id;
    END IF;
END //
DELIMITER ;

-- Процедура: Получить популярные блюда за период
DELIMITER //
CREATE PROCEDURE sp_get_popular_dishes(
    IN p_start_date DATETIME,
    IN p_end_date DATETIME,
    IN p_limit INT
)
BEGIN
    SELECT 
        d.dish_id,
        d.dish_name,
        c.category_name,
        COUNT(oi.item_id) AS order_count,
        SUM(oi.quantity) AS total_quantity,
        SUM(oi.quantity * oi.price_at_order) AS total_revenue
    FROM order_items oi
    JOIN dishes d ON oi.dish_id = d.dish_id
    JOIN categories c ON d.category_id = c.category_id
    JOIN orders o ON oi.order_id = o.order_id
    WHERE o.order_date BETWEEN p_start_date AND p_end_date
    GROUP BY d.dish_id, d.dish_name, c.category_name
    ORDER BY total_quantity DESC
    LIMIT p_limit;
END //
DELIMITER ;

-- Процедура: Получить выручку за период
DELIMITER //
CREATE PROCEDURE sp_get_revenue_by_period(
    IN p_start_date DATETIME,
    IN p_end_date DATETIME
)
BEGIN
    SELECT 
        DATE(order_date) AS sale_date,
        COUNT(order_id) AS total_orders,
        SUM(total_amount) AS total_revenue,
        AVG(total_amount) AS average_order_value
    FROM orders
    WHERE order_date BETWEEN p_start_date AND p_end_date
        AND status = 'paid'
    GROUP BY DATE(order_date)
    ORDER BY sale_date;
END //
DELIMITER ;

-- ============================================
-- ТРИГГЕРЫ (TRIGGERS)
-- ============================================

-- Триггер: Автоматический пересчет суммы заказа при добавлении позиции
DELIMITER //
CREATE TRIGGER tr_order_items_after_insert
AFTER INSERT ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price_at_order), 0)
        FROM order_items
        WHERE order_id = NEW.order_id
    )
    WHERE order_id = NEW.order_id;
END //
DELIMITER ;

-- Триггер: Автоматический пересчет суммы заказа при обновлении позиции
DELIMITER //
CREATE TRIGGER tr_order_items_after_update
AFTER UPDATE ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price_at_order), 0)
        FROM order_items
        WHERE order_id = NEW.order_id
    )
    WHERE order_id = NEW.order_id;
END //
DELIMITER ;

-- Триггер: Автоматический пересчет суммы заказа при удалении позиции
DELIMITER //
CREATE TRIGGER tr_order_items_after_delete
AFTER DELETE ON order_items
FOR EACH ROW
BEGIN
    UPDATE orders
    SET total_amount = (
        SELECT COALESCE(SUM(quantity * price_at_order), 0)
        FROM order_items
        WHERE order_id = OLD.order_id
    )
    WHERE order_id = OLD.order_id;
END //
DELIMITER ;

-- Триггер: Проверка доступности блюда перед добавлением в заказ
DELIMITER //
CREATE TRIGGER tr_check_dish_availability
BEFORE INSERT ON order_items
FOR EACH ROW
BEGIN
    DECLARE v_is_available BOOLEAN;
    
    SELECT is_available INTO v_is_available
    FROM dishes
    WHERE dish_id = NEW.dish_id;
    
    IF v_is_available = FALSE THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Блюдо недоступно для заказа';
    END IF;
END //
DELIMITER ;

-- Триггер: Обновление статуса стола при изменении статуса заказа
DELIMITER //
CREATE TRIGGER tr_update_table_status
AFTER UPDATE ON orders
FOR EACH ROW
BEGIN
    IF NEW.status = 'paid' OR NEW.status = 'cancelled' THEN
        IF NEW.table_id IS NOT NULL THEN
            UPDATE tables SET status = 'free' WHERE table_id = NEW.table_id;
        END IF;
    ELSEIF NEW.status = 'pending' OR NEW.status = 'preparing' THEN
        IF NEW.table_id IS NOT NULL THEN
            UPDATE tables SET status = 'occupied' WHERE table_id = NEW.table_id;
        END IF;
    END IF;
END //
DELIMITER ;

-- ============================================
-- ФУНКЦИИ (FUNCTIONS)
-- ============================================

-- Функция: Получить количество заказов клиента
DELIMITER //
CREATE FUNCTION fn_get_customer_order_count(p_customer_id INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_count INT;
    
    SELECT COUNT(*) INTO v_count
    FROM orders
    WHERE customer_id = p_customer_id;
    
    RETURN v_count;
END //
DELIMITER ;

-- Функция: Получить общую сумму покупок клиента
DELIMITER //
CREATE FUNCTION fn_get_customer_total_spent(p_customer_id INT)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_total INT;
    
    SELECT COALESCE(SUM(total_amount), 0) INTO v_total
    FROM orders
    WHERE customer_id = p_customer_id AND status = 'paid';
    
    RETURN v_total;
END //
DELIMITER ;

-- Функция: Проверить доступность стола
DELIMITER //
CREATE FUNCTION fn_is_table_available(p_table_id INT)
RETURNS BOOLEAN
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_status VARCHAR(20);
    
    SELECT status INTO v_status
    FROM tables
    WHERE table_id = p_table_id;
    
    RETURN v_status = 'free';
END //
DELIMITER ;

-- Функция: Получить среднюю стоимость заказа
DELIMITER //
CREATE FUNCTION fn_get_average_order_value()
RETURNS DECIMAL(10,2)
DETERMINISTIC
READS SQL DATA
BEGIN
    DECLARE v_avg DECIMAL(10,2);
    
    SELECT COALESCE(AVG(total_amount), 0) / 100 INTO v_avg
    FROM orders
    WHERE status = 'paid';
    
    RETURN v_avg;
END //
DELIMITER ;
