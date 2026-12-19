import Image from 'next/image';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import CheckoutButton from './CheckoutButton';
import styles from './product.module.css';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;

  const product = await prisma.product.findUnique({
    where: { slug },
    include: { user: true },
  });

  if (!product || !product.isActive) {
    return (
      <div className={styles.container}>
        <div className={styles.background} />
        <main className={styles.card}>
          <div className={styles.details} style={{ textAlign: 'center', padding: '60px 24px' }}>
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>🔗</div>
            <h1 className={styles.title}>Product Not Available</h1>
            <p style={{ color: '#6b7280', marginBottom: '24px' }}>
              This product doesn&apos;t exist or is no longer available.
            </p>
            <Link href="/" className={styles.payButton} style={{ display: 'inline-block', textDecoration: 'none', padding: '12px 32px' }}>
              Go Home
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const priceNaira = product.priceKobo / 100;

  return (
    <div className={styles.container}>
      <div className={styles.background} />
      
      <main className={styles.card}>
        <div className={styles.imageContainer}>
          {product.imageUrl && product.imageUrl !== '/images/hero.png' ? (
            <Image
              src={product.imageUrl}
              alt={product.name}
              className={styles.image}
              fill
              unoptimized
            />
          ) : (
            <div className={styles.imagePlaceholder}>
              <span>🛍️</span>
            </div>
          )}
        </div>

        <div className={styles.details}>
          <header className={styles.header}>
            <div className={styles.sellerInfo}>
              <span className={styles.avatar}>
                {product.user.name.charAt(0)}
              </span>
              <span className={styles.sellerName}>{product.user.businessName}</span>
            </div>
            <h1 className={styles.title}>{product.name}</h1>
            <p className={styles.price}>₦{priceNaira.toLocaleString()}</p>
          </header>

          <div className={styles.description}>
            <p>{product.description}</p>
          </div>

          <div className={styles.footer}>
            <CheckoutButton productSlug={product.slug} />
            <p className={styles.secureBadge}>
              <span className={styles.lockIcon}>🔒</span> Secure payment via Paystack
            </p>
          </div>
        </div>
      </main>

      <footer className={styles.pageFooter}>
        <p>Powered by <strong>SellSnap</strong></p>
      </footer>
    </div>
  );
}
