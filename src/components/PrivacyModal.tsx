import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { DataMode } from '../lib/repository';

interface PrivacyModalProps {
  dataMode: DataMode;
  onClose: () => void;
}

export function PrivacyModal({ dataMode, onClose }: PrivacyModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2C41]/45 backdrop-blur-[2px] px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="paper-surface relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-[3px] p-6 sm:p-10"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close privacy note"
          className="cursor-pointer absolute right-5 top-5 rounded-sm p-1.5 text-[#56657A] hover:bg-[#253B56]/8 hover:text-[#253B56]"
        >
          <X className="h-4 w-4" />
        </button>

        <p className="text-xs font-medium tracking-[0.14em] text-[#56657A]">
          Privacy &amp; Safety
        </p>
        <h2 id="privacy-modal-title" className="mt-2 font-serif text-3xl text-[#253B56]">
          Quiet by design. Anonymous by default.
        </h2>

        <div className="mt-6 space-y-5 text-sm leading-[1.75] text-[#3E5166]">
          <section>
            <h3 className="font-serif text-lg text-[#253B56]">Anonymous identity</h3>
            <p className="mt-1">
              AFTERWORDS never asks for your name, email address, or a password. When you visit, a private anonymous identity is linked to your browser so you can view your sent letters, read anonymous replies, and keep saved letters.
            </p>
            <p className="mt-2">
              Please note: if you clear your browser data, use private browsing, or switch devices, your anonymous letters and replies cannot be recovered.
            </p>
          </section>

          <section>
            <h3 className="font-serif text-lg text-[#253B56]">Anonymous replies</h3>
            <p className="mt-1">
              Readers may leave one short anonymous reply (up to 200 characters) per letter. The original writer never sees who replied, and there are no public comment threads.
            </p>
          </section>

          <section>
            <h3 className="font-serif text-lg text-[#253B56]">Daily reading rhythm</h3>
            <p className="mt-1">
              Each visitor may discover up to 5 unique paper airplanes per day. Reopening a letter you already caught today does not count against your limit.
            </p>
          </section>

          <section>
            <h3 className="font-serif text-lg text-[#253B56]">Staying safe</h3>
            <p className="mt-1">
              Never include phone numbers, physical addresses, social handles, passwords, or identifying details inside your letters or replies. You may delete your own sent letters at any time and report any letter or reply that feels unsafe.
            </p>
          </section>

          <section className="border-t border-[#D8C8AD]/70 pt-4">
            <h3 className="font-serif text-lg text-[#253B56]">Storage mode</h3>
            {dataMode === 'supabase' ? (
              <p className="mt-1">
                Connected to Supabase with anonymous authentication and Row Level Security. Private ownership IDs are kept separate from public letter content.
              </p>
            ) : (
              <p className="mt-1">
                Currently running in local demo mode. Your letters, replies, saved collection, and sample sky planes are stored only inside this browser&rsquo;s local storage and are not synced to the cloud. Connect <span className="font-medium text-[#253B56]">VITE_SUPABASE_URL</span> and <span className="font-medium text-[#253B56]">VITE_SUPABASE_ANON_KEY</span> to enable live cloud sharing.
              </p>
            )}
          </section>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-sm bg-[#253B56] px-6 py-2.5 text-sm font-medium text-[#F8FAFC] hover:bg-[#1B2C41]"
          >
            Close
          </button>
        </div>
      </motion.div>
    </div>
  );
}
