import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAddProduct, useUpdateProduct } from '../../hooks/useQueries';
import { ExternalBlob } from '../../backend';
import { Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { isValidUrl } from '../../utils/validation';

interface ProductFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  slug: string;
  product?: any;
}

export default function ProductFormDialog({ open, onOpenChange, slug, product }: ProductFormDialogProps) {
  const addProduct = useAddProduct();
  const updateProduct = useUpdateProduct();

  const [formData, setFormData] = useState({
    name: '',
    url: '',
    imageUrl: '',
    price: '',
    tag: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        url: product.url,
        imageUrl: '',
        price: product.price ? (Number(product.price) / 100).toString() : '',
        tag: product.tag || '',
      });
      if (product.image) {
        setImagePreview(product.image.getDirectURL());
      }
    } else {
      setFormData({ name: '', url: '', imageUrl: '', price: '', tag: '' });
      setImageFile(null);
      setImagePreview('');
    }
  }, [product, open]);

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setFormData({ ...formData, imageUrl: '' });
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUrlChange = (url: string) => {
    setFormData({ ...formData, imageUrl: url });
    setImageFile(null);
    if (url) {
      setImagePreview(url);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.url.trim()) {
      toast.error('Name and URL are required');
      return;
    }

    if (!isValidUrl(formData.url)) {
      toast.error('Please enter a valid URL');
      return;
    }

    try {
      let imageBlob: ExternalBlob | null = null;

      if (imageFile) {
        const arrayBuffer = await imageFile.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        imageBlob = ExternalBlob.fromBytes(uint8Array);
      } else if (formData.imageUrl) {
        imageBlob = ExternalBlob.fromURL(formData.imageUrl);
      } else if (product?.image) {
        imageBlob = product.image;
      }

      const price = formData.price ? BigInt(Math.round(parseFloat(formData.price) * 100)) : null;

      if (product) {
        await updateProduct.mutateAsync({
          slug,
          productId: product.id,
          name: formData.name,
          url: formData.url,
          image: imageBlob,
          price,
          tag: formData.tag || null,
        });
        toast.success('Product updated successfully!');
      } else {
        await addProduct.mutateAsync({
          slug,
          name: formData.name,
          url: formData.url,
          image: imageBlob,
          price,
          tag: formData.tag || null,
        });
        toast.success('Product added successfully!');
      }

      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to save product');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{product ? 'Edit Product' : 'Add Product'}</DialogTitle>
          <DialogDescription>
            {product ? 'Update product information' : 'Add a new product to your storefront'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Product Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="My Awesome Product"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="url">Product URL * (Kiwify link)</Label>
            <Input
              id="url"
              value={formData.url}
              onChange={(e) => setFormData({ ...formData, url: e.target.value })}
              placeholder="https://kiwify.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label>Product Image</Label>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-32 h-32 object-cover rounded-lg border-2 border-border"
              />
            )}
            <div className="flex gap-2">
              <div className="flex-1">
                <Label htmlFor="imageFile" className="cursor-pointer">
                  <div className="flex items-center justify-center gap-2 border-2 border-dashed border-border rounded-lg p-4 hover:border-primary transition-colors">
                    <Upload className="w-4 h-4" />
                    <span className="text-sm">Upload Image</span>
                  </div>
                </Label>
                <Input
                  id="imageFile"
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
              </div>
              <div className="flex-1">
                <Input
                  placeholder="Or paste image URL"
                  value={formData.imageUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="price">Price (USD, optional)</Label>
            <Input
              id="price"
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
              placeholder="29.99"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="tag">Tag (optional)</Label>
            <Input
              id="tag"
              value={formData.tag}
              onChange={(e) => setFormData({ ...formData, tag: e.target.value })}
              placeholder="🔥 Best Seller, New, Promo..."
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="submit"
              disabled={addProduct.isPending || updateProduct.isPending}
              className="flex-1"
            >
              {addProduct.isPending || updateProduct.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : product ? (
                'Update Product'
              ) : (
                'Add Product'
              )}
            </Button>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
