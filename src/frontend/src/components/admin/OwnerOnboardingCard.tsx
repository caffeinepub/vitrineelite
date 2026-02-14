import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles } from 'lucide-react';
import { useAddProduct } from '../../hooks/useQueries';
import { ExternalBlob } from '../../backend';
import { toast } from 'sonner';

interface OwnerOnboardingCardProps {
  onSlugSet: (slug: string) => void;
}

export default function OwnerOnboardingCard({ onSlugSet }: OwnerOnboardingCardProps) {
  const addProduct = useAddProduct();

  const handleCreateSamples = async () => {
    const slug = prompt('Enter your slug to create sample products:');
    if (!slug) return;

    try {
      const sampleProducts = [
        {
          name: '🔥 Best Seller Course',
          url: 'https://kiwify.com/sample-course',
          tag: '🔥 Best Seller',
          price: BigInt(9900),
        },
        {
          name: '📚 Complete eBook Bundle',
          url: 'https://kiwify.com/sample-ebook',
          tag: 'New',
          price: BigInt(4900),
        },
        {
          name: '🎯 Premium Mentorship',
          url: 'https://kiwify.com/sample-mentorship',
          tag: 'Limited',
          price: BigInt(19900),
        },
      ];

      for (const product of sampleProducts) {
        await addProduct.mutateAsync({
          slug,
          name: product.name,
          url: product.url,
          image: null,
          price: product.price,
          tag: product.tag,
        });
      }

      toast.success('Sample products created!');
      onSlugSet(slug);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create samples');
    }
  };

  return (
    <Card className="border-primary/50 bg-gradient-to-br from-card to-primary/5">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          Welcome to Your Link-in-Bio Manager!
        </CardTitle>
        <CardDescription>Get started by creating your profile or loading an existing one</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-semibold text-sm">Quick Start:</h4>
          <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
            <li>Create your profile with a unique slug</li>
            <li>Add products with Kiwify links</li>
            <li>Share your custom URL with customers</li>
            <li>Track clicks and optimize your sales</li>
          </ul>
        </div>
        <Button onClick={handleCreateSamples} variant="outline" className="w-full" disabled={addProduct.isPending}>
          <Sparkles className="w-4 h-4 mr-2" />
          Create Sample Products (Demo)
        </Button>
      </CardContent>
    </Card>
  );
}
