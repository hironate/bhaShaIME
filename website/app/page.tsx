import Link from 'next/link';
import {
  ArrowRight,
  Download, Laptop, Monitor, Terminal,
  Code,
  Zap,
  Languages,
  Shield,
  Cpu,
  Users,
  Github,
} from 'lucide-react';
import LiveDemo from '@/components/LiveDemo';
import CodeExample from '@/components/CodeExample';

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section id="downloads" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-16">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
            Free & Open Source{' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Indian Language
            </span>{' '}
            Typing Software
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Type in 23 Indian languages with a Roman keyboard. Choose a layout,
            type offline, and use a configurable shortcut to switch back to English.
          </p>
        </div>

        <div className="mt-8 mx-auto max-w-6xl">
        <div className="grid md:grid-cols-3 gap-5">
          {[
            {os:'macOS', Icon:Laptop, arch:'Apple silicon & Intel · macOS 12+', file:'Bhasha-macOS.dmg',
              instructions:'Run Install Bhasha, then open Bhasha Pad. Choose English or an Indic layout from the Bhasha menu in the macOS menu bar.',
              note:'The menu uses a Bhasha input source. If none is available, add Bhasha Indic in Keyboard settings. This preview is unnotarized.'},
            {os:'Windows', Icon:Monitor, arch:'64-bit Intel & AMD · Portable', file:'Bhasha-Windows-x64.exe',
              instructions:'Run the app and choose a language from the Bhasha taskbar icon. Open the composer or press Ctrl + Alt + B, then press Enter to insert your text.',
              note:'Unsigned preview. F9 switches to English and back inside the composer.'},
            {os:'Linux', Icon:Terminal, arch:'Debian & Ubuntu · amd64', file:'Bhasha-Linux-amd64.deb',
              instructions:'Open the package with your software installer. Restart IBus, then add your preferred Bhasha layout in input settings.',
              note:'Requires an IBus desktop session and glibc 2.31 or later.'},
          ].map(({os, Icon, arch, file, instructions, note}) => (
            <article key={os} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="flex items-center gap-3 text-xl font-semibold"><Icon className="text-blue-600" aria-hidden />{os}</h3>
              <p className="mt-2 text-sm text-gray-500">{arch}</p>
              <p className="my-5 text-gray-700 leading-relaxed">{instructions}</p>
              <p className="mt-auto mb-4 text-sm text-gray-500">{note}</p>
              <a href={`/downloads/${file}`} download className="btn-primary flex items-center justify-center gap-2">
                <Download size={17} aria-hidden /> Download for {os} (.{file.split('.').pop()})
              </a>
            </article>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm text-blue-700">
          <a href="/downloads/SHA256SUMS" download>Download SHA-256 checksums</a>
          <Link href="#demo">Try the typing demo →</Link>
        </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Built for modern React apps
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Everything you need to add Indian language support to your React
              application
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                <Zap className="text-blue-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Real-time
              </h3>
              <p className="text-gray-600 text-sm">
                Instant transliteration as you type. No delays, no loading
                states.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                <Languages className="text-purple-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Multi-language
              </h3>
              <p className="text-gray-600 text-sm">
                Gujarati, Hindi, and more Indian languages with proper script
                support.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                <Code className="text-green-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                TypeScript
              </h3>
              <p className="text-gray-600 text-sm">
                Full TypeScript support with comprehensive type definitions.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                <Shield className="text-orange-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Tested
              </h3>
              <p className="text-gray-600 text-sm">
                137+ comprehensive tests ensuring reliability and accuracy.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4">
                <Cpu className="text-red-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Lightweight
              </h3>
              <p className="text-gray-600 text-sm">
                Minimal bundle size with tree-shakable exports and no
                dependencies.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200">
              <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-4">
                <Users className="text-indigo-600" size={24} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Flexible
              </h3>
              <p className="text-gray-600 text-sm">
                Hook, components, or direct class usage. Choose what works for
                you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Open Source Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Free and Open-Source for Everyone
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              BhaSha IME is committed to breaking down language barriers. Our
              software is, and always will be, free and open-source.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Shield className="text-green-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Truly Free
              </h3>
              <p className="text-gray-600 text-sm">
                No hidden costs, no premium versions. Use it for personal or
                commercial projects without any fees.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg border border-gray-200 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Github className="text-blue-600" size={32} />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Open Source
              </h3>
              <p className="text-gray-600 text-sm">
                The code is publicly available on GitHub. We encourage you to
                contribute, inspect, and customize it to your needs.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Live Demo */}
      <section id="demo" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Try it yourself
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience real-time transliteration in action
            </p>
          </div>

          <LiveDemo />
        </div>
      </section>

      {/* Code Examples */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Simple to integrate
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Just a few lines of code to get started
            </p>
          </div>

          <CodeExample />
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to add Indian language support?
          </h2>
          <p className="text-lg text-gray-600 mb-8">
            Get started in minutes with our comprehensive documentation and
            examples.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/docs"
              className="btn-primary inline-flex items-center space-x-2"
            >
              <span>Read Documentation</span>
              <ArrowRight size={16} />
            </Link>
            <Link
              href="https://github.com/hironate/bhaShaIME"
              target="_blank"
              className="btn-secondary"
            >
              View on GitHub
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
