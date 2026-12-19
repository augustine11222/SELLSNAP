'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import styles from '../dashboard.module.css';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export default function NewProductView({ onBack }: { onBack: () => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [nameFocused, setNameFocused] = useState(false);
  const [price, setPrice] = useState('');
  const [priceFocused, setPriceFocused] = useState(false);
  const [description, setDescription] = useState('');
  const [descriptionFocused, setDescriptionFocused] = useState(false);

  const nameError = nameFocused
    ? name.trim() === ''
      ? 'Field cannot be empty'
      : name.trim().length < 2
        ? 'Name must be at least 2 characters'
        : null
    : null;

  const priceNum = parseFloat(price);
  const priceError = priceFocused
    ? price.trim() === ''
      ? 'Field cannot be empty'
      : isNaN(priceNum) || priceNum <= 0
        ? 'Enter a valid price greater than 0'
        : null
    : null;

  const descriptionError = descriptionFocused
    ? description.trim() === ''
      ? 'Field cannot be empty'
      : description.trim().length < 2
        ? 'Description must be at least 2 characters'
        : null
    : null;

  function handleImageClick() {
    fileInputRef.current?.click();
  }

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE) {
      setImageError('Image must be less than 5MB');
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    setImageError(null);
    setImageFile(file);

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (nameError || priceError || descriptionError || imageError) return;

    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.set('name', name.trim());
    formData.set('price', price);
    formData.set('description', description.trim());
    if (imageFile) {
      formData.set('image', imageFile);
    }

    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        body: formData,
      });
      const result = await res.json();

      if (result?.error) {
        setError(typeof result.error === 'string' ? result.error : 'Please check your input.');
        setIsLoading(false);
      } else {
        onBack();
      }
    } catch {
      setError('Failed to create product. Please try again.');
      setIsLoading(false);
    }
  }

  return (
    <div className={styles.formContainer}>
      <h3 className={styles.sectionTitle}>Create New Product</h3>
      {error && <div className={styles.error}>{error}</div>}

      <form className={styles.productForm} onSubmit={handleSubmit}>
        <div className={styles.inputGroup}>
          <label className={styles.label}>Product Name</label>
          <input
            className={`${styles.input} ${nameError ? styles.inputError : ''}`}
            name="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={() => setNameFocused(true)}
            onBlur={() => setNameFocused(false)}
            required
          />
          {nameError && <span className={styles.fieldError}>{nameError}</span>}
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Price (₦)</label>
          <input
            className={`${styles.input} ${priceError ? styles.inputError : ''}`}
            name="price"
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            onFocus={() => setPriceFocused(true)}
            onBlur={() => setPriceFocused(false)}
            min="0.01"
            step="0.01"
            required
          />
          {priceError && <span className={styles.fieldError}>{priceError}</span>}
        </div>

        <div className={styles.inputGroup}>
          <label className={styles.label}>Description</label>
          <textarea
            className={`${styles.textarea} ${descriptionError ? styles.inputError : ''}`}
            name="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onFocus={() => setDescriptionFocused(true)}
            onBlur={() => setDescriptionFocused(false)}
            required
          />
          {descriptionError && <span className={styles.fieldError}>{descriptionError}</span>}
        </div>

        <div className={styles.imageUpload}>
          <label className={styles.label}>Product Image</label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
          <div className={styles.dropzone} onClick={handleImageClick} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleImageClick(); }}>
            {imagePreview ? (
              <Image src={imagePreview} alt="Product preview" width={0} height={0} sizes="100vw" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '12px', objectFit: 'cover', width: 'auto', height: 'auto' }} unoptimized />
            ) : (
              <>
                <span>📸</span>
                <p style={{ font: 'var(--font-body-medium)', color: 'var(--color-onSurfaceVariant)', margin: 0 }}>Click to upload product image (max 5MB)</p>
              </>
            )}
          </div>
          {imageError && <span className={styles.fieldError}>{imageError}</span>}
        </div>

        <div className={styles.formActions}>
          <button type="button" className={styles.secondaryBtn} onClick={onBack}>
            Cancel
          </button>
          <button type="submit" className={styles.primaryBtn} disabled={isLoading}>
            {isLoading ? 'Creating...' : 'Create Product Link'}
          </button>
        </div>
      </form>
    </div>
  );
}
