'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from '../dashboard.module.css';
import ProductActions from '../products/ProductActions';

interface Product {
  id: string;
  name: string;
  priceKobo: number;
  isActive: boolean;
  slug: string;
  imageUrl: string;
  createdAt: string;
}

export default function ProductsView({ onCreate }: { onCreate: () => void }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className={styles.emptyState}><p>Loading products...</p></div>;
  }

  return (
    <div className={styles.productsContainer}>
      <div className={styles.productsHeader}>
        <h3 className={styles.sectionTitle}>Your Products</h3>
        <button className={styles.primaryBtn} onClick={onCreate}>+ New Product</button>
      </div>

      {products.length === 0 ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>🛍️</span>
          <p>You haven&apos;t created any products yet.</p>
          <button className={styles.primaryBtn} onClick={onCreate}>
            Create Your First Product
          </button>
        </div>
      ) : (
        <div className={styles.productsList}>
          {products.map((product) => (
            <div key={product.id} className={styles.productCard}>
              <div className={styles.productImagePlaceholder} style={{ position: 'relative' }}>
                {product.imageUrl && product.imageUrl !== '/images/hero.png' ? (
                  <Image src={product.imageUrl} alt={product.name} fill unoptimized style={{ objectFit: 'cover' }} />
                ) : (
                  <span className={styles.productIcon}>📸</span>
                )}
              </div>
              <div className={styles.productInfo}>
                <h4 className={styles.productName}>{product.name}</h4>
                <p className={styles.productPrice}>
                  {new Intl.NumberFormat('en-NG', {
                    style: 'currency',
                    currency: 'NGN',
                  }).format(product.priceKobo / 100)}
                </p>
                <div className={styles.productMeta}>
                  <span className={product.isActive ? styles.statusActive : styles.statusInactive}>
                    {product.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className={styles.productDate}>
                    {new Intl.DateTimeFormat('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    }).format(new Date(product.createdAt))}
                  </span>
                </div>
              </div>
              <ProductActions slug={product.slug} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
