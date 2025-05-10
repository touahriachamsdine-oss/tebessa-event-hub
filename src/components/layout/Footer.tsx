
import React, { memo } from 'react'; // Import memo

const Footer = memo(function Footer() {
  return (
    <footer className="bg-card shadow-sm py-6 mt-auto">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} Tebessa University Incubator. All rights reserved.
        </p>
      </div>
    </footer>
  );
});

export default Footer;
