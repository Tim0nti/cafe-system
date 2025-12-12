import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Tables() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<any>(null);
  
  const utils = trpc.useUtils();
  const { data: tables, isLoading } = trpc.tables.list.useQuery();
  
  const createMutation = trpc.tables.create.useMutation({
    onSuccess: () => {
      utils.tables.list.invalidate();
      setIsAddDialogOpen(false);
      toast.success("Стол добавлен");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const updateMutation = trpc.tables.update.useMutation({
    onSuccess: () => {
      utils.tables.list.invalidate();
      setEditingTable(null);
      toast.success("Стол обновлен");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const deleteMutation = trpc.tables.delete.useMutation({
    onSuccess: () => {
      utils.tables.list.invalidate();
      toast.success("Стол удален");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      tableNumber: parseInt(formData.get("tableNumber") as string),
      capacity: parseInt(formData.get("capacity") as string),
      status: formData.get("status") as "free" | "occupied" | "reserved",
    };
    
    if (editingTable) {
      updateMutation.mutate({ id: editingTable.tableId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive"> = {
      free: "default",
      occupied: "destructive",
      reserved: "secondary",
    };
    const labels: Record<string, string> = {
      free: "Свободен",
      occupied: "Занят",
      reserved: "Забронирован",
    };
    return <Badge variant={variants[status]}>{labels[status]}</Badge>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-purple-600">Управление столами</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Список столов</CardTitle>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Добавить стол
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Добавить новый стол</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="tableNumber">Номер стола *</Label>
                    <Input id="tableNumber" name="tableNumber" type="number" required />
                  </div>
                  <div>
                    <Label htmlFor="capacity">Вместимость *</Label>
                    <Input id="capacity" name="capacity" type="number" required />
                  </div>
                  <div>
                    <Label htmlFor="status">Статус</Label>
                    <Select name="status" defaultValue="free">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="free">Свободен</SelectItem>
                        <SelectItem value="occupied">Занят</SelectItem>
                        <SelectItem value="reserved">Забронирован</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">Добавить</Button>
                </form>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <p>Загрузка...</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Номер стола</TableHead>
                    <TableHead>Вместимость</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead>Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tables?.map((table) => (
                    <TableRow key={table.tableId}>
                      <TableCell>{table.tableId}</TableCell>
                      <TableCell>{table.tableNumber}</TableCell>
                      <TableCell>{table.capacity} чел.</TableCell>
                      <TableCell>{getStatusBadge(table.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog open={editingTable?.tableId === table.tableId} onOpenChange={(open) => !open && setEditingTable(null)}>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="icon" onClick={() => setEditingTable(table)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Редактировать стол</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                  <Label htmlFor="edit-tableNumber">Номер стола *</Label>
                                  <Input id="edit-tableNumber" name="tableNumber" type="number" defaultValue={table.tableNumber} required />
                                </div>
                                <div>
                                  <Label htmlFor="edit-capacity">Вместимость *</Label>
                                  <Input id="edit-capacity" name="capacity" type="number" defaultValue={table.capacity} required />
                                </div>
                                <div>
                                  <Label htmlFor="edit-status">Статус</Label>
                                  <Select name="status" defaultValue={table.status}>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="free">Свободен</SelectItem>
                                      <SelectItem value="occupied">Занят</SelectItem>
                                      <SelectItem value="reserved">Забронирован</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                                <Button type="submit" className="w-full">Сохранить</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => {
                              if (confirm("Удалить этот стол?")) {
                                deleteMutation.mutate({ id: table.tableId });
                              }
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
