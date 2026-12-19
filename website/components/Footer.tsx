import Link from 'next/link';
import { Github, ExternalLink, Heart } from 'lucide-react';
import { typingGuidePath, typingGuideSlugs, typingGuides } from '@/content/typing-guides';

export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="border-t border-gray-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <img
                src="/logo.png"
                alt="BhaSha IME Logo"
                className="w-8 h-8 object-contain"
              />
              <span className="font-semibold text-gray-900">BhaSha IME</span>
            </div>
            <p className="text-sm text-gray-600 max-w-sm">
              Real-time Indian language transliteration for React applications.
              Type in English, get beautiful Indian scripts.
            </p>
          </div>

          {/* Product */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Product
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="/docs"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Documentation
                </Link>
              </li>
              <li>
                <Link
                  href="/#demo"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Live Demo
                </Link>
              </li>
              <li>
                <Link
                  href="/docs#examples"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Examples
                </Link>
              </li>
            </ul>
          </div>

          {/* Languages & Keyboards */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Languages & Keyboards
            </h3>
            <ul className="space-y-3">
              {typingGuideSlugs.map(guide => (
                <li key={guide}>
                  <Link
                    href={typingGuidePath(guide)}
                    className="text-sm text-gray-600 hover:text-gray-900 hover:underline"
                  >
                    {typingGuides[guide].title}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/keyboards" className="text-sm text-gray-600 hover:text-gray-900 hover:underline">
                  Indian Language IME
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Resources
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="https://github.com/hironate/bhaShaIME"
                  target="_blank"
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <Github size={14} />
                  <span>GitHub</span>
                </Link>
              </li>
              <li>
                <Link
                  href="https://www.npmjs.com/package/@bhashaime/core"
                  target="_blank"
                  className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  <ExternalLink size={14} />
                  <span>npm Package</span>
                </Link>
              </li>
              <li>
                <Link
                  href="https://github.com/hironate/bhaShaIME/issues"
                  target="_blank"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Report Issues
                </Link>
              </li>
            </ul>
          </div>

          {/* Community */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">
              Community
            </h3>
            <ul className="space-y-3">
              <li>
                <Link
                  href="https://github.com/hironate/bhaShaIME/discussions"
                  target="_blank"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Discussions
                </Link>
              </li>
              <li>
                <Link
                  href="https://github.com/hironate/bhaShaIME/blob/main/CONTRIBUTING.md"
                  target="_blank"
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  Contributing
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-600">
            © {currentYear} BhaSha IME. Built with{' '}
            <Heart size={14} className="inline text-red-500" /> for the Indian
            language community.
          </p>
          <p className="text-sm text-gray-600 mt-4 md:mt-0">
            Open source under MIT License
          </p>
        </div>
      </div>
    </footer>
  );
}
