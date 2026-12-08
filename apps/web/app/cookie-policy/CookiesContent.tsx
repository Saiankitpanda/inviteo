'use client';

import React from 'react';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { localizeLegalConfig } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function CookiesContent() {
  const { locale, tr } = useAppTheme();
  const hi = locale === 'hi';
  const L = (en: React.ReactNode, hiNode: React.ReactNode) => (hi ? hiNode : en);
  const LEGAL_CONFIG = localizeLegalConfig(locale);

  const SECTIONS = [
    { id: 'what-are-cookies', label: tr('What cookies are', 'कुकीज़ क्या हैं') },
    { id: 'cookies-we-use', label: tr('Cookies we use', 'हम कौन-सी कुकीज़ का उपयोग करते हैं') },
    { id: 'local-storage', label: tr('Local storage', 'लोकल स्टोरेज') },
    { id: 'third-party', label: tr('Third parties', 'तृतीय पक्ष') },
    { id: 'advertising', label: tr('Advertising', 'विज्ञापन') },
    { id: 'managing', label: tr('Managing cookies', 'कुकीज़ प्रबंधित करना') },
    { id: 'changes', label: tr('Changes', 'परिवर्तन') },
    { id: 'contact', label: tr('Contact', 'संपर्क') },
  ];

  return (
    <LegalShell
      kicker={tr('Cookie Policy', 'कुकी नीति')}
      title={tr('A short list. No surprises.', 'एक छोटी सूची। कोई आश्चर्य नहीं।')}
      lead={
        hi
          ? `${LEGAL_CONFIG.brandName} केवल उन्हीं कुकीज़ और स्टोरेज का उपयोग करता है जो उत्पाद को काम करने के लिए आवश्यक हैं — साइन-इन सत्र, प्राथमिकताएँ और निमंत्रण अनलॉक टोकन। कोई तृतीय-पक्ष विज्ञापन ट्रैकर नहीं।`
          : `${LEGAL_CONFIG.brandName} uses only the cookies and storage the product needs to work — sign-in sessions, preferences and invitation unlock tokens. No third-party ad trackers.`
      }
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/privacy-policy', label: tr('Privacy Policy', 'गोपनीयता नीति'), hint: tr('How we handle personal data.', 'हम व्यक्तिगत डेटा को कैसे संभालते हैं।') },
        { href: '/terms', label: tr('Terms of Service', 'सेवा की शर्तें'), hint: tr('The rules for using inviteo.', 'inviteo के उपयोग के नियम।') },
        { href: '/legal/guidelines', label: tr('Community Guidelines', 'सामुदायिक दिशानिर्देश'), hint: tr('What keeps inviteo safe.', 'inviteo को सुरक्षित क्या रखता है।') },
        { href: '/contact', label: tr('Contact us', 'हमसे संपर्क करें'), hint: tr('Questions about cookies.', 'कुकीज़ के बारे में प्रश्न।') },
      ]}
    >
      <LegalSection id="what-are-cookies" title={tr('What are cookies', 'कुकीज़ क्या हैं')}>
        <p>
          {tr(
            'Cookies are small text files a website stores on your device. Similar technologies — session storage and local storage — keep data in your browser instead. We use both only where they are strictly necessary or genuinely useful to you.',
            'कुकीज़ छोटी टेक्स्ट फ़ाइलें होती हैं जिन्हें कोई वेबसाइट आपके डिवाइस पर संग्रहीत करती है। इसी तरह की तकनीकें — सेशन स्टोरेज और लोकल स्टोरेज — डेटा को इसके बजाय आपके ब्राउज़र में रखती हैं। हम दोनों का उपयोग केवल तभी करते हैं जब वे अत्यंत आवश्यक हों या आपके लिए वास्तव में उपयोगी हों।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="cookies-we-use" title={tr('Cookies we use', 'हम कौन-सी कुकीज़ का उपयोग करते हैं')}>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-left text-xs sm:text-sm min-w-[540px]">
            <thead>
              <tr className="border-b border-border bg-canvas text-muted">
                <th scope="col" className="px-4 py-3 font-semibold">{tr('Name', 'नाम')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{tr('Purpose', 'उद्देश्य')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{tr('Duration', 'अवधि')}</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">Firebase Auth session</td>
                <td className="px-4 py-3">
                  {tr(
                    'Keeps you signed in so you can manage events and RSVP.',
                    'आपको साइन इन रखती है ताकि आप इवेंट प्रबंधित कर सकें और RSVP कर सकें।',
                  )}
                </td>
                <td className="px-4 py-3">
                  {tr(
                    'Session, with persisted sign-in where you choose',
                    'सत्र, और जहाँ आप चुनें वहाँ स्थायी साइन-इन के साथ',
                  )}
                </td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">inviteo_unlock_*</td>
                <td className="px-4 py-3">
                  {tr(
                    'Lets an approved guest reopen a password-protected invitation without retyping the password. HttpOnly — never readable by page scripts.',
                    'स्वीकृत मेहमान को पासवर्ड दोबारा टाइप किए बिना पासवर्ड-संरक्षित निमंत्रण फिर से खोलने देती है। HttpOnly — पेज स्क्रिप्ट द्वारा कभी पढ़ी नहीं जा सकती।',
                  )}
                </td>
                <td className="px-4 py-3">{tr('Session', 'सत्र')}</td>
              </tr>
              <tr className="border-b border-border">
                <td className="px-4 py-3 font-mono text-foreground">Google sign-in state</td>
                <td className="px-4 py-3">
                  {tr(
                    'Set by Google during the sign-in flow so the account you choose comes back to inviteo correctly.',
                    'Google द्वारा साइन-इन प्रक्रिया के दौरान सेट की जाती है ताकि आपके द्वारा चुना गया खाता सही ढंग से inviteo पर वापस आए।',
                  )}
                </td>
                <td className="px-4 py-3">{tr('Session', 'सत्र')}</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-mono text-foreground">Analytics (Vercel)</td>
                <td className="px-4 py-3">
                  {tr(
                    'Anonymous, aggregated performance metrics to keep pages fast. No personal event data or guest information is collected.',
                    'पृष्ठों को तेज़ रखने के लिए अनाम, समेकित प्रदर्शन मेट्रिक्स। कोई व्यक्तिगत इवेंट डेटा या मेहमानों की जानकारी एकत्र नहीं की जाती।',
                  )}
                </td>
                <td className="px-4 py-3">{tr('Persistent, consent-aware', 'स्थायी, सहमति-आधारित')}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          {L(
            <>
              We do <strong>not</strong> place third-party advertising trackers inside private
              invitations or the guest RSVP flow.
            </>,
            <>
              हम निजी निमंत्रणों या मेहमानों के RSVP प्रवाह में तृतीय-पक्ष विज्ञापन ट्रैकर <strong>नहीं</strong> लगाते।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="local-storage" title={tr('Local and session storage', 'लोकल और सेशन स्टोरेज')}>
        <ul>
          <li>
            {L(
              <>
                <code>inviteo_locale</code>, <code>inviteo_theme</code>,{' '}
                <code>inviteo_appearance</code> — your language, accent theme and light/dark choice.
              </>,
              <>
                <code>inviteo_locale</code>, <code>inviteo_theme</code>,{' '}
                <code>inviteo_appearance</code> — आपकी भाषा, एक्सेंट थीम और लाइट/डार्क पसंद।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <code>inviteo_notifications_cache_*</code> — a temporary copy of your recent activity
                so the bell opens instantly.
              </>,
              <>
                <code>inviteo_notifications_cache_*</code> — आपकी हाल की गतिविधि की एक अस्थायी प्रति ताकि बेल
                आइकन तुरंत खुले।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <code>inviteo-demo-session</code> — developer preview only; never used in production.
              </>,
              <>
                <code>inviteo-demo-session</code> — केवल डेवलपर प्रीव्यू के लिए; प्रोडक्शन में कभी उपयोग नहीं
                की जाती।
              </>,
            )}
          </li>
          <li>
            {tr(
              'inviteo_planning_checklist — the on-page event-preparation checklist on the homepage, saved only in your browser.',
              'inviteo_planning_checklist — होमपेज पर इवेंट-तैयारी की ऑन-पेज चेकलिस्ट, जो केवल आपके ब्राउज़र में सहेजी जाती है।',
            )}
          </li>
          <li>
            {tr(
              'Invitation drafts saved on your device, when you choose to keep a draft.',
              'आपके डिवाइस पर सहेजे गए निमंत्रण ड्राफ़्ट, जब आप ड्राफ़्ट रखना चुनते हैं।',
            )}
          </li>
        </ul>
        <p>
          {tr(
            'Clearing your browser storage resets these preferences to their defaults.',
            'अपने ब्राउज़र का स्टोरेज साफ़ करने से ये प्राथमिकताएँ अपने डिफ़ॉल्ट मानों पर रीसेट हो जाती हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="third-party" title={tr('Third-party cookies', 'तृतीय-पक्ष कुकीज़')}>
        <p>
          {tr(
            "Google sets cookies during sign-in, and Google services (Drive albums, Meet links, Calendar) set their own cookies when you open them. Those are governed by Google's policies. Any playlist or external link you add to an invitation belongs to that provider's site and may set its own cookies.",
            'Google साइन-इन के दौरान कुकीज़ सेट करता है, और Google सेवाएँ (Drive एल्बम, Meet लिंक, Calendar) खोलने पर अपनी कुकीज़ सेट करती हैं। वे Google की नीतियों द्वारा शासित हैं। निमंत्रण में आपके द्वारा जोड़ी गई कोई भी प्लेलिस्ट या बाहरी लिंक उस प्रदाता की साइट से संबंधित है और अपनी कुकीज़ सेट कर सकता है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="advertising" title={tr('Advertising cookies', 'विज्ञापन कुकीज़')}>
        <p>
          {tr(
            'inviteo does not currently serve advertising cookies, and advertising is disabled until it is enabled on public content pages only. If advertising is enabled, Google AdSense may use cookies, web beacons, IP addresses and other identifiers to serve and measure ads. Google and its partners may use those identifiers to show you ads based on visits to this and other websites — including personalized advertising where applicable consent has been obtained.',
            'inviteo फिलहाल विज्ञापन कुकीज़ सेव नहीं करता, और विज्ञापन तब तक बंद है जब तक इसे केवल सार्वजनिक सामग्री पृष्ठों पर सक्षम नहीं किया जाता। यदि विज्ञापन सक्षम किया जाता है, तो Google AdSense विज्ञापन दिखाने और मापने के लिए कुकीज़, वेब बीकन, IP पते और अन्य पहचानकर्ताओं का उपयोग कर सकता है। Google और उसके साझेदार इस तथा अन्य वेबसाइटों पर आपकी यात्राओं के आधार पर आपको विज्ञापन दिखाने के लिए इन पहचानकर्ताओं का उपयोग कर सकते हैं — जिसमें वैयक्तिकृत विज्ञापन शामिल है, जहाँ लागू सहमति प्राप्त की गई हो।',
          )}
        </p>
        <p>
          {tr('You can learn how Google uses information from sites that use Google services at', 'आप जान सकते हैं कि Google, Google सेवाओं का उपयोग करने वाली साइटों से जानकारी का उपयोग कैसे करता है:')}{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            policies.google.com/technologies/partner-sites
          </a>{' '}
          {tr('and control your ad personalization at', 'और अपना विज्ञापन वैयक्तिकरण नियंत्रित करें:')}{' '}
          <a href="https://myadcenter.google.com/" rel="noopener noreferrer" target="_blank">
            myadcenter.google.com
          </a>
          .
        </p>
        <p>
          {tr(
            'Where consent is required for advertising or optional analytics (for example in the EEA, UK and Switzerland), those technologies are not set or read until valid consent is collected. We do not use a fake banner that ignores your choice: if a consent mechanism is presented to you, your preference is enforced before optional technologies run.',
            'जहाँ विज्ञापन या वैकल्पिक एनालिटिक्स के लिए सहमति आवश्यक है (उदाहरण के लिए EEA, UK और स्विट्ज़रलैंड में), वहाँ तकनीकें तब तक सेट या पढ़ी नहीं जातीं जब तक वैध सहमति एकत्र नहीं की जाती। हम नकली बैनर का उपयोग नहीं करते जो आपकी पसंद को अनदेखा करता है: यदि आपको कोई सहमति तंत्र दिखाया जाता है, तो वैकल्पिक तकनीकों के चलने से पहले आपकी प्राथमिकता लागू की जाती है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="managing" title={tr('Managing cookies', 'कुकीज़ प्रबंधित करना')}>
        <p>
          {tr(
            'Most browsers let you view, block or delete cookies in their settings. Blocking strictly necessary cookies may break sign-in, RSVP flows or password-protected invitations. Preferences like theme and language are stored in your browser and can be changed any time from the footer or app settings.',
            'अधिकांश ब्राउज़र आपको अपनी सेटिंग्स में कुकीज़ देखने, ब्लॉक करने या हटाने देते हैं। अत्यावश्यक कुकीज़ को ब्लॉक करने से साइन-इन, RSVP प्रवाह या पासवर्ड-संरक्षित निमंत्रण काम करना बंद कर सकते हैं। थीम और भाषा जैसी प्राथमिकताएँ आपके ब्राउज़र में संग्रहीत होती हैं और उन्हें फ़ुटर या ऐप सेटिंग्स से किसी भी समय बदला जा सकता है।',
          )}
        </p>
        <p>
          {tr(
            'When optional cookies are disabled, the product keeps working: sign-in, invitations, RSVPs and event features do not depend on them. What changes is that optional personalization — such as ads based on your interests — simply does not happen. Cookie preferences can be reviewed or changed at any time through the consent mechanism shown when optional technologies apply, and through your browser controls at any time.',
            'जब वैकल्पिक कुकीज़ बंद होती हैं, तो उत्पाद सामान्य रूप से काम करता रहता है: साइन-इन, निमंत्रण, RSVP और इवेंट सुविधाएँ उन पर निर्भर नहीं हैं। बस वैकल्पिक वैयक्तिकरण — जैसे आपकी रुचियों पर आधारित विज्ञापन — नहीं होता। कुकी प्राथमिकताओं को किसी भी समय, वैकल्पिक तकनीकों के लागू होने पर दिखाए जाने वाले सहमति तंत्र के माध्यम से, और आपके ब्राउज़र नियंत्रणों से समीक्षित या बदला जा सकता है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="changes" title={tr('Changes to this policy', 'इस नीति में परिवर्तन')}>
        <p>
          {tr(
            'If our use of cookies changes materially, we will update this page and the date above.',
            'यदि कुकीज़ के हमारे उपयोग में महत्वपूर्ण परिवर्तन होता है, तो हम इस पृष्ठ और ऊपर दी गई तिथि को अपडेट करेंगे।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="contact" title={tr('Contact', 'संपर्क')}>
        <p>
          {tr('Questions about cookies:', 'कुकीज़ के बारे में प्रश्न:')}{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
