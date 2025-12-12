import { useEffect, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, TrendingUp, RefreshCw } from "lucide-react";

export default function Analytics() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const utils = trpc.useUtils();

  const { data: popularDishes, isLoading: dishesLoading } = trpc.analytics.popularDishes.useQuery({ limit: 10 });

  // Auto-refresh every 5 seconds
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      utils.analytics.popularDishes.invalidate();
    }, 5000);

    return () => clearInterval(interval);
  }, [autoRefresh, utils]);

  const handleManualRefresh = () => {
    utils.analytics.popularDishes.invalidate();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold text-indigo-600">Аналитика и отчеты</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleManualRefresh}
              className="gap-2"
            >
              <RefreshCw className="h-4 w-4" />
              Обновить
            </Button>
            <Button
              variant={autoRefresh ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
            >
              {autoRefresh ? "Авто-обновление ВКЛ" : "Авто-обновление ВЫКЛ"}
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        {/* Популярные блюда */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-indigo-600" />
              <CardTitle>Топ-10 популярных блюд</CardTitle>
              {autoRefresh && <span className="text-xs text-gray-500 ml-auto">Обновляется каждые 5 сек</span>}
            </div>
          </CardHeader>
          <CardContent>
            {dishesLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <p className="ml-2">Загрузка...</p>
              </div>
            ) : popularDishes && popularDishes.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Место</TableHead>
                    <TableHead>Название блюда</TableHead>
                    <TableHead>Категория</TableHead>
                    <TableHead>Количество заказов</TableHead>
                    <TableHead>Всего продано</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {popularDishes.map((dish, index) => (
                    <TableRow key={dish.dishId}>
                      <TableCell className="font-bold text-lg">{index + 1}</TableCell>
                      <TableCell className="font-medium">{dish.dishName}</TableCell>
                      <TableCell>{dish.categoryName}</TableCell>
                      <TableCell className="text-center">{dish.totalOrders}</TableCell>
                      <TableCell className="font-semibold text-green-600">{dish.totalQuantity} шт.</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="text-center py-8 text-gray-500">Нет данных для отображения</p>
            )}
          </CardContent>
        </Card>

        {/* Статистика */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Всего блюд</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-indigo-600">
                {popularDishes?.reduce((sum, dish) => sum + dish.totalQuantity, 0) || 0}
              </p>
              <p className="text-xs text-gray-500 mt-2">порций продано</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Уникальные блюда</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">
                {popularDishes?.length || 0}
              </p>
              <p className="text-xs text-gray-500 mt-2">в топ-10</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-gray-600">Всего заказов</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-pink-600">
                {popularDishes?.reduce((sum, dish) => sum + dish.totalOrders, 0) || 0}
              </p>
              <p className="text-xs text-gray-500 mt-2">в топ-10</p>
            </CardContent>
          </Card>
        </div>

        {/* Информация о системе */}
        <Card>
          <CardHeader>
            <CardTitle>Информация о базе данных</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p><strong>СУБД:</strong> MySQL 8.0</p>
                <p><strong>Таблицы:</strong> 7 основных таблиц</p>
                <p><strong>Представления:</strong> 5 VIEW для аналитики</p>
              </div>
              <div>
                <p><strong>Хранимые процедуры:</strong> 6 процедур</p>
                <p><strong>Триггеры:</strong> 5 триггеров для автоматизации</p>
                <p><strong>Функции:</strong> 4 пользовательские функции</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Описание таблиц */}
        <Card>
          <CardHeader>
            <CardTitle>Структура базы данных</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div>
                <p className="font-semibold text-gray-700">📋 customers</p>
                <p className="text-gray-600">Таблица клиентов с контактной информацией</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">🍽️ dishes</p>
                <p className="text-gray-600">Меню блюд с ценами и доступностью</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">📂 categories</p>
                <p className="text-gray-600">Категории блюд (закуски, основные, десерты и т.д.)</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">🪑 tables</p>
                <p className="text-gray-600">Столы в кафе с вместимостью и статусом</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">👨‍💼 employees</p>
                <p className="text-gray-600">Сотрудники (официанты, повара и т.д.)</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">📝 orders</p>
                <p className="text-gray-600">Заказы с информацией о клиентах, столах и статусе</p>
              </div>
              <div>
                <p className="font-semibold text-gray-700">🛒 order_items</p>
                <p className="text-gray-600">Позиции в заказах (какие блюда и в каком количестве)</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
