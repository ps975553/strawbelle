import React, { useState } from 'react';
import { Eye } from 'lucide-react';
import './ProductShoppingBenefits.css';

const benefits = [
  {
    label: 'COD Available',
    drawing: <>
      <path d="M8 13h24v15H8z M12 13V9h24v12h-4" />
      <circle cx="20" cy="20" r="3" />
      <path fill="white" d="M25 12l4-5a5 5 0 0 1 4-2h10v8h-5l-5 5a3 3 0 0 1-4-4l2-2z" />
      <path fill="white" d="M5 38h4V24a3 3 0 0 1 6 0v7l3-3a3 3 0 0 1 4 4l-7 8H5z" />
    </>,
  },
  {
    label: 'Easy Returns',
    drawing: <>
      <path d="M4 29A20 20 0 0 1 39 11l2 3 M42 7l-1 7-7-1 M44 19A20 20 0 0 1 9 37l-2-3 M6 41l1-7 7 1" />
      <path d="M13 18l11-5 11 5v13l-11 6-11-6z M13 18l11 6 11-6 M24 24v13 M19 15l11 6" />
    </>,
  },
  {
    label: 'Secure Checkout',
    drawing: <>
      <rect x="3" y="9" width="36" height="26" rx="3" />
      <path d="M3 15h36 M3 18h36 M8 29h6" />
      <path fill="white" d="M35 23l9 3v6c0 5-4 9-9 11-5-2-9-6-9-11v-6z" />
      <path d="m31 32 3 3 5-6" />
    </>,
  },
];

export function ProductShoppingBenefits() {
  const [viewerCount] = useState(() => {
    const slot = Math.floor(Math.random() * 10_000);
    if (slot < 5000) return 1;
    if (slot < 8000) return 2;
    if (slot < 8667) return 3;
    if (slot < 9333) return 4;
    return 5;
  });

  return (
    <section aria-label="Shopping benefits" className="product-benefits">
      <p className="product-benefits__viewers">
        <Eye aria-hidden="true" size={17} className="product-benefits__eye" />
        <span>{viewerCount} {viewerCount === 1 ? 'person' : 'people'} viewing this (simulated estimate)</span>
      </p>
      <ul className="product-benefits__list">
        {benefits.map(({ label, drawing }) => (
          <li key={label}>
            <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke="currentColor"
              strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" className="product-benefits__icon">
              {drawing}
            </svg>
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
