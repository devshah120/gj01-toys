export const NAV = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/shop', label: 'Categories', mega: true },
  { to: '/shop?sort=newest', label: 'New Arrivals' },
  { to: '/shop?badge=Bestseller', label: 'Best Sellers' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
] as const;

/** Placeholder contact details. Replace with the real ones before launch. */
export const CONTACT = { email: 'hello@example.com', phone: '+91 00000 00000', address: 'Ahmedabad, Gujarat, India' };
