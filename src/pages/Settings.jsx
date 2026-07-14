import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Moon, Bell, ShieldCheck, Accessibility, Lock } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { PageHeader } from '../components/common';

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`w-11 h-6 rounded-full transition-colors relative shrink-0 focus-ring ${checked ? 'bg-navy-900 dark:bg-gold-500' : 'bg-navy-200 dark:bg-white/15'}`}
    >
      <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
    </button>
  );
}

function Row({ label, children }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-navy-50 dark:border-white/5 last:border-0">
      <span className="text-sm text-navy-700 dark:text-navy-100">{label}</span>
      {children}
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center gap-2 mb-1">
        <Icon size={17} className="text-gold-600" />
        <h3 className="font-display text-lg text-navy-900 dark:text-white">{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
}

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [email, setEmail] = useState(true);
  const [push, setPush] = useState(true);
  const [sms, setSms] = useState(false);
  const [twoFa, setTwoFa] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [largerText, setLargerText] = useState(false);
  const [dataSharing, setDataSharing] = useState(false);

  const changeLang = (lng) => { i18n.changeLanguage(lng); localStorage.setItem('nk_lang', lng); };

  return (
    <div className="max-w-2xl space-y-6">
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />

      <Section icon={Globe} title={t('settings.language')}>
        <div className="flex gap-2 mt-2">
          <button onClick={() => changeLang('en')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'en' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇬🇧 English</button>
          <button onClick={() => changeLang('de')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'de' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇩🇪 Deutsch</button>
          <button onClick={() => changeLang('fr')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'fr' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇫🇷 Français</button>
          <button onClick={() => changeLang('nl')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'nl' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇳🇱 Nederlands</button>
          <button onClick={() => changeLang('pt')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'pt' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇵🇹 Português</button>
          <button onClick={() => changeLang('es')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${i18n.language === 'es' ? 'bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>🇪🇸 Español</button>
        </div>
      </Section>

      <Section icon={Moon} title={t('settings.theme')}>
        <div className="flex gap-2 mt-2">
          <button onClick={() => setTheme('light')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${theme === 'light' ? 'bg-navy-900 text-white border-transparent' : 'border-navy-200 dark:border-white/15'}`}>{t('settings.light')}</button>
          <button onClick={() => setTheme('dark')} className={`px-4 py-2 rounded-xl text-sm font-medium border ${theme === 'dark' ? 'bg-gold-500 text-navy-900 border-transparent' : 'border-navy-200 dark:border-white/15'}`}>{t('settings.dark')}</button>
        </div>
      </Section>

      <Section icon={Bell} title={t('settings.notificationsSection')}>
        <Row label={t('settings.emailNotifications')}><Toggle checked={email} onChange={setEmail} /></Row>
        <Row label={t('settings.pushNotifications')}><Toggle checked={push} onChange={setPush} /></Row>
        <Row label={t('settings.smsNotifications')}><Toggle checked={sms} onChange={setSms} /></Row>
      </Section>

      <Section icon={ShieldCheck} title={t('settings.security')}>
        <Row label={t('settings.twoFactor')}><Toggle checked={twoFa} onChange={setTwoFa} /></Row>
        <Row label={t('settings.changePassword')}>
          <button className="text-sm font-medium text-gold-600 hover:text-gold-500 flex items-center gap-1"><Lock size={13} /> {t('settings.changePassword')}</button>
        </Row>
      </Section>

      <Section icon={Accessibility} title={t('settings.accessibility')}>
        <Row label={t('settings.reduceMotion')}><Toggle checked={reduceMotion} onChange={setReduceMotion} /></Row>
        <Row label={t('settings.largerText')}><Toggle checked={largerText} onChange={setLargerText} /></Row>
      </Section>

      <Section icon={ShieldCheck} title={t('settings.privacy')}>
        <Row label={t('settings.dataSharing')}><Toggle checked={dataSharing} onChange={setDataSharing} /></Row>
      </Section>

      <button className="px-6 py-3 rounded-xl bg-navy-900 dark:bg-gold-500 text-white dark:text-navy-900 font-semibold text-sm hover:brightness-110">
        {t('settings.save')}
      </button>
    </div>
  );
}
