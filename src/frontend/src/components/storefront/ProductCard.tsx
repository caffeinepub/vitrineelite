import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink } from 'lucide-react';
import type { Product } from '../../backend';
import { useIncrementProductClick } from '../../hooks/useQueries';

interface ProductCardProps {
  product: Product;
  slug: string;
}

export default function ProductCard({ product, slug }: ProductCardProps) {
  const incrementClick = useIncrementProductClick();

  const handleClick = () => {
    incrementClick.mutate({ slug, productId: product.id });
    window.open(product.url, '_blank', 'noopener,noreferrer');
  };

  const imageUrl = product.image
    ? product.image.getDirectURL()
    : '/assets/generated/placeholder-product.dim_800x800.png';

  const formatPrice = (price: bigint) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(Number(price) / 100);
  };

  return (
    <Card className="overflow-hidden hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 border-2 border-border/50 hover:border-primary/50 bg-card/80 backdrop-blur-sm">
      <CardContent className="p-0">
        <div className="flex items-center gap-4 p-4">
          <div className="relative flex-shrink-0">
            <img
              src={imageUrl}
              alt={product.name}
              className="w-20 h-20 rounded-lg object-cover border-2 border-border/50"
            />
            {product.tag && (
              <Badge className="absolute -top-2 -right-2 text-xs shadow-lg" variant="default">
                {product.tag}
              </Badge>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg mb-1 truncate">{product.name}</h3>
            {product.price && (
              <p className="text-primary font-bold text-xl">{formatPrice(product.price)}</p>
            )}
          </div>

          <Button
            onClick={handleClick}
            size="lg"
            className="flex-shrink-0 font-bold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 transition-all"
          >
            View
            <ExternalLink className="w-4 h-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
