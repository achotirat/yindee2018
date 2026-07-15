import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/schema';
import { productImage } from '@/lib/product-image';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link href={`/products/${product.slug}`} className="group block overflow-hidden rounded-xl border border-neutral-200">
      <Image
        src={productImage(product)}
        alt={product.name}
        width={400}
        height={400}
        className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
      />
      <div className="p-3">
        <p className="font-medium">{product.name}</p>
        <p className="text-sm text-neutral-500">{product.capacityMl.toLocaleString('th-TH')} มล.</p>
      </div>
    </Link>
  );
}
