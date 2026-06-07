import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button, Input, Textarea, Label, Select, SelectTrigger, SelectValue, SelectContent, SelectItem, Card, CardContent, Spinner } from '@electron-marketplace/ui';
import { api } from '@/lib/api';
import { ProductCondition } from '@electron-marketplace/types';
import type { ProductData } from '@electron-marketplace/types';

const productSchema = z.object({
  title: z.string().min(3, 'Minimum 3 caractères').max(200),
  categoryId: z.string().uuid('Catégorie requise'),
  price: z.coerce.number().positive('Prix invalide'),
  compareAtPrice: z.coerce.number().positive().optional().or(z.literal('')),
  stock: z.coerce.number().int().min(0, 'Stock invalide'),
  sku: z.string().min(1, 'SKU requis').max(50),
  description: z.string().min(10, 'Minimum 10 caractères').max(10000),
  shortDescription: z.string().max(300).optional(),
  brand: z.string().max(100).optional(),
  condition: z.nativeEnum(ProductCondition),
  tags: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

export function EmployeeProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories');
      return data.data;
    },
  });

  const { data: existingProduct, isLoading: loadingProduct } = useQuery({
    queryKey: ['employee-product', id],
    queryFn: async () => {
      const { data } = await api.get(`/employee/products/${id}`);
      return data.data as ProductData;
    },
    enabled: isEdit,
  });

  const { register, handleSubmit, reset, setValue, watch, formState: { errors, isSubmitting } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: { condition: ProductCondition.NEW },
  });

  const categoryId = watch('categoryId');
  const condition = watch('condition');

  useEffect(() => {
    if (existingProduct) {
      reset({
        title: existingProduct.title,
        categoryId: existingProduct.categoryId,
        price: existingProduct.price,
        compareAtPrice: existingProduct.compareAtPrice ?? undefined,
        stock: existingProduct.stock,
        sku: existingProduct.sku,
        description: existingProduct.description,
        shortDescription: existingProduct.shortDescription ?? '',
        brand: existingProduct.brand ?? '',
        condition: existingProduct.condition,
        tags: existingProduct.tags?.join(', ') ?? '',
      });
    }
  }, [existingProduct, reset]);

  const mutation = useMutation({
    mutationFn: async (formData: ProductFormData) => {
      const payload = {
        ...formData,
        compareAtPrice: formData.compareAtPrice || undefined,
        tags: formData.tags ? formData.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [],
      };
      if (isEdit) {
        const { data } = await api.patch(`/employee/products/${id}`, payload);
        return data.data;
      }
      const { data } = await api.post('/employee/products', payload);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employee-products'] });
      navigate('/employee/products');
    },
    onError: (err: any) => {
      setSubmitError(err?.response?.data?.error || err?.message || 'Erreur lors de la sauvegarde');
    },
  });

  const onSubmit = (formData: ProductFormData) => {
    setSubmitError(null);
    mutation.mutate(formData);
  };

  if (isEdit && loadingProduct) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{isEdit ? 'Modifier le produit' : 'Nouveau produit'}</h1>
        <Button variant="ghost" onClick={() => navigate('/employee/products')}>
          Retour
        </Button>
      </div>

      {submitError && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="space-y-4 pt-6">
            <div className="space-y-2">
              <Label htmlFor="title">Titre</Label>
              <Input id="title" {...register('title')} />
              {errors.title && <p className="text-xs text-destructive">{errors.title.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Catégorie</Label>
              <Select value={categoryId} onValueChange={(v) => setValue('categoryId', v, { shouldValidate: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner une catégorie" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((cat: any) => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && <p className="text-xs text-destructive">{errors.categoryId.message}</p>}
              <input type="hidden" {...register('categoryId')} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="price">Prix (€)</Label>
                <Input id="price" type="number" step="0.01" {...register('price')} />
                {errors.price && <p className="text-xs text-destructive">{errors.price.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="compareAtPrice">Prix avant remise (€)</Label>
                <Input id="compareAtPrice" type="number" step="0.01" {...register('compareAtPrice')} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="stock">Stock</Label>
                <Input id="stock" type="number" {...register('stock')} />
                {errors.stock && <p className="text-xs text-destructive">{errors.stock.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="sku">SKU</Label>
                <Input id="sku" {...register('sku')} />
                {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>État</Label>
                <Select value={condition} onValueChange={(v) => setValue('condition', v as ProductCondition, { shouldValidate: true })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ProductCondition.NEW}>Neuf</SelectItem>
                    <SelectItem value={ProductCondition.LIKE_NEW}>Comme neuf</SelectItem>
                    <SelectItem value={ProductCondition.GOOD}>Bon état</SelectItem>
                    <SelectItem value={ProductCondition.FAIR}>État correct</SelectItem>
                  </SelectContent>
                </Select>
                <input type="hidden" {...register('condition')} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="brand">Marque</Label>
                <Input id="brand" {...register('brand')} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" rows={6} {...register('description')} />
              {errors.description && <p className="text-xs text-destructive">{errors.description.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="shortDescription">Brève description</Label>
              <Textarea id="shortDescription" rows={2} {...register('shortDescription')} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="tags">Tags (séparés par des virgules)</Label>
              <Input id="tags" placeholder="ex: smartphone, samsung, 5g" {...register('tags')} />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/employee/products')}>
            Annuler
          </Button>
          <Button type="submit" disabled={isSubmitting || mutation.isPending}>
            {mutation.isPending ? <Spinner size="sm" /> : isEdit ? 'Mettre à jour' : 'Créer le produit'}
          </Button>
        </div>
      </form>
    </div>
  );
}
