import { useTranslation } from 'react-i18next';
import { Pencil } from 'lucide-react';
import { PageHeader } from '../components/common';

export default function Profile() {
  const { t } = useTranslation();

  const fields = [
    [t('profile.fullName'), 'Marina Wishart'],
    [t('profile.dob'), '11.07.1993'],
    [t('profile.address'), 'Lerchenstraße 110a, Germany'],
    [t('profile.phone'), '+49 155 103 41979'],
    [t('profile.nationality'), 'German'],
    [t('profile.occupation'), 'Military personnel'],
    [t('profile.language'), 'Deutsch / English'],
    [t('profile.customerSince'), 'March 2018'],
  ];

  return (
    <div className="max-w-2xl">
      <PageHeader
        title={t('profile.title')}
        subtitle={t('profile.subtitle')}
        action={
          <button className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-navy-200 dark:border-white/15 text-sm font-medium hover:bg-navy-50 dark:hover:bg-white/5">
            <Pencil size={14} /> {t('profile.edit')}
          </button>
        }
      />

      <div className="card p-6 sm:p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-navy-600 to-navy-900 flex items-center justify-center text-white text-2xl font-semibold shrink-0">
            MW
          </div>
          <div>
            <p className="font-display text-xl text-navy-900 dark:text-white">Marina Wishart</p>
            <p className="text-sm text-navy-400">{t('topbar.profileSub')} · #4821 0357</p>
          </div>
        </div>

        <h3 className="font-display text-lg text-navy-900 dark:text-white mb-3">{t('profile.personalDetails')}</h3>
        <div className="divide-y divide-navy-50 dark:divide-white/5">
          {fields.map(([label, value]) => (
            <div key={label} className="flex justify-between py-3 text-sm">
              <span className="text-navy-400">{label}</span>
              <span className="text-navy-800 dark:text-white font-medium text-right">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
