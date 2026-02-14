import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GripVertical, Edit, Trash2, ChevronUp, ChevronDown } from 'lucide-react';
import { useRemoveProduct, useReorderProducts } from '../../hooks/useQueries';
import type { Product } from '../../backend';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface ProductsReorderListProps {
  products: Product[];
  slug: string;
  onEdit: (product: Product) => void;
}

function ProductItem({
  product,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  product: Product;
  onEdit: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  isFirst: boolean;
  isLast: boolean;
}) {
  const imageUrl = product.image
    ? product.image.getDirectURL()
    : '/assets/generated/placeholder-product.dim_800x800.png';

  return (
    <Card className="p-4">
      <div className="flex items-center gap-4">
        <div className="flex flex-col gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onMoveUp}
            disabled={isFirst}
            className="h-6 w-6 p-0"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onMoveDown}
            disabled={isLast}
            className="h-6 w-6 p-0"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>

        <GripVertical className="w-5 h-5 text-muted-foreground" />

        <img src={imageUrl} alt={product.name} className="w-16 h-16 rounded-lg object-cover border" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold truncate">{product.name}</h3>
            {product.tag && <Badge variant="secondary">{product.tag}</Badge>}
          </div>
          <p className="text-sm text-muted-foreground truncate">{product.url}</p>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={onDelete}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default function ProductsReorderList({ products, slug, onEdit }: ProductsReorderListProps) {
  const [items, setItems] = useState(products);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);
  const removeProduct = useRemoveProduct();
  const reorderProducts = useReorderProducts();

  const moveProduct = async (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= items.length) return;

    const newItems = [...items];
    const [movedItem] = newItems.splice(fromIndex, 1);
    newItems.splice(toIndex, 0, movedItem);
    setItems(newItems);

    try {
      await reorderProducts.mutateAsync({
        slug,
        newOrder: newItems.map((item) => item.id),
      });
      toast.success('Products reordered successfully!');
    } catch (error) {
      toast.error('Failed to reorder products');
      setItems(items);
    }
  };

  const handleDelete = async () => {
    if (!deleteProduct) return;

    try {
      await removeProduct.mutateAsync({ slug, productId: deleteProduct.id });
      toast.success('Product deleted successfully!');
      setDeleteProduct(null);
    } catch (error) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <>
      <div className="space-y-3">
        {items.map((product, index) => (
          <ProductItem
            key={product.id}
            product={product}
            onEdit={() => onEdit(product)}
            onDelete={() => setDeleteProduct(product)}
            onMoveUp={() => moveProduct(index, index - 1)}
            onMoveDown={() => moveProduct(index, index + 1)}
            isFirst={index === 0}
            isLast={index === items.length - 1}
          />
        ))}
      </div>

      <AlertDialog open={!!deleteProduct} onOpenChange={() => setDeleteProduct(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteProduct?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} disabled={removeProduct.isPending}>
              {removeProduct.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
