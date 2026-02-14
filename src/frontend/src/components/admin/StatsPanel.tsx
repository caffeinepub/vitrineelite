import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useGetProfileBySlug } from '../../hooks/useQueries';
import { Loader2, TrendingUp, MousePointerClick } from 'lucide-react';
import { toast } from 'sonner';

export default function StatsPanel() {
  const [slug, setSlug] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  const { data: profile, isLoading, refetch } = useGetProfileBySlug(slug);

  const handleSearch = async () => {
    if (!slug.trim()) {
      toast.error('Please enter a slug');
      return;
    }
    setHasSearched(true);
    await refetch();
  };

  if (!hasSearched) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Statistics</CardTitle>
          <CardDescription>View click statistics for your storefront</CardDescription>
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
          <p className="text-center text-muted-foreground">Profile not found</p>
          <Button onClick={() => setHasSearched(false)} variant="outline" className="w-full mt-4">
            Back
          </Button>
        </CardContent>
      </Card>
    );
  }

  const totalProductClicks = profile.products.reduce((sum, p) => sum + Number(p.clickCount), 0);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profile Visits</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{Number(profile.totalClicks)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Product Clicks</CardTitle>
            <MousePointerClick className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-chart-1">{totalProductClicks}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Performance</CardTitle>
          <CardDescription>Click statistics for each product</CardDescription>
        </CardHeader>
        <CardContent>
          {profile.products.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No products yet</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {profile.products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell className="text-right">{Number(product.clickCount)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Button onClick={() => setHasSearched(false)} variant="outline" className="w-full">
        Back
      </Button>
    </div>
  );
}
