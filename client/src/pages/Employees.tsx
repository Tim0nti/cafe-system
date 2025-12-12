import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Employees() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<any>(null);
  
  const utils = trpc.useUtils();
  const { data: employees, isLoading } = trpc.employees.list.useQuery();
  
  const createMutation = trpc.employees.create.useMutation({
    onSuccess: () => {
      utils.employees.list.invalidate();
      setIsAddDialogOpen(false);
      toast.success("Сотрудник добавлен");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const updateMutation = trpc.employees.update.useMutation({
    onSuccess: () => {
      utils.employees.list.invalidate();
      setEditingEmployee(null);
      toast.success("Данные обновлены");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const deleteMutation = trpc.employees.delete.useMutation({
    onSuccess: () => {
      utils.employees.list.invalidate();
      toast.success("Сотрудник удален");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      fullName: formData.get("fullName") as string,
      position: formData.get("position") as string,
      phone: formData.get("phone") as string,
    };
    
    if (editingEmployee) {
      updateMutation.mutate({ id: editingEmployee.employeeId, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 to-orange-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-yellow-600">Управление сотрудниками</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Список сотрудников</CardTitle>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="h-4 w-4" />
                  Добавить сотрудника
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Добавить сотрудника</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="fullName">ФИО *</Label>
                    <Input id="fullName" name="fullName" required />
                  </div>
                  <div>
                    <Label htmlFor="position">Должность *</Label>
                    <Input id="position" name="position" required />
                  </div>
                  <div>
                    <Label htmlFor="phone">Телефон *</Label>
                    <Input id="phone" name="phone" type="tel" required />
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
                    <TableHead>ФИО</TableHead>
                    <TableHead>Должность</TableHead>
                    <TableHead>Телефон</TableHead>
                    <TableHead>Дата приема</TableHead>
                    <TableHead>Действия</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees?.map((employee) => (
                    <TableRow key={employee.employeeId}>
                      <TableCell>{employee.employeeId}</TableCell>
                      <TableCell>{employee.fullName}</TableCell>
                      <TableCell>{employee.position}</TableCell>
                      <TableCell>{employee.phone}</TableCell>
                      <TableCell>{new Date(employee.hireDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Dialog open={editingEmployee?.employeeId === employee.employeeId} onOpenChange={(open) => !open && setEditingEmployee(null)}>
                            <DialogTrigger asChild>
                              <Button variant="outline" size="icon" onClick={() => setEditingEmployee(employee)}>
                                <Pencil className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Редактировать сотрудника</DialogTitle>
                              </DialogHeader>
                              <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                  <Label htmlFor="edit-fullName">ФИО *</Label>
                                  <Input id="edit-fullName" name="fullName" defaultValue={employee.fullName} required />
                                </div>
                                <div>
                                  <Label htmlFor="edit-position">Должность *</Label>
                                  <Input id="edit-position" name="position" defaultValue={employee.position} required />
                                </div>
                                <div>
                                  <Label htmlFor="edit-phone">Телефон *</Label>
                                  <Input id="edit-phone" name="phone" type="tel" defaultValue={employee.phone} required />
                                </div>
                                <Button type="submit" className="w-full">Сохранить</Button>
                              </form>
                            </DialogContent>
                          </Dialog>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            onClick={() => {
                              if (confirm("Удалить этого сотрудника?")) {
                                deleteMutation.mutate({ id: employee.employeeId });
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
