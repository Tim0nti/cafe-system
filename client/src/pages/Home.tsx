import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UtensilsCrossed, Table, UserCog, ShoppingCart, BarChart3 } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-red-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-orange-600">Система учета заказов и клиентов кафе</h1>
          <p className="text-gray-600 mt-2">Автоматизация процессов обслуживания клиентов и управления заказами</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Клиенты */}
          <Link href="/customers">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Клиенты</CardTitle>
                    <CardDescription>Управление базой клиентов</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Просмотр, добавление и редактирование информации о клиентах кафе
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Меню */}
          <Link href="/menu">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <UtensilsCrossed className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <CardTitle>Меню</CardTitle>
                    <CardDescription>Управление блюдами и категориями</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Редактирование меню, категорий блюд и цен
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Столы */}
          <Link href="/tables">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Table className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <CardTitle>Столы</CardTitle>
                    <CardDescription>Управление столами</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Просмотр статуса и управление столами в кафе
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Сотрудники */}
          <Link href="/employees">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-yellow-100 rounded-lg">
                    <UserCog className="h-6 w-6 text-yellow-600" />
                  </div>
                  <div>
                    <CardTitle>Сотрудники</CardTitle>
                    <CardDescription>Управление персоналом</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Информация о сотрудниках и их должностях
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Заказы */}
          <Link href="/orders">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-red-100 rounded-lg">
                    <ShoppingCart className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <CardTitle>Заказы</CardTitle>
                    <CardDescription>Управление заказами</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Создание, просмотр и обработка заказов клиентов
                </p>
              </CardContent>
            </Card>
          </Link>

          {/* Аналитика */}
          <Link href="/analytics">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-300">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-100 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-indigo-600" />
                  </div>
                  <div>
                    <CardTitle>Аналитика</CardTitle>
                    <CardDescription>Отчеты и статистика</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600">
                  Статистика продаж, популярные блюда и отчеты
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center">
          <Card className="bg-white/50 backdrop-blur">
            <CardHeader>
              <CardTitle className="text-xl">О системе</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700">
                Информационная система для автоматизации процессов обслуживания клиентов, 
                управления меню, приема и обработки заказов в кафе.
              </p>
              <p className="text-sm text-gray-500 mt-4">
                База данных: PostgreSQL | Backend: tRPC | Frontend: React + TypeScript
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
