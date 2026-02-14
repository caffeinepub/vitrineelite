import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Loader2 } from 'lucide-react';
import { useGetProfileBySlug } from '../../hooks/useQueries';
import ProductFormDialog from './ProductFormDialog';
import ProductsReorderList from './ProductsReorderList';
import { toast } from 'sonner';

export default function ProductsManager() {
  const [slug, setSlug] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [showProductDialog, setShowProductDialog] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);

  const { data: profile, isLoading, refetch } = useGetProfileBySlug(slug);

  const handleSearch = async () => {
    if (!slug.trim()) {
      toast.error('Please enter a slug');
      return;
    }
    setHasSearched(true);
    await refetch();
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductDialog(true);
  };

  const handleEditProduct = (product: any) => {
    setEditingProduct(product);
    setShowProductDialog(true);
  };

  if (!hasSearched) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Manage Products</CardTitle>
          <CardDescription>Enter your slug to manage products</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2">
            <Input
              placeholder="your-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            />
            <Button onClick={handleSearch} disabled={isLoading}>
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Load'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="pt-6">
          <p className="text-center text-muted-foreground">Profile not found. Please create a profile first.</p>
          <Button onClick={() => setHasSearched(false)} variant="outline" className="w-full mt-4">
            Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Products for /{profile.slug}</CardTitle>
              <CardDescription>Manage and reorder your products</CardDescription>
            </div>
            <Button onClick={handleAddProduct}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {profile.products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">No products yet</p>
              <Button onClick={handleAddProduct}>
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Product
              </Button>
            </div>
          ) : (
            <ProductsReorderList
              products={profile.products}
              slug={profile.slug}
              onEdit={handleEditProduct}
            />
          )}
          <Button onClick={() => setHasSearched(false)} variant="outline" className="w-full mt-4">
            Back
          </Button>
        </CardContent>
      </Card>

      <ProductFormDialog
        open={showProductDialog}
        onOpenChange={setShowProductDialog}
        slug={profile.slug}
        product={editingProduct}
      />
    </>
  );
}
