export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-green-700 text-white mt-16">
      <div className="container mx-auto px-6 py-10 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {/* ====== Company Info ====== */}
        <div>
          <h2 className="text-2xl font-bold mb-2">VitalMix</h2>
          <p className="text-sm opacity-90 mb-3">
            Your trusted source for healthy, natural, and energizing mixes for
            every lifestyle.
          </p>
          <p className="text-sm text-green-100">
            © {year} VitalMix — All Rights Reserved.
          </p>
        </div>

        {/* ====== Company Links ====== */}
        <div>
          <h3 className="font-semibold text-lg mb-3 border-b border-green-500 pb-1">
            Company
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="/about" className="hover:text-green-200 transition">
                About Us
              </a>
            </li>
            <li>
              <a href="/careers" className="hover:text-green-200 transition">
                Careers
              </a>
            </li>
            <li>
              <a href="/contact" className="hover:text-green-200 transition">
                Contact
              </a>
            </li>
          </ul>
        </div>

        {/* ====== Help Links ====== */}
        <div>
          <h3 className="font-semibold text-lg mb-3 border-b border-green-500 pb-1">
            Help
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a href="/faq" className="hover:text-green-200 transition">
                FAQs
              </a>
            </li>
            <li>
              <a href="/shipping" className="hover:text-green-200 transition">
                Shipping & Delivery
              </a>
            </li>
            <li>
              <a href="/returns" className="hover:text-green-200 transition">
                Returns & Refunds
              </a>
            </li>
          </ul>
        </div>

        {/* ====== Connect / Social Media ====== */}
        <div>
          <h3 className="font-semibold text-lg mb-3 border-b border-green-500 pb-1">
            Connect
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <a
                href="mailto:support@vitalmix.com"
                className="hover:text-green-200 transition"
              >
                support@vitalmix.com
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-green-200 transition"
              >
                Instagram
              </a>
            </li>
            <li>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-green-200 transition"
              >
                Facebook
              </a>
            </li>
            <li>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-green-200 transition"
              >
                Twitter / X
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* ====== Bottom Bar ====== */}
      <div className="border-t border-green-600 mt-6 text-center text-sm text-green-100 py-4">
        Designed with ❤️ by the VitalMix Team
      </div>
    </footer>
  );
}
