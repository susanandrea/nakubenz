import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { ChevronDown, MessageCircle, Send } from 'lucide-react';
import { PageHeader, StatusPill } from '../components/common';

const faqKeys = ['faq1', 'faq2', 'faq3', 'faq4'];

export default function Support() {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState(null);
  const [sent, setSent] = useState(false);

  const tickets = [
    { id: 'TCK-2291', subject: 'Karte nicht angekommen', status: t('support.open') },
    { id: 'TCK-2104', subject: 'Frage zu SEPA-Überweisung', status: t('support.resolved') },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <PageHeader title={t('support.title')} subtitle={t('support.subtitle')} />

        <div className="card p-5 sm:p-6 mb-6">
          <h3 className="font-display text-lg text-navy-900 dark:text-white mb-3">{t('support.faqTitle')}</h3>
          <div className="divide-y divide-navy-50 dark:divide-white/5">
            {faqKeys.map((k) => (
              <div key={k}>
                <button
                  onClick={() => setOpenFaq(openFaq === k ? null : k)}
                  className="w-full flex items-center justify-between py-3.5 text-left text-sm font-medium text-navy-800 dark:text-white"
                >
                  {t(`support.${k}q`)}
                  <ChevronDown size={16} className={`text-navy-400 transition-transform ${openFaq === k ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === k && (
                  <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-sm text-navy-400 pb-3.5">
                    {t(`support.${k}a`)}
                  </motion.p>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h3 className="font-display text-lg text-navy-900 dark:text-white mb-4">{t('support.contactTitle')}</h3>
          {sent ? (
            <p className="text-sm text-pos">{t('payments.successBody')}</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input required placeholder={t('support.name')} className="px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 text-sm outline-none focus-ring" />
              <input required type="email" placeholder={t('support.email')} className="px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 text-sm outline-none focus-ring" />
              <input required placeholder={t('support.subject')} className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 text-sm outline-none focus-ring" />
              <textarea required placeholder={t('support.message')} rows={4} className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 text-sm outline-none focus-ring resize-none" />
              <button type="submit" className="sm:col-span-2 flex items-center justify-center gap-2 py-3 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-semibold text-sm hover:brightness-110">
                <Send size={15} /> {t('support.sendMessage')}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="card p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle size={18} className="text-gold-600" />
            <h3 className="font-display text-lg text-navy-900 dark:text-white">{t('support.chatTitle')}</h3>
          </div>
          <p className="text-sm text-navy-400 mb-4">{t('support.chatBody')}</p>
          <button className="w-full py-2.5 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 text-sm font-semibold hover:brightness-110">
            {t('support.startChat')}
          </button>
        </div>

        <div className="card p-5 sm:p-6">
          <h3 className="font-display text-lg text-navy-900 dark:text-white mb-4">{t('support.ticketsTitle')}</h3>
          <div className="space-y-3">
            {tickets.map((tk) => (
              <div key={tk.id} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-navy-800 dark:text-white">{tk.subject}</p>
                  <p className="text-xs text-navy-400">{tk.id}</p>
                </div>
                <StatusPill status={tk.status === t('support.resolved') ? 'Completed' : 'Pending'} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
