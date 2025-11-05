
"use client";

import React from 'react';
// We no longer need client-side auth checks here, as middleware handles it.

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The middleware has already protected this route.
  // We can just render the children.
  return <div className="animate-fade-in">{children}</div>;
}
