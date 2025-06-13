
"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import type { InventoryItem, InventoryCategory } from '@/types/inventory';
import { getInventoryItems, addInventoryItem, updateInventoryItemQuantity, removeInventoryItem } from '@/data/inventory';
import { inventoryItemFormSchema, type InventoryItemFormData } from '@/schemas/inventory';
import { format, parseISO } from 'date-fns';
import { FlaskConical, PlusCircle, Trash2, Search, Edit2, MinusCircle, Plus, PackageSearch } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AppUser } from '@/types';

export default function LabInventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<InventoryCategory | 'all'>('all');
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  const { toast } = useToast();
  const { t } = useTranslation();

  useEffect(() => {
    const userStr = localStorage.getItem('loggedInUser');
    if (userStr) {
      const parsedUser: AppUser = JSON.parse(userStr);
      setCurrentUserEmail(parsedUser.email);
    }
    loadInventory();
    setIsLoading(false);
    window.addEventListener('inventoryUpdated', loadInventory);
    return () => window.removeEventListener('inventoryUpdated', loadInventory);
  }, []);

  const loadInventory = () => {
    setInventory(getInventoryItems());
  };

  const form = useForm<InventoryItemFormData>({
    resolver: zodResolver(inventoryItemFormSchema),
    defaultValues: {
      name: "",
      category: undefined,
      quantity: 0,
      unit: "",
    },
  });

  const handleAddItem = (values: InventoryItemFormData) => {
    if (!currentUserEmail) {
        toast({ title: t('lab.inventory.error.notLoggedIn.title'), description: t('lab.inventory.error.notLoggedIn.description'), variant: "destructive"});
        return;
    }
    addInventoryItem(values, currentUserEmail);
    toast({ title: t('lab.inventory.toast.itemAdded.title'), description: t('lab.inventory.toast.itemAdded.description', { itemName: values.name }) });
    form.reset();
  };

  const handleAdjustQuantity = (itemId: string, change: number) => {
    if (!currentUserEmail) {
        toast({ title: t('lab.inventory.error.notLoggedIn.title'), description: t('lab.inventory.error.notLoggedIn.description'), variant: "destructive"});
        return;
    }
    const updatedItem = updateInventoryItemQuantity(itemId, change, currentUserEmail);
    if (updatedItem) {
      toast({ title: t('lab.inventory.toast.quantityUpdated.title'), description: t('lab.inventory.toast.quantityUpdated.description', { itemName: updatedItem.name }) });
    } else {
      toast({ title: t('lab.inventory.error.updateFailed.title'), description: t('lab.inventory.error.updateFailed.description'), variant: "destructive" });
    }
  };

  const handleRemoveItem = (itemId: string, itemName: string) => {
    const success = removeInventoryItem(itemId);
    if (success) {
      toast({ title: t('lab.inventory.toast.itemRemoved.title'), description: t('lab.inventory.toast.itemRemoved.description', { itemName }) });
    } else {
      toast({ title: t('lab.inventory.error.removeFailed.title'), description: t('lab.inventory.error.removeFailed.description'), variant: "destructive" });
    }
  };
  
  const getCategoryText = (category: InventoryCategory) => {
    if (category === 'electrical') return t('lab.inventory.category.electrical');
    if (category === 'chemical') return t('lab.inventory.category.chemical');
    if (category === 'other') return t('lab.inventory.category.other');
    return category;
  }

  const filteredInventory = useMemo(() => {
    return inventory.filter(item => {
      const searchMatch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const categoryMatch = filterCategory === 'all' || item.category === filterCategory;
      return searchMatch && categoryMatch;
    }).sort((a,b) => a.name.localeCompare(b.name));
  }, [inventory, searchTerm, filterCategory]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><FlaskConical className="h-12 w-12 animate-pulse text-primary" /></div>;
  }

  return (
    <div className="space-y-8 animate-fade-in">
      <Card className="shadow-xl animate-fade-in-up hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 ease-in-out">
        <CardHeader>
          <div className="flex items-center gap-4">
            <FlaskConical className="h-10 w-10 text-primary" />
            <div>
              <CardTitle className="text-3xl font-bold text-primary">{t('lab.inventory.title')}</CardTitle>
              <CardDescription className="text-foreground/80">
                {t('lab.inventory.description')}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Card className="shadow-lg animate-subtle-slide-in-up hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{animationDelay: '0.1s'}}>
        <CardHeader>
          <CardTitle className="text-xl text-primary flex items-center"><PlusCircle className="mr-2 h-6 w-6 rtl:ml-2 rtl:mr-0"/> {t('lab.inventory.addItem.title')}</CardTitle>
        </CardHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleAddItem)}>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('lab.inventory.form.itemName')}</FormLabel>
                      <FormControl><Input placeholder={t('lab.inventory.placeholder.itemName')} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('lab.inventory.form.category')}</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder={t('lab.inventory.placeholder.category')} /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="electrical">{t('lab.inventory.category.electrical')}</SelectItem>
                          <SelectItem value="chemical">{t('lab.inventory.category.chemical')}</SelectItem>
                          <SelectItem value="other">{t('lab.inventory.category.other')}</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('lab.inventory.form.quantity')}</FormLabel>
                      <FormControl><Input type="number" placeholder="0" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="unit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('lab.inventory.form.unit')}</FormLabel>
                      <FormControl><Input placeholder={t('lab.inventory.placeholder.unit')} {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                <Plus className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0"/>{t('lab.inventory.button.addItem')}
              </Button>
            </CardFooter>
          </form>
        </Form>
      </Card>

      <Card className="shadow-lg animate-subtle-slide-in-up hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 ease-in-out" style={{animationDelay: '0.2s'}}>
        <CardHeader>
           <CardTitle className="text-xl text-primary flex items-center"><PackageSearch className="mr-2 h-6 w-6 rtl:ml-2 rtl:mr-0" />{t('lab.inventory.currentStock.title')}</CardTitle>
           <div className="flex flex-col sm:flex-row gap-4 items-center mt-4">
            <div className="flex items-center gap-2 flex-grow">
              <Search className="h-5 w-5 text-muted-foreground" />
              <Input
                placeholder={t('lab.inventory.searchPlaceholder')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-grow"
              />
            </div>
            <Select value={filterCategory} onValueChange={(value) => setFilterCategory(value as InventoryCategory | 'all')}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <SelectValue placeholder={t('lab.inventory.filterCategoryPlaceholder')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('lab.inventory.category.all')}</SelectItem>
                <SelectItem value="electrical">{t('lab.inventory.category.electrical')}</SelectItem>
                <SelectItem value="chemical">{t('lab.inventory.category.chemical')}</SelectItem>
                <SelectItem value="other">{t('lab.inventory.category.other')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredInventory.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
                <p>{inventory.length === 0 ? t('lab.inventory.emptyStock') : t('lab.inventory.noMatchFound')}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>{t('lab.inventory.table.name')}</TableHead>
                    <TableHead>{t('lab.inventory.table.category')}</TableHead>
                    <TableHead className="text-center">{t('lab.inventory.table.quantity')}</TableHead>
                    <TableHead>{t('lab.inventory.table.unit')}</TableHead>
                    <TableHead>{t('lab.inventory.table.createdBy')}</TableHead>
                    <TableHead>{t('lab.inventory.table.lastModifiedBy')}</TableHead>
                    <TableHead>{t('lab.inventory.table.lastUpdated')}</TableHead>
                    <TableHead className="text-right">{t('lab.inventory.table.actions')}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInventory.map((item, index) => (
                    <TableRow key={item.id} className="hover:bg-muted/20 transition-colors animate-subtle-slide-in-up" style={{animationDelay: `${index * 0.03}s`}}>
                      <TableCell className="font-medium">{item.name}</TableCell>
                      <TableCell>{getCategoryText(item.category)}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleAdjustQuantity(item.id, -1)} disabled={item.quantity <= 0}>
                                <MinusCircle className="h-4 w-4 text-destructive/80 hover:text-destructive" />
                            </Button>
                            <span className="min-w-[30px] text-center">{item.quantity}</span>
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleAdjustQuantity(item.id, 1)}>
                                <PlusCircle className="h-4 w-4 text-green-600/80 hover:text-green-600"/>
                            </Button>
                        </div>
                      </TableCell>
                      <TableCell>{item.unit}</TableCell>
                      <TableCell className="text-xs text-muted-foreground truncate max-w-[100px]">{item.addedBy}</TableCell>
                      <TableCell className="text-xs text-muted-foreground truncate max-w-[100px]">{item.lastModifiedBy}</TableCell>
                      <TableCell>{format(parseISO(item.lastUpdatedAt), "MMM d, yyyy HH:mm")}</TableCell>
                      <TableCell className="text-right">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm" className="transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 ease-in-out">
                              <Trash2 className="mr-1 h-3 w-3 rtl:ml-1 rtl:mr-0" /> {t('lab.inventory.button.remove')}
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>{t('lab.inventory.confirmRemove.title')}</AlertDialogTitle>
                              <AlertDialogDescription>
                                {t('lab.inventory.confirmRemove.description', {itemName: item.name})}
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>{t('lab.inventory.confirmRemove.cancel')}</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleRemoveItem(item.id, item.name)}>
                                {t('lab.inventory.confirmRemove.confirm')}
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
