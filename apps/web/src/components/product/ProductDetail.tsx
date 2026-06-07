import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@electron-marketplace/ui';
import { Badge } from '@electron-marketplace/ui';
import { RatingStars } from '@electron-marketplace/ui';
import { PriceDisplay } from '@electron-marketplace/ui';
import { Separator } from '@electron-marketplace/ui';
import { SponsorBadge } from './SponsorBadge';
import { ProductImages } from './ProductImages';
import { ProductVariants } from './ProductVariants';
import { ProductSpecs } from './ProductSpecs';
import { ProductActions } from './ProductActions';
import { ReviewList } from '@/components/review/ReviewList';
import { ReviewStats } from '@/components/review/ReviewStats';
import type { ProductData, ProductVariantData } from '@electron-marketplace/types';
import { ProductCondition } from '@electron-marketplace/types';

interface ProductDetailProps {
  product: ProductData;
}

const conditionLabels: Record<ProductCondition, string> = {
  [ProductCondition.NEW]: 'Neuf',
  [ProductCondition.LIKE_NEW]: 'Comme neuf',
  [ProductCondition.GOOD]: 'Bon état',
  [ProductCondition.FAIR]: 'État correct',
};

export function ProductDetail({ product }: ProductDetailProps) {
  const { t } = useTranslation();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantData | null>(null);

  const currentPrice = selectedVariant?.price ?? product.price;
  const currentCompareAt = product.compareAtPrice;
  const stock = selectedVariant?.stock ?? product.stock;
  const imageUrl = selectedVariant?.imageUrl ?? undefined;

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-2">
        <ProductImages
          images={
            product.images.map((img) =>
              imageUrl && !img.isPrimary ? img : { ...img, url: imageUrl || img.url }
            )
          }
          title={product.title}
        />

        <div className="space-y-6">
          <div className="space-y-2">
            {product.isSponsored && <SponsorBadge />}
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{product.title}</h1>
            {product.brand && (
              <p className="text-sm text-muted-foreground">
                Marque: <span className="font-medium text-foreground">{product.brand}</span>
              </p>
            )}
            <div className="flex items-center gap-2">
              <RatingStars rating={product.averageRating ?? 0} />
              <span className="text-sm text-muted-foreground">
                ({product.totalReviews} {t('product.reviews')})
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <PriceDisplay amount={currentPrice} compareAt={currentCompareAt ?? undefined} size="lg" />
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant={stock > 0 ? 'success' : 'destructive'}>
                {stock > 0 ? t('product.inStock') : t('product.outOfStock')}
              </Badge>
              <span>Vendu par <strong>{product.seller.firstName} {product.seller.lastName}</strong></span>
            </div>
          </div>

          <Separator />

          <ProductVariants
            variants={product.variants}
            selectedVariant={selectedVariant}
            onSelect={setSelectedVariant}
          />

          <ProductActions product={product} variantId={selectedVariant?.id} />

          <Separator />

          <div className="space-y-2 text-sm text-muted-foreground">
            <p><strong>Condition:</strong> {conditionLabels[product.condition]}</p>
            {product.model && <p><strong>Modèle:</strong> {product.model}</p>}
            <p><strong>SKU:</strong> {product.sku}</p>
            {product.gtin && <p><strong>EAN/GTIN:</strong> {product.gtin}</p>}
          </div>
        </div>
      </div>

      <Tabs defaultValue="description">
        <TabsList>
          <TabsTrigger value="description">{t('product.description')}</TabsTrigger>
          <TabsTrigger value="specs">{t('product.specifications')}</TabsTrigger>
          <TabsTrigger value="reviews">{t('product.reviews')} ({product.totalReviews})</TabsTrigger>
        </TabsList>
        <TabsContent value="description" className="prose prose-sm dark:prose-invert max-w-none mt-6">
          <p>{product.description}</p>
        </TabsContent>
        <TabsContent value="specs" className="mt-6">
          <ProductSpecs specifications={product.specification} />
        </TabsContent>
        <TabsContent value="reviews" className="mt-6 space-y-6">
          <ReviewStats productId={product.id} />
          <ReviewList productId={product.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
