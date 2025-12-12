import { useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Menu() {
  const [isAddDishOpen, setIsAddDishOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  
  const utils = trpc.useUtils();
  const { data: dishes, isLoading: dishesLoading } = trpc.dishes.listWithCategories.useQuery();
  const { data: categories, isLoading: categoriesLoading } = trpc.categories.list.useQuery();
  
  const createDishMutation = trpc.dishes.create.useMutation({
    onSuccess: () => {
      utils.dishes.listWithCategories.invalidate();
      setIsAddDishOpen(false);
      toast.success("Блюдо добавлено");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const updateDishMutation = trpc.dishes.update.useMutation({
    onSuccess: () => {
      utils.dishes.listWithCategories.invalidate();
      setEditingDish(null);
      toast.success("Блюдо обновлено");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const deleteDishMutation = trpc.dishes.delete.useMutation({
    onSuccess: () => {
      utils.dishes.listWithCategories.invalidate();
      toast.success("Блюдо удалено");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });

  const createCategoryMutation = trpc.categories.create.useMutation({
    onSuccess: () => {
      utils.categories.list.invalidate();
      setIsAddCategoryOpen(false);
      toast.success("Категория добавлена");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const updateCategoryMutation = trpc.categories.update.useMutation({
    onSuccess: () => {
      utils.categories.list.invalidate();
      setEditingCategory(null);
      toast.success("Категория обновлена");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });
  
  const deleteCategoryMutation = trpc.categories.delete.useMutation({
    onSuccess: () => {
      utils.categories.list.invalidate();
      toast.success("Категория удалена");
    },
    onError: (error) => toast.error("Ошибка: " + error.message)
  });

  const handleDishSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      dishName: formData.get("dishName") as string,
      categoryId: parseInt(formData.get("categoryId") as string),
      price: parseInt(formData.get("price") as string),
      description: formData.get("description") as string || undefined,
      isAvailable: formData.get("isAvailable") === "true",
    };
    
    if (editingDish) {
      updateDishMutation.mutate({ id: editingDish.dishId, ...data });
    } else {
      createDishMutation.mutate(data);
    }
  };

  const handleCategorySubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      categoryName: formData.get("categoryName") as string,
      description: formData.get("description") as string || undefined,
    };
    
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.categoryId, ...data });
    } else {
      createCategoryMutation.mutate(data);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-4 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-2xl font-bold text-green-600">Управление меню</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <Tabs defaultValue="dishes">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="dishes">Блюда</TabsTrigger>
            <TabsTrigger value="categories">Категории</TabsTrigger>
          </TabsList>

          <TabsContent value="dishes">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Список блюд</CardTitle>
                <Dialog open={isAddDishOpen} onOpenChange={setIsAddDishOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Добавить блюдо
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Добавить новое блюдо</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleDishSubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="dishName">Название *</Label>
                        <Input id="dishName" name="dishName" required />
                      </div>
                      <div>
                        <Label htmlFor="categoryId">Категория *</Label>
                        <Select name="categoryId" required>
                          <SelectTrigger>
                            <SelectValue placeholder="Выберите категорию" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((cat) => (
                              <SelectItem key={cat.categoryId} value={cat.categoryId.toString()}>
                                {cat.categoryName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="price">Цена (в копейках) *</Label>
                        <Input id="price" name="price" type="number" required />
                      </div>
                      <div>
                        <Label htmlFor="description">Описание</Label>
                        <Textarea id="description" name="description" />
                      </div>
                      <div>
                        <Label htmlFor="isAvailable">Доступность</Label>
                        <Select name="isAvailable" defaultValue="true">
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">Доступно</SelectItem>
                            <SelectItem value="false">Недоступно</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button type="submit" className="w-full">Добавить</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {dishesLoading ? (
                  <p>Загрузка...</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Название</TableHead>
                        <TableHead>Категория</TableHead>
                        <TableHead>Цена</TableHead>
                        <TableHead>Статус</TableHead>
                        <TableHead>Действия</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {dishes?.map((dish) => (
                        <TableRow key={dish.dishId}>
                          <TableCell>{dish.dishId}</TableCell>
                          <TableCell>{dish.dishName}</TableCell>
                          <TableCell>{dish.categoryName}</TableCell>
                          <TableCell>{(dish.price / 100).toFixed(2)} ₸</TableCell>
                          <TableCell>
                            <Badge variant={dish.isAvailable ? "default" : "secondary"}>
                              {dish.isAvailable ? "Доступно" : "Недоступно"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Dialog open={editingDish?.dishId === dish.dishId} onOpenChange={(open) => !open && setEditingDish(null)}>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon" onClick={() => setEditingDish(dish)}>
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Редактировать блюдо</DialogTitle>
                                  </DialogHeader>
                                  <form onSubmit={handleDishSubmit} className="space-y-4">
                                    <div>
                                      <Label htmlFor="edit-dishName">Название *</Label>
                                      <Input 
                                        id="edit-dishName" 
                                        name="dishName" 
                                        defaultValue={editingDish?.dishName}
                                        required 
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="edit-categoryId">Категория *</Label>
                                      <Select name="categoryId" defaultValue={editingDish?.categoryId?.toString()}>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {categories?.map((cat) => (
                                            <SelectItem key={cat.categoryId} value={cat.categoryId.toString()}>
                                              {cat.categoryName}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div>
                                      <Label htmlFor="edit-price">Цена (в копейках) *</Label>
                                      <Input 
                                        id="edit-price" 
                                        name="price" 
                                        type="number" 
                                        defaultValue={editingDish?.price}
                                        required 
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="edit-description">Описание</Label>
                                      <Textarea 
                                        id="edit-description" 
                                        name="description" 
                                        defaultValue={editingDish?.description || ""}
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="edit-isAvailable">Доступность</Label>
                                      <Select name="isAvailable" defaultValue={editingDish?.isAvailable ? "true" : "false"}>
                                        <SelectTrigger>
                                          <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="true">Доступно</SelectItem>
                                          <SelectItem value="false">Недоступно</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </div>
                                    <div className="flex gap-2 justify-end">
                                      <Button type="button" variant="outline" onClick={() => setEditingDish(null)}>
                                        Отмена
                                      </Button>
                                      <Button type="submit">Сохранить</Button>
                                    </div>
                                  </form>
                                </DialogContent>
                              </Dialog>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                onClick={() => {
                                  if (confirm("Удалить это блюдо?")) {
                                    deleteDishMutation.mutate({ id: dish.dishId });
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
          </TabsContent>

          <TabsContent value="categories">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Категории блюд</CardTitle>
                <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
                  <DialogTrigger asChild>
                    <Button className="gap-2">
                      <Plus className="h-4 w-4" />
                      Добавить категорию
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Добавить категорию</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleCategorySubmit} className="space-y-4">
                      <div>
                        <Label htmlFor="categoryName">Название *</Label>
                        <Input id="categoryName" name="categoryName" required />
                      </div>
                      <div>
                        <Label htmlFor="cat-description">Описание</Label>
                        <Textarea id="cat-description" name="description" />
                      </div>
                      <Button type="submit" className="w-full">Добавить</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {categoriesLoading ? (
                  <p>Загрузка...</p>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Название</TableHead>
                        <TableHead>Описание</TableHead>
                        <TableHead>Действия</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {categories?.map((category) => (
                        <TableRow key={category.categoryId}>
                          <TableCell>{category.categoryId}</TableCell>
                          <TableCell>{category.categoryName}</TableCell>
                          <TableCell>{category.description || "-"}</TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Dialog open={editingCategory?.categoryId === category.categoryId} onOpenChange={(open) => !open && setEditingCategory(null)}>
                                <DialogTrigger asChild>
                                  <Button variant="outline" size="icon" onClick={() => setEditingCategory(category)}>
                                    <Pencil className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>Редактировать категорию</DialogTitle>
                                  </DialogHeader>
                                  <form onSubmit={handleCategorySubmit} className="space-y-4">
                                    <div>
                                      <Label htmlFor="edit-categoryName">Название *</Label>
                                      <Input 
                                        id="edit-categoryName" 
                                        name="categoryName" 
                                        defaultValue={editingCategory?.categoryName}
                                        required 
                                      />
                                    </div>
                                    <div>
                                      <Label htmlFor="edit-cat-description">Описание</Label>
                                      <Textarea 
                                        id="edit-cat-description" 
                                        name="description" 
                                        defaultValue={editingCategory?.description || ""}
                                      />
                                    </div>
                                    <div className="flex gap-2 justify-end">
                                      <Button type="button" variant="outline" onClick={() => setEditingCategory(null)}>
                                        Отмена
                                      </Button>
                                      <Button type="submit">Сохранить</Button>
                                    </div>
                                  </form>
                                </DialogContent>
                              </Dialog>
                              <Button 
                                variant="outline" 
                                size="icon" 
                                onClick={() => {
                                  if (confirm("Удалить эту категорию?")) {
                                    deleteCategoryMutation.mutate({ id: category.categoryId });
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
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
