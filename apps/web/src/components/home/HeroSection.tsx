import '@fontsource/inter/600.css';
import { useState } from 'react';
import { motion, type Variants } from 'framer-motion';
import { ArrowUpRight, X } from 'lucide-react';

const fadeDown: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: custom * 0.1, duration: 0.5, ease: [0.22, 1, 0.36, 1] },
  }),
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: custom * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  }),
};

const stats = [
  { value: '300', label: 'CRAFTED\nBRANDS' },
  { value: '200', label: 'DIGITAL\nPRODUCTS' },
  { value: '100', label: 'VENTURES\nFUNDED' },
];

const navLinks = ['Story', 'Expertise', 'Studios', 'Feedback'];
const headingWords = ['Fearless', 'Vision', 'Delivered'];

export function HeroSection() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="relative min-h-screen flex flex-col font-['Inter',sans-serif] font-semibold uppercase tracking-widest text-black bg-black">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source
          src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260517_222138_3e3205be-3364-417b-a64a-bfe087acbec4.mp4"
          type="video/mp4"
        />
      </video>

      <div className="relative z-10 flex flex-col min-h-screen bg-black/20">
        <nav className="flex items-center justify-between px-5 sm:px-8 md:px-12 pt-5 md:pt-6">
          <motion.div
            custom={0}
            variants={fadeDown}
            initial="hidden"
            animate="visible"
            className="h-8 w-8 rounded-full border-2 flex items-center justify-center"
            style={{ borderColor: '#5E0ED7' }}
          >
            <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#5E0ED7' }} />
          </motion.div>

          <div className="hidden md:flex items-center gap-8 lg:gap-12">
            {navLinks.map((link, i) => (
              <motion.a
                key={link}
                custom={i + 1}
                variants={fadeDown}
                initial="hidden"
                animate="visible"
                href="#"
                className="text-[14px] font-semibold tracking-widest uppercase text-black hover:opacity-60 transition-opacity"
              >
                {link}
              </motion.a>
            ))}
          </div>

          <motion.button
            custom={5}
            variants={fadeDown}
            initial="hidden"
            animate="visible"
            onClick={() => setMenuOpen(true)}
            className="h-9 w-9 rounded-full bg-black flex flex-col items-center justify-center gap-[3px]"
          >
            <span className="w-4 h-[2px] bg-white block" />
            <span className="w-4 h-[2px] bg-white block" />
            <span className="w-4 h-[2px] bg-white block" />
          </motion.button>
        </nav>

        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-white flex flex-col p-5 sm:p-8 md:p-12"
          >
            <div className="flex items-center justify-between">
              <div
                className="h-8 w-8 rounded-full border-2 flex items-center justify-center"
                style={{ borderColor: '#5E0ED7' }}
              >
                <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: '#5E0ED7' }} />
              </div>
              <button
                onClick={() => setMenuOpen(false)}
                className="h-9 w-9 rounded-full bg-black flex items-center justify-center"
              >
                <X className="h-4 w-4 text-white" />
              </button>
            </div>

            <nav className="mt-16 flex flex-col gap-8">
              {navLinks.map((link) => (
                <a
                  key={link}
                  href="#"
                  className="text-3xl font-semibold tracking-widest uppercase text-black hover:text-[#5E0ED7] transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  {link}
                </a>
              ))}
            </nav>

            <div className="mt-auto pb-8">
              <a
                href="#"
                className="inline-flex items-center gap-2 text-xl font-semibold tracking-widest uppercase"
                style={{ color: '#5E0ED7' }}
              >
                Work With Us
                <ArrowUpRight className="h-5 w-5" />
              </a>
            </div>
          </motion.div>
        )}

        <div className="flex-1 flex items-center justify-end px-5 sm:px-8 md:px-12 py-8 md:py-0">
          <div className="flex items-center gap-5 sm:gap-8 md:gap-10">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.value}
                custom={i + 2}
                variants={fadeUp}
                initial="hidden"
                animate="visible"
                className="text-right"
              >
                <div className="flex items-baseline justify-end">
                  <span
                    className="font-semibold leading-none"
                    style={{ fontSize: '0.5em', color: '#5E0ED7' }}
                  >
                    +
                  </span>
                  <span
                    className="font-semibold leading-none text-black"
                    style={{ fontSize: 'clamp(1.5rem, 5vw, 3.5rem)' }}
                  >
                    {stat.value}
                  </span>
                </div>
                <p
                  className="font-semibold tracking-widest uppercase text-black whitespace-pre-line leading-tight"
                  style={{ fontSize: 'clamp(0.625rem, 1.5vw, 0.875rem)' }}
                >
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="px-5 sm:px-8 md:px-12 pb-8 md:pb-12 flex flex-col gap-6 md:gap-12">
          <div className="flex items-center justify-between gap-4">
            <motion.p
              custom={5}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="font-semibold tracking-widest uppercase text-black max-w-[130px] sm:max-w-[160px] md:max-w-xs leading-tight"
              style={{ fontSize: 'clamp(0.625rem, 1.5vw, 0.875rem)' }}
            >
              Shaping Bold<br />Visions Into Power<br />For Your Tribe
            </motion.p>
            <motion.a
              custom={6}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              href="#"
              className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap"
              style={{ color: '#5E0ED7', fontSize: 'clamp(1rem, 3vw, 1.5rem)' }}
            >
              Work With Us
              <ArrowUpRight className="h-[18px] w-[18px] sm:h-[22px] sm:w-[22px]" />
            </motion.a>
          </div>

          <div className="flex items-end justify-between gap-3 sm:gap-4">
            <motion.div
              custom={7}
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              className="w-[120px] sm:w-[180px] md:w-[280px] shrink-0"
            >
              <p
                className="font-semibold tracking-widest uppercase text-black text-left md:text-right leading-tight"
                style={{ fontSize: 'clamp(0.5625rem, 1.5vw, 0.875rem)' }}
              >
                Creative Studios Built Around Elevating Your Vision Into Striking Reality
              </p>
            </motion.div>

            <div className="text-right">
              {headingWords.map((word, i) => (
                <div key={word} className="overflow-hidden">
                  <motion.span
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{
                      delay: 0.4 + i * 0.14,
                      duration: 0.7,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="block font-semibold uppercase text-black leading-[0.88]"
                    style={{ fontSize: 'clamp(2rem, 9vw, 9rem)' }}
                  >
                    {word}
                  </motion.span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
