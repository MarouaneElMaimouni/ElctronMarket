import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useProduct } from '@/hooks/useProducts';
import { ProductDetail } from '@/components/product/ProductDetail';
import { Spinner } from '@electron-marketplace/ui';

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: product, isLoading, error } = useProduct(slug ?? '');

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-muted-foreground">Produit non trouvé</p>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{product.title} - ElectronMarket</title>
        <meta name="description" content={product.shortDescription ?? product.description.slice(0, 160)} />
        <meta property="og:title" content={product.title} />
        <meta property="og:description" content={product.shortDescription ?? product.description.slice(0, 160)} />
        <meta property="og:image" content={product.images[0]?.url} />
      </Helmet>
      <div className="py-8">
        <ProductDetail product={product} />
      </div>
    </>
  );
}
