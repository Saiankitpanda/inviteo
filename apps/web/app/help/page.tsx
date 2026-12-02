'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { LegalShell } from '@/components/legal/LegalShell';
import { Search, ChevronDown, LifeBuoy, ShieldAlert, Trash2, Mail } from 'lucide-react';
import { LEGAL_CONFIG } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

interface Faq {
  q: string;
  a: string;
}

interface FaqCategory {
  id: string;
  title: string;
  blurb: string;
  faqs: Faq[];
}

interface LocalizedFaq extends Faq {
  key: string;
}

interface LocalizedCategory extends Omit<FaqCategory, 'faqs'> {
  faqs: LocalizedFaq[];
}

const CATEGORIES: FaqCategory[] = [
  {
    id: 'hosts',
    title: 'For hosts',
    blurb: 'Creating, styling and managing invitations.',
    faqs: [
      {
        q: 'Is inviteo really free?',
        a: 'Yes — inviteo is free for hosts and guests, always. No paid plans, no trials, no credit cards. Invitations, RSVPs, event rooms, reminders and photo albums are all included.',
      },
      {
        q: 'How do I create an invitation?',
        a: 'Sign in, open the Create tab (or tap Create an Invitation), pick a theme as your starting point, add your event details, style the card, then publish. The whole flow takes about 30 seconds — no design skills needed.',
      },
      {
        q: 'Can I edit an invitation after publishing?',
        a: 'Yes. Open the event from My Events and choose Manage. Changes go live on the same link immediately; guests always see the latest details.',
      },
      {
        q: 'Do guests need to install an app to RSVP?',
        a: 'No. Guests open your invitation link in any mobile or desktop browser and can RSVP, answer your questions, and export the event to Google Calendar or Apple Calendar (.ics) in seconds.',
      },
      {
        q: 'How do I share my invitation?',
        a: 'After publishing you get a share link with QR, WhatsApp and copy actions. Add the event to your own calendar with one tap, and download an .ics file to send anywhere.',
      },
      {
        q: 'How do themes work?',
        a: 'inviteo ships with a studio of curated themes. Pick one as a start, then make it yours in the builder — fonts, background effects, cover art and accent colours.',
      },
      {
        q: 'How do I add co-hosts?',
        a: 'Open your event → Overview → Co-hosts and add a co-host by phone or email. When they sign in with that identity, dashboard access links automatically.',
      },
      {
        q: 'How do reminders work?',
        a: 'Schedule reminders from the event workspace, choose the audience (everyone or only non-responders), and set the date and time. You can send immediately or cancel pending reminders.',
      },
      {
        q: 'Can I password-protect an invitation or hide my venue?',
        a: 'Yes. Set an optional password in the builder (stored as a secure hash, never in plain text) and choose to hide the exact address until a guest submits their RSVP.',
      },
    ],
  },
  {
    id: 'guests',
    title: 'For guests',
    blurb: 'Opening invitations and responding.',
    faqs: [
      {
        q: 'How do I RSVP?',
        a: 'Open the invitation link, tap the card to expand it, and choose Going, Maybe or Can\u2019t make it. You can answer the host\u2019s questions, add plus-ones where allowed, and change your response anytime.',
      },
      {
        q: 'Do I need an inviteo account to respond?',
        a: 'You sign in with Google (no password to remember) so your response is saved to your identity and the host sees who is coming. It takes a few seconds.',
      },
      {
        q: 'How do I change or cancel my RSVP?',
        a: 'Reopen the invitation link and pick a new response. Your previous response is replaced and the host\u2019s count updates automatically.',
      },
      {
        q: 'The address is hidden. When will I see it?',
        a: 'Hosts can hide the exact venue until you RSVP. Once you respond, the venue and directions appear on the page — for your personal use only.',
      },
      {
        q: 'How do I add the event to my calendar?',
        a: 'The invitation page has Add to Google Calendar and a downloadable .ics file for Apple Calendar, Outlook and other apps.',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account & privacy',
    blurb: 'Your data, your account, your choices.',
    faqs: [
      {
        q: 'How do I delete my account?',
        a: 'Use the Delete Account page (linked from Settings and the Help Centre). We remove your profile and personal information in line with our retention policy.',
      },
      {
        q: 'What data does inviteo collect?',
        a: 'Only what the product needs: sign-in identity, event content, RSVP records and collaboration content. The full detail is in our Privacy Policy.',
      },
      {
        q: 'How do I report abuse?',
        a: 'Use the Report page or the in-app report controls on messages and content. Include the invitation link and context — you will get a reference ID.',
      },
      {
        q: 'Can I export my data?',
        a: 'Contact support with a portability request and we will provide the data you created in a structured format.',
      },
    ],
  },
  {
    id: 'troubleshooting',
    title: 'Troubleshooting',
    blurb: 'Quick fixes for common problems.',
    faqs: [
      {
        q: 'My invitation link won\u2019t open.',
        a: 'Check the link is complete and the event hasn\u2019t been cancelled or revoked by the host. If it still fails, ask the host to re-share the link.',
      },
      {
        q: 'I didn\u2019t receive my verification code.',
        a: 'Wait a minute and check your SMS app, then try again. On the development preview the demo code is 123456. Production SMS requires the configured provider.',
      },
      {
        q: 'My events disappeared from My Events.',
        a: 'You may be signed in with a different account. Sign out and back in with the account you used to create them, or check the All tab.',
      },
      {
        q: 'Photos won\u2019t upload to the shared album.',
        a: 'The album uses a shared Google Drive folder link. Confirm you\u2019re signed in to the Google account with access, and that the link hasn\u2019t been changed by the host.',
      },
    ],
  },
];

const CATEGORY_HI: Record<string, { title: string; blurb: string }> = {
  hosts: { title: 'होस्ट के लिए', blurb: 'निमंत्रण बनाना, सजाना और संभालना।' },
  guests: { title: 'मेहमानों के लिए', blurb: 'निमंत्रण खोलना और जवाब देना।' },
  account: { title: 'अकाउंट और प्राइवेसी', blurb: 'आपका डेटा, आपका अकाउंट, आपकी पसंद।' },
  troubleshooting: { title: 'समस्या समाधान', blurb: 'आम समस्याओं के झटपट हल।' },
};

const FAQ_HI: Record<string, Faq> = {
  'Is inviteo really free?': {
    q: 'क्या inviteo सच में मुफ़्त है?',
    a: 'हां — inviteo होस्ट और मेहमान दोनों के लिए हमेशा मुफ़्त है। कोई पेड प्लान नहीं, कोई ट्रायल नहीं, कोई क्रेडिट कार्ड नहीं। निमंत्रण, RSVP, इवेंट रूम, रिमाइंडर और फोटो एल्बम सब कुछ शामिल है।',
  },
  'How do I create an invitation?': {
    q: 'निमंत्रण कैसे बनाऊं?',
    a: 'साइन इन करें, Create टैब खोलें (या "Create an Invitation" पर टैप करें), शुरुआत के लिए कोई थीम चुनें, कार्यक्रम की जानकारी भरें, कार्ड को सजाएं और पब्लिश करें। पूरी प्रक्रिया में करीब 30 सेकंड लगते हैं — डिज़ाइन आना ज़रूरी नहीं।',
  },
  'Can I edit an invitation after publishing?': {
    q: 'क्या पब्लिश करने के बाद निमंत्रण बदल सकते हैं?',
    a: 'हां। मेरे कार्यक्रम में से इवेंट खोलें और Manage चुनें। बदलाव उसी लिंक पर तुरंत लाइव हो जाते हैं; मेहमानों को हमेशा ताज़ा जानकारी दिखती है।',
  },
  'Do guests need to install an app to RSVP?': {
    q: 'क्या RSVP के लिए मेहमानों को ऐप इंस्टॉल करना पड़ेगा?',
    a: 'नहीं। मेहमान आपका निमंत्रण लिंक किसी भी मोबाइल या डेस्कटॉप ब्राउज़र में खोलकर कुछ ही सेकंड में RSVP कर सकते हैं, आपके सवालों के जवाब दे सकते हैं और इवेंट को Google Calendar या Apple Calendar (.ics) में जोड़ सकते हैं।',
  },
  'How do I share my invitation?': {
    q: 'अपना निमंत्रण कैसे शेयर करूं?',
    a: 'पब्लिश करने के बाद आपको QR, WhatsApp और कॉपी के विकल्पों के साथ एक शेयर लिंक मिलता है। इवेंट को एक टैप में अपने कैलेंडर में जोड़ें, और .ics फ़ाइल डाउनलोड करके कहीं भी भेजें।',
  },
  'How do themes work?': {
    q: 'थीम कैसे काम करती हैं?',
    a: 'inviteo में चुनी हुई थीम्स का एक पूरा स्टूडियो है। शुरुआत के लिए कोई एक चुनें, फिर बिल्डर में उसे अपना बना लें — फ़ॉन्ट, बैकग्राउंड इफ़ेक्ट, कवर आर्ट और एक्सेंट रंग।',
  },
  'How do I add co-hosts?': {
    q: 'सह-मेजबान (co-host) कैसे जोड़ूं?',
    a: 'अपना इवेंट खोलें → Overview → Co-hosts में जाकर फ़ोन या ईमेल से सह-मेजबान जोड़ें। जब वे उसी पहचान से साइन इन करेंगे, तो डैशबोर्ड एक्सेस अपने आप जुड़ जाएगा।',
  },
  'How do reminders work?': {
    q: 'रिमाइंडर कैसे काम करते हैं?',
    a: 'इवेंट वर्कस्पेस से रिमाइंडर शेड्यूल करें, ऑडियंस चुनें (सभी या सिर्फ़ जिन्होंने जवाब नहीं दिया), और तारीख व समय तय करें। आप तुरंत भेज सकते हैं या बाकी रिमाइंडर रद्द कर सकते हैं।',
  },
  'Can I password-protect an invitation or hide my venue?': {
    q: 'क्या निमंत्रण पर पासवर्ड लगा सकते हैं या स्थान छिपा सकते हैं?',
    a: 'हां। बिल्डर में वैकल्पिक पासवर्ड सेट करें (यह सुरक्षित हैश के रूप में सेव होता है, सादे टेक्स्ट में कभी नहीं) और चुनें कि मेहमान के RSVP करने तक सटीक पता छिपा रहे।',
  },
  'How do I RSVP?': {
    q: 'RSVP कैसे करूं?',
    a: 'निमंत्रण लिंक खोलें, कार्ड पर टैप करके उसे फैलाएं, और Going, Maybe या Can\u2019t make it चुनें। आप होस्ट के सवालों के जवाब दे सकते हैं, जहां अनुमति हो वहां +1 मेहमान जोड़ सकते हैं, और अपना जवाब कभी भी बदल सकते हैं।',
  },
  'Do I need an inviteo account to respond?': {
    q: 'जवाब देने के लिए क्या inviteo अकाउंट चाहिए?',
    a: 'आप Google से साइन इन करते हैं (कोई पासवर्ड याद रखने की ज़रूरत नहीं), ताकि आपका जवाब आपकी पहचान के साथ सेव हो और होस्ट को पता चले कि कौन आ रहा है। इसमें बस कुछ सेकंड लगते हैं।',
  },
  'How do I change or cancel my RSVP?': {
    q: 'अपना RSVP कैसे बदलूं या रद्द करूं?',
    a: 'निमंत्रण लिंक दोबारा खोलें और नया जवाब चुनें। आपका पिछला जवाब बदल जाता है और होस्ट की गिनती अपने आप अपडेट हो जाती है।',
  },
  'The address is hidden. When will I see it?': {
    q: 'पता छिपा हुआ है। मुझे कब दिखेगा?',
    a: 'होस्ट RSVP करने तक सटीक स्थान छिपा सकते हैं। जैसे ही आप जवाब देते हैं, पेज पर स्थान और रास्ता दिखने लगता है — सिर्फ़ आपके निजी इस्तेमाल के लिए।',
  },
  'How do I add the event to my calendar?': {
    q: 'इवेंट को अपने कैलेंडर में कैसे जोड़ूं?',
    a: 'निमंत्रण पेज पर Add to Google Calendar का विकल्प और Apple Calendar, Outlook व दूसरे ऐप्स के लिए डाउनलोड करने लायक .ics फ़ाइल मिलती है।',
  },
  'How do I delete my account?': {
    q: 'अपना अकाउंट कैसे डिलीट करूं?',
    a: 'Delete Account पेज का इस्तेमाल करें (यह सेटिंग्स और हेल्प सेंटर से जुड़ा है)। हम अपनी रिटेंशन पॉलिसी के अनुसार आपकी प्रोफ़ाइल और निजी जानकारी हटा देते हैं।',
  },
  'What data does inviteo collect?': {
    q: 'inviteo कौन-सा डेटा इकट्ठा करता है?',
    a: 'सिर्फ़ वही जो प्रोडक्ट के लिए ज़रूरी है: साइन-इन पहचान, इवेंट की सामग्री, RSVP रिकॉर्ड और सहयोग की सामग्री। पूरी जानकारी हमारी प्राइवेसी पॉलिसी में है।',
  },
  'How do I report abuse?': {
    q: 'दुरुपयोग की रिपोर्ट कैसे करूं?',
    a: 'Report पेज या मैसेज और कंटेंट पर दिए गए ऐप के रिपोर्ट विकल्पों का इस्तेमाल करें। निमंत्रण लिंक और संदर्भ ज़रूर लिखें — आपको एक रेफ़रेंस ID मिलेगी।',
  },
  'Can I export my data?': {
    q: 'क्या मैं अपना डेटा एक्सपोर्ट कर सकता/सकती हूं?',
    a: 'पोर्टेबिलिटी रिक्वेस्ट के साथ सपोर्ट से संपर्क करें, हम आपका बनाया हुआ डेटा एक व्यवस्थित फ़ॉर्मैट में उपलब्ध करा देंगे।',
  },
  'My invitation link won\u2019t open.': {
    q: 'मेरा निमंत्रण लिंक नहीं खुल रहा।',
    a: 'जांचें कि लिंक पूरा है और होस्ट ने इवेंट रद्द या वापस नहीं लिया है। फिर भी न खुले तो होस्ट से लिंक दोबारा शेयर करने को कहें।',
  },
  'I didn\u2019t receive my verification code.': {
    q: 'मुझे सत्यापन कोड नहीं मिला।',
    a: 'एक मिनट रुककर अपना SMS ऐप देखें, फिर दोबारा कोशिश करें। डेवलपमेंट प्रीव्यू में डेमो कोड 123456 है। प्रोडक्शन में SMS के लिए कॉन्फ़िगर किया गया प्रोवाइडर ज़रूरी है।',
  },
  'My events disappeared from My Events.': {
    q: 'मेरे कार्यक्रम "मेरे कार्यक्रम" से गायब हो गए।',
    a: 'हो सकता है आप किसी दूसरे अकाउंट से साइन इन हों। साइन आउट करके उसी अकाउंट से दोबारा साइन इन करें जिससे आपने इवेंट बनाए थे, या All टैब देखें।',
  },
  'Photos won\u2019t upload to the shared album.': {
    q: 'फोटो शेयर्ड एल्बम में अपलोड नहीं हो रही।',
    a: 'एल्बम एक शेयर्ड Google Drive फ़ोल्डर लिंक इस्तेमाल करता है। पक्का करें कि आप उस Google अकाउंट से साइन इन हैं जिसके पास एक्सेस है, और होस्ट ने लिंक बदला नहीं है।',
  },
};

const SECTIONS = [
  { id: 'topics', label: 'Topics', labelHi: 'विषय' },
  { id: 'faq', label: 'FAQ', labelHi: 'अक्सर पूछे जाने वाले सवाल' },
];

export default function HelpCentrePage() {
  const { tr, locale } = useAppTheme();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const q = query.trim().toLowerCase();

  const localized = useMemo<LocalizedCategory[]>(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        title: locale === 'hi' ? CATEGORY_HI[cat.id]?.title ?? cat.title : cat.title,
        blurb: locale === 'hi' ? CATEGORY_HI[cat.id]?.blurb ?? cat.blurb : cat.blurb,
        faqs: cat.faqs.map((faq) => ({
          key: faq.q,
          ...(locale === 'hi' ? FAQ_HI[faq.q] ?? faq : faq),
        })),
      })),
    [locale],
  );

  const filtered = useMemo(() => {
    if (!q) return localized;
    return localized
      .map((cat) => ({
        ...cat,
        faqs: cat.faqs.filter(
          (faq) => faq.q.toLowerCase().includes(q) || faq.a.toLowerCase().includes(q),
        ),
      }))
      .filter((cat) => cat.faqs.length > 0);
  }, [q, localized]);

  const totalMatches = filtered.reduce((sum, cat) => sum + cat.faqs.length, 0);
  const anyOpen = Object.values(open).some(Boolean);
  const toggle = (key: string) => setOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  const expandAll = () => {
    if (anyOpen) {
      setOpen({});
      return;
    }
    const next: Record<string, boolean> = {};
    filtered.forEach((cat) => cat.faqs.forEach((faq) => (next[faq.key] = true)));
    setOpen(next);
  };

  return (
    <LegalShell
      kicker={tr('Help Centre', 'हेल्प सेंटर')}
      title={tr('How can we help?', 'हम आपकी कैसे मदद करें?')}
      lead={tr(
        'Browse topics, search your question, or reach a human. Everything here works — support tickets are persisted with a reference ID, reports reach the moderation queue, and account deletion is one form away.',
        'विषय देखें, अपना सवाल खोजें, या सीधे किसी इंसान से बात करें। यहां सब कुछ काम करता है — सपोर्ट टिकट रेफ़रेंस ID के साथ सेव होते हैं, रिपोर्ट मॉडरेशन कतार तक पहुंचती हैं, और अकाउंट डिलीट करना बस एक फ़ॉर्म दूर है।',
      )}
      sections={SECTIONS.map((section) => ({ id: section.id, label: tr(section.label, section.labelHi) }))}
      related={[
        {
          href: '/support',
          label: tr('Contact support', 'सपोर्ट से संपर्क करें'),
          hint: tr('Open a ticket and get a reference ID.', 'टिकट खोलें और रेफ़रेंस ID पाएं।'),
        },
        {
          href: '/report',
          label: tr('Report abuse', 'दुरुपयोग की रिपोर्ट करें'),
          hint: tr('Flag unsafe invitations or behaviour.', 'असुरक्षित निमंत्रण या व्यवहार की सूचना दें।'),
        },
        {
          href: '/account/delete',
          label: tr('Delete account', 'अकाउंट डिलीट करें'),
          hint: tr('Remove your account and data.', 'अपना अकाउंट और डेटा हटाएं।'),
        },
        {
          href: '/legal/privacy',
          label: tr('Privacy Policy', 'प्राइवेसी पॉलिसी'),
          hint: tr('How your data is handled.', 'आपके डेटा को कैसे संभाला जाता है।'),
        },
        {
          href: '/legal/terms',
          label: tr('Terms & Conditions', 'नियम और शर्तें'),
          hint: tr('The rules of using inviteo.', 'inviteo इस्तेमाल करने के नियम।'),
        },
      ]}
    >
      {/* Quick actions */}
      <section id="topics" className="scroll-mt-24 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Link href="/support" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <LifeBuoy className="w-5 h-5 text-foreground" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">{tr('Contact Support', 'सपोर्ट से संपर्क करें')}</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            {tr('Submit a persisted ticket and get a tracking ID.', 'टिकट जमा करें और ट्रैकिंग ID पाएं।')}
          </span>
        </Link>
        <Link href="/report" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <ShieldAlert className="w-5 h-5 text-pink" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">{tr('Report Abuse', 'दुरुपयोग की रिपोर्ट करें')}</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            {tr('Flag unsafe invitations, spam or guideline violations.', 'असुरक्षित निमंत्रण, स्पैम या नियमों के उल्लंघन की सूचना दें।')}
          </span>
        </Link>
        <Link href="/account/delete" className="glass p-4 hover:-translate-y-0.5 transition-transform duration-200">
          <Trash2 className="w-5 h-5 text-declined" aria-hidden="true" />
          <span className="mt-2 block text-sm font-bold text-foreground">{tr('Delete Account', 'अकाउंट डिलीट करें')}</span>
          <span className="mt-1 block text-xs text-muted leading-relaxed">
            {tr('Request permanent removal of your account and data.', 'अपना अकाउंट और डेटा हमेशा के लिए हटाने का अनुरोध करें।')}
          </span>
        </Link>
      </section>

      {/* Search + FAQ */}
      <section id="faq" className="scroll-mt-24 space-y-5">
        <div className="glass p-4 sm:p-5 space-y-3">
          <label
            htmlFor="faq-search"
            className="text-xs font-bold uppercase tracking-wider text-muted"
          >
            {tr('Search the help centre', 'हेल्प सेंटर में खोजें')}
          </label>
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="faq-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tr('Try “RSVP”, “co-host”, “delete account”…', 'आज़माएं: “RSVP”, “सह-मेजबान”, “अकाउंट डिलीट”…')}
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-border bg-canvas text-foreground placeholder:text-muted/60 text-sm focus:outline-none focus:ring-2 focus:ring-focus/40"
            />
          </div>
          <div className="flex items-center justify-between text-xs text-muted">
            <span aria-live="polite">
              {q
                ? tr(
                    `${totalMatches} answer${totalMatches === 1 ? '' : 's'} for “${query}”`,
                    `“${query}” के लिए ${totalMatches} जवाब`,
                  )
                : tr('Browse the categories below', 'नीचे दी गई श्रेणियां देखें')}
            </span>
            {totalMatches > 0 && (
              <button
                type="button"
                onClick={expandAll}
                className="rounded-full border border-border px-3 py-1.5 font-semibold text-foreground hover:border-foreground transition-colors"
              >
                {anyOpen ? tr('Collapse all', 'सब समेटें') : tr('Expand all', 'सब खोलें')}
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 && (
          <div className="glass p-8 text-center">
            <p className="text-sm font-bold text-foreground">{tr(`No answers match “${query}”.`, `“${query}” से कोई जवाब नहीं मिला।`)}</p>
            <p className="mt-2 text-xs text-muted leading-relaxed">
              {tr('Try different words, or ask us directly — support tickets are answered by a human.', 'दूसरे शब्द आज़माएं, या सीधे हमसे पूछें — सपोर्ट टिकट का जवाब कोई इंसान देता है।')}
            </p>
            <Link
              href="/support"
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-5 rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity"
            >
              {tr('Contact support', 'सपोर्ट से संपर्क करें')}
            </Link>
          </div>
        )}

        {filtered.map((cat) => (
          <div key={cat.id} className="space-y-2">
            <div className="pt-2">
              <h2 className="text-lg font-serif font-bold text-foreground">{cat.title}</h2>
              <p className="text-xs text-muted">{cat.blurb}</p>
            </div>
            {cat.faqs.map((faq) => {
              const isOpen = Boolean(open[faq.key]);
              return (
                <div key={faq.key} className="glass overflow-hidden">
                  <h3>
                    <button
                      type="button"
                      onClick={() => toggle(faq.key)}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${cat.id}-${faq.key.replace(/\W+/g, '-')}`}
                      className="w-full flex items-center justify-between gap-3 text-left px-5 py-4 min-h-[44px] hover:bg-canvas transition-colors"
                    >
                      <span className="text-sm font-bold text-foreground leading-snug">{faq.q}</span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 text-muted transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${cat.id}-${faq.key.replace(/\W+/g, '-')}`}
                      className="px-5 pb-4 text-sm text-muted leading-relaxed"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}

        <div className="glass p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-foreground">{tr('Still stuck?', 'अब भी अटके हैं?')}</p>
            <p className="mt-1 text-xs text-muted leading-relaxed">
              {tr('Email', 'ईमेल करें')} <a className="underline underline-offset-2" href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>{' '}
              {tr(
                'or open a ticket — we reply from the inviteo brand, never from a personal address.',
                'या टिकट खोलें — हम inviteo ब्रांड की ओर से जवाब देते हैं, कभी किसी निजी पते से नहीं।',
              )}
            </p>
          </div>
          <Link
            href="/support"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-xl bg-ink text-paper text-xs font-bold hover:opacity-90 transition-opacity shrink-0"
          >
            <Mail className="w-4 h-4" aria-hidden="true" />
            {tr('Open a ticket', 'टिकट खोलें')}
          </Link>
        </div>
      </section>
    </LegalShell>
  );
}
