import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Edit2 } from "lucide-react";
import { toast } from "sonner";

export default function Orders() {
  const [editingOrder, setEditingOrder] = useState<any>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editPaymentMethod, setEditPaymentMethod] = useState("");

  const utils = trpc.useUtils();
  const { data: orders, isLoading } = trpc.orders.listWithDetails.useQuery();

  const updateOrderMutation = trpc.orders.update.useMutation({
    onSuccess: () => {
      utils.orders.listWithDetails.invalidate();
      setEditingOrder(null);
      toast.success("Заказ обновлен");
    },
    onError: (error) => toast.error("Ошибка: " + error.message),
  });

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      pending: "secondary",
      preparing: "default",
      ready: "default",
      served: "default",
      paid: "default",
      cancelled: "destructive",
    };
    const labels: Record<string, string> = {
      pending: "Ожидает",
      preparing: "Готовится",
      ready: "Готово",
      served: "Подано",
      paid: "Оплачено",
      cancelled: "Отменено",
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  const handleEditClick = (order: any) => {
    setEditingOrder(order);
    setEditStatus(order.status);
    setEditPaymentMethod(order.paymentMethod || "null");
  };

  const handleSaveEdit = () => {
    if (!editingOrder) return;

    updateOrderMutation.mutate({
      id: editingOrder.orderId,
      status: editStatus as any,
      paymentMethod: editPaymentMethod === "null" ? undefined : (editPaymentMethod as any),
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-red-600">Управление заказами</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Список заказов</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Загрузка...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Дата</TableHead>
                    <TableHead>Клиент</TableHead>
                    <TableHead>Стол</TableHead>
                    <TableHead>Официант</TableHead>
                    <TableHead>Сумма</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead>Оплата</TableHead>
                    <TableHead>Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {orders?.map((order) => (
                    <TableRow key={order.orderId}>
                      <TableCell>{order.orderId}</TableCell>
                      <TableCell>{new Date(order.orderDate).toLocaleString()}</TableCell>
                      <TableCell>
                        {order.customerName || "-"}
                        {order.customerPhone && <div className="text-xs text-gray-500">{order.customerPhone}</div>}
                      </TableCell>
                      <TableCell>{order.tableNumber ? `Стол ${order.tableNumber}` : "-"}</TableCell>
                      <TableCell>{order.employeeName || "-"}</TableCell>
                      <TableCell className="font-semibold">{(order.totalAmount / 100).toFixed(2)} ₸</TableCell>
                      <TableCell>{getStatusBadge(order.status)}</TableCell>
                      <TableCell>
                        {order.paymentMethod ? (
                          <Badge variant="outline">
                            {order.paymentMethod === "cash" && "Наличные"}
                            {order.paymentMethod === "card" && "Карта"}
                            {order.paymentMethod === "online" && "Онлайн"}
                          </Badge>
                        ) : "-"}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditClick(order)}
                          className="gap-2"
                        >
                          <Edit2 className="h-4 w-4" />
                          Редактировать
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Edit Order Dialog */}
      <Dialog open={!!editingOrder} onOpenChange={(open) => !open && setEditingOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Редактировать заказ #{editingOrder?.orderId}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Статус заказа</Label>
              <Select value={editStatus} onValueChange={setEditStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Ожидает</SelectItem>
                  <SelectItem value="preparing">Готовится</SelectItem>
                  <SelectItem value="ready">Готово</SelectItem>
                  <SelectItem value="served">Подано</SelectItem>
                  <SelectItem value="paid">Оплачено</SelectItem>
                  <SelectItem value="cancelled">Отменено</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="payment">Способ оплаты</Label>
              <Select value={editPaymentMethod} onValueChange={setEditPaymentMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Выберите способ оплаты" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="null">Не указано</SelectItem>
                  <SelectItem value="cash">Наличные</SelectItem>
                  <SelectItem value="card">Карта</SelectItem>
                  <SelectItem value="online">Онлайн</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setEditingOrder(null)}>
                Отмена
              </Button>
              <Button onClick={handleSaveEdit} disabled={updateOrderMutation.isPending}>
                {updateOrderMutation.isPending ? "Сохранение..." : "Сохранить"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
