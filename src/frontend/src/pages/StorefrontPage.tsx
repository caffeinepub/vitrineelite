import { useParams } from '@tanstack/react-router';
import { useEffect } from 'react';
import { useGetStorefront, useIncrementProfileClick } from '../hooks/useQueries';
import ProfileHeader from '../components/storefront/ProfileHeader';
import ProductCard from '../components/storefront/ProductCard';
import ExtraActions from '../components/storefront/ExtraActions';
import NotFoundState from '../components/common/NotFoundState';
import { Loader2 } from 'lucide-react';

export default function StorefrontPage() {
  const { slug } = useParams({ from: '/$slug' });
  const { data: storefront, isLoading, isError } = useGetStorefront(slug);
  const incrementClick = useIncrementProfileClick();

  useEffect(() => {
    if (storefront && slug) {
      const hasVisited = sessionStorage.getItem(`visited-${slug}`);
      if (!hasVisited) {
        incrementClick.mutate(slug);
        sessionStorage.setItem(`visited-${slug}`, 'true');
      }
    }
  }, [storefront, slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError || !storefront) {
    return <NotFoundState />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5 relative overflow-hidden">
      {/* Background decoration */}
      <div
        className="absolute inset-0 opacity-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: 'url(/assets/generated/storefront-bg.dim_1920x1080.png)' }}
      />
      
      <div className="relative z-10 container max-w-2xl mx-auto px-4 py-8 md:py-12">
        <ProfileHeader
          displayName={storefront.displayName}
          bio={storefront.bio}
          avatar={storefront.avatar}
        />

        {storefront.products.length === 0 ? (
          <div className="mt-12 text-center">
            <p className="text-muted-foreground text-lg">No products available yet</p>
          </div>
        ) : (
          <div className="mt-8 space-y-4">
            {storefront.products.map((product) => (
              <ProductCard key={product.id} product={product} slug={slug} />
            ))}
          </div>
        )}

        <ExtraActions slug={slug} social={storefront.social} />

        <footer className="mt-16 pt-8 border-t border-border/50 text-center text-sm text-muted-foreground">
          <p>
            © {new Date().getFullYear()} · Built with ❤️ using{' '}
            <a
              href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                window.location.hostname
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
