import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Send, ArrowLeft } from 'lucide-react';
import beneficiaries from '../data/beneficiaries.json';
import { PageHeader, formatMoney } from '../components/common';

const empty = { recipient: '', iban: '', bank: '', country: 'Germany', amount: '', currency: 'EUR', reference: '', description: '', date: '', type: 'standard' };

export default function Transfer() {
  const { t } = useTranslation();
  const [form, setForm] = useState(empty);
  const [step, setStep] = useState('form'); // form | preview | success

  const update = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const pickBeneficiary = (b) => {
    setForm((f) => ({ ...f, recipient: b.name, iban: b.iban, bank: b.bank }));
  };

  return (
    <div className="max-w-2xl">
      <PageHeader title={t('transfer.title')} subtitle={t('transfer.subtitle')} />

      <div className="card p-5 sm:p-7">
        <AnimatePresence mode="wait">
          {step === 'form' && (
            <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-xs font-medium text-navy-400 uppercase tracking-wide mb-2">{t('transfer.recentBeneficiaries')}</p>
              <div className="flex gap-2 overflow-x-auto pb-4 mb-4 border-b border-navy-100 dark:border-white/10">
                {beneficiaries.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => pickBeneficiary(b)}
                    className="shrink-0 flex flex-col items-center gap-1.5 px-1"
                  >
                    <div className="w-11 h-11 rounded-full bg-navy-100 dark:bg-white/10 text-navy-600 dark:text-white flex items-center justify-center text-sm font-semibold">
                      {b.name.split(' ').map((n) => n[0]).join('')}
                    </div>
                    <span className="text-[11px] text-navy-500 dark:text-navy-300 max-w-[64px] truncate">{b.name.split(' ')[0]}</span>
                  </button>
                ))}
              </div>

              <form
                onSubmit={(e) => { e.preventDefault(); setStep('preview'); }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <Field label={t('transfer.recipient')} value={form.recipient} onChange={update('recipient')} required span2 />
                <Field label={t('transfer.iban')} value={form.iban} onChange={update('iban')} required mono />
                <Field label={t('transfer.bank')} value={form.bank} onChange={update('bank')} />
                <Field label={t('transfer.country')} value={form.country} onChange={update('country')} />
                <Field label={t('transfer.amount')} value={form.amount} onChange={update('amount')} type="number" required mono />
                <div>
                  <label className="block text-xs font-medium text-navy-400 mb-1.5">{t('transfer.transferType')}</label>
                  <select value={form.type} onChange={update('type')} className="w-full px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 text-sm outline-none focus-ring">
                    <option value="standard">{t('transfer.standard')}</option>
                    <option value="instant">{t('transfer.instant')}</option>
                    <option value="scheduled">{t('transfer.scheduled')}</option>
                  </select>
                </div>
                <Field label={t('transfer.reference')} value={form.reference} onChange={update('reference')} span2 />
                <Field label={t('transfer.description')} value={form.description} onChange={update('description')} span2 />
                <Field label={t('transfer.transferDate')} value={form.date} onChange={update('date')} type="date" />

                <div className="sm:col-span-2 pt-2">
                  <button type="submit" className="w-full py-3.5 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-semibold text-sm flex items-center justify-center gap-2 hover:brightness-110 transition">
                    <Send size={16} /> {t('transfer.preview')}
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {step === 'preview' && (
            <motion.div key="preview" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              <div className="space-y-1 mb-6">
                {[
                  [t('transfer.recipient'), form.recipient],
                  [t('transfer.iban'), form.iban],
                  [t('transfer.bank'), form.bank || '—'],
                  [t('transfer.amount'), formatMoney(parseFloat(form.amount || 0), form.currency)],
                  [t('transfer.reference'), form.reference || '—'],
                  [t('transfer.transferType'), t(`transfer.${form.type}`)],
                ].map(([l, v]) => (
                  <div key={l} className="flex justify-between py-2.5 border-b border-navy-50 dark:border-white/5 text-sm">
                    <span className="text-navy-400">{l}</span>
                    <span className="text-navy-800 dark:text-white font-medium">{v}</span>
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep('form')} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-navy-200 dark:border-white/15 text-sm font-medium hover:bg-navy-50 dark:hover:bg-white/5">
                  <ArrowLeft size={15} /> {t('transfer.back')}
                </button>
                <button onClick={() => setStep('success')} className="flex-1 py-3 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-semibold text-sm hover:brightness-110">
                  {t('transfer.submit')}
                </button>
              </div>
            </motion.div>
          )}

          {step === 'success' && (
            <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-6">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 12 }} className="w-16 h-16 mx-auto rounded-full bg-pos/10 text-pos flex items-center justify-center mb-4">
                <CheckCircle2 size={32} />
              </motion.div>
              <h3 className="font-display text-xl text-navy-900 dark:text-white mb-2">{t('transfer.successTitle')}</h3>
              <p className="text-sm text-navy-400 mb-6 max-w-sm mx-auto">
                {t('transfer.successBody', { amount: formatMoney(parseFloat(form.amount || 0), form.currency), recipient: form.recipient })}
              </p>
              <button
                onClick={() => { setForm(empty); setStep('form'); }}
                className="px-6 py-3 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-semibold text-sm hover:brightness-110"
              >
                {t('transfer.newTransfer')}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Field({ label, span2, mono, ...props }) {
  return (
    <div className={span2 ? 'sm:col-span-2' : ''}>
      <label className="block text-xs font-medium text-navy-400 mb-1.5">{label}</label>
      <input
        {...props}
        className={`w-full px-3 py-2.5 rounded-xl bg-navy-50 dark:bg-white/5 border border-transparent focus:border-gold-500 text-sm outline-none focus-ring ${mono ? 'font-tabular' : ''}`}
      />
    </div>
  );
}
