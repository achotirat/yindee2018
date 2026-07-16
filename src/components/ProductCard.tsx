import Link from 'next/link';
import Image from 'next/image';
import type { Product } from '@/lib/schema';
import { productImage } from '@/lib/product-image';

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col gap-2 no-underline lg:gap-2.5"
    >
      <div className="aspect-square overflow-hidden rounded-xl bg-surface-blue outline outline-0 outline-primary/40 transition-all duration-200 ease-out group-hover:shadow-[0_4px_16px_rgba(35,75,140,.35)] group-hover:outline-2 lg:rounded-[14px]">
        <Image
          src={productImage(product)}
          alt={product.name}
          width={400}
          height={400}
          className="h-full w-full object-cover transition-transform duration-200 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div>
        <p className="text-[13.5px] font-semibold leading-[1.35] text-ink lg:text-[15px]">
          {product.name}
        </p>
        <p className="text-xs text-muted lg:text-[13px]">
          ความจุ {product.capacityMl} ml
        </p>
      </div>
    </Link>
  );
}
