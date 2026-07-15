import fs from 'node:fs';
import path from 'node:path';
import { ProductSchema, CategorySchema, type Product, type Category } from './schema';

export function loadCatalog(
  dataDir: string = path.join(process.cwd(), 'data'),
  publicDir: string = path.join(process.cwd(), 'public'),
): { products: Product[]; categories: Category[] } {
  const categoriesRaw = JSON.parse(fs.readFileSync(path.join(dataDir, 'categories.json'), 'utf8'));
  const categories = CategorySchema.array().parse(categoriesRaw);
  const catSlugs = new Set(categories.map((c) => c.slug));

  const productsDir = path.join(dataDir, 'products');
  const products: Product[] = [];
  const seen = new Set<string>();
  for (const file of fs.readdirSync(productsDir).filter((f) => f.endsWith('.json')).sort()) {
    const full = path.join(productsDir, file);
    let product: Product;
    try {
      product = ProductSchema.parse(JSON.parse(fs.readFileSync(full, 'utf8')));
    } catch (err) {
      throw new Error(`Invalid product file ${full}:\n${err instanceof Error ? err.message : String(err)}`);
    }
    if (!catSlugs.has(product.category)) {
      throw new Error(`Invalid product file ${full}: unknown category "${product.category}"`);
    }
    if (seen.has(product.slug)) throw new Error(`Duplicate product slug "${product.slug}" (${full})`);
    seen.add(product.slug);
    for (const img of product.images) {
      const imgPath = path.join(publicDir, 'products', product.slug, img);
      if (!fs.existsSync(imgPath)) throw new Error(`Missing image for ${full}: ${imgPath} (${img})`);
    }
    products.push(product);
  }
  return { products, categories };
}

let cache: { products: Product[]; categories: Category[] } | null = null;
function catalog() {
  cache ??= loadCatalog();
  return cache;
}

export const getProducts = (): Product[] => catalog().products.filter((p) => p.available);
export const getProduct = (slug: string): Product | undefined => getProducts().find((p) => p.slug === slug);
export const getCategories = (): Category[] => catalog().categories;
export const getFeaturedProducts = (): Product[] => getProducts().filter((p) => p.featured);
export { productImage } from './product-image';
