'use client';

import React from 'react';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { localizeLegalConfig } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function GuidelinesContent() {
  const { locale, tr } = useAppTheme();
  const hi = locale === 'hi';
  const L = (en: React.ReactNode, hiNode: React.ReactNode) => (hi ? hiNode : en);
  const LEGAL_CONFIG = localizeLegalConfig(locale);

  const SECTIONS = [
    { id: 'promise', label: tr('Our promise', 'हमारा वादा') },
    { id: 'respect', label: tr('Be respectful', 'सम्मानजनक रहें') },
    { id: 'legal', label: tr('Keep it legal', 'कानूनी दायरे में रहें') },
    { id: 'honest', label: tr('Honest invites', 'ईमानदार निमंत्रण') },
    { id: 'consent', label: tr('Privacy & consent', 'गोपनीयता और सहमति') },
    { id: 'rooms', label: tr('Rooms & memories', 'रूम और यादें') },
    { id: 'adult', label: tr('Adult features', 'वयस्क सुविधाएँ') },
    { id: 'no-spam', label: tr('No spam', 'कोई स्पैम नहीं') },
    { id: 'reporting', label: tr('Reporting', 'रिपोर्टिंग') },
    { id: 'enforcement', label: tr('Enforcement', 'प्रवर्तन') },
  ];

  return (
    <LegalShell
      kicker={tr('Community Guidelines', 'सामुदायिक दिशानिर्देश')}
      title={tr('Bring people together. Keep people safe.', 'लोगों को साथ लाएँ। लोगों को सुरक्षित रखें।')}
      lead={
        hi
          ? `${LEGAL_CONFIG.brandName} अच्छे पलों के लिए है — जन्मदिन, शादियाँ, विदाई समारोह, दोस्तों के साथ योजनाएँ। ये दिशानिर्देश प्लेटफ़ॉर्म पर हर निमंत्रण, रूम और इवेंट का मानक तय करते हैं।`
          : `${LEGAL_CONFIG.brandName} exists for good moments — birthdays, weddings, farewells, plans with friends. These guidelines set the standard for every invitation, room and event on the platform.`
      }
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/legal/terms', label: tr('Terms & Conditions', 'नियम और शर्तें'), hint: tr('The legal rules for inviteo.', 'inviteo के कानूनी नियम।') },
        { href: '/legal/privacy', label: tr('Privacy Policy', 'गोपनीयता नीति'), hint: tr('How we handle personal data.', 'हम व्यक्तिगत डेटा को कैसे संभालते हैं।') },
        { href: '/report', label: tr('Report a violation', 'उल्लंघन की रिपोर्ट करें'), hint: tr('Flag unsafe content or behaviour.', 'असुरक्षित सामग्री या व्यवहार की सूचना दें।') },
        { href: '/support', label: tr('Contact support', 'सहायता से संपर्क करें'), hint: tr('Questions about the guidelines.', 'दिशानिर्देशों के बारे में प्रश्न।') },
        { href: '/help', label: tr('Help Centre', 'सहायता केंद्र'), hint: tr('Answers for hosts and guests.', 'होस्ट और मेहमानों के लिए उत्तर।') },
      ]}
    >
      <LegalSection id="promise" title={tr('Our promise', 'हमारा वादा')}>
        <p>
          {L(
            <>
              We want every guest to feel welcome and every host to feel in control. These guidelines
              apply to everything shared on {LEGAL_CONFIG.brandName} — invitations, RSVPs, messages,
              reactions, polls, photos and event rooms. Breaking them may lead to content removal,
              feature restrictions, or account suspension, as described in our{' '}
              <a href="/legal/terms">Terms</a>.
            </>,
            <>
              हम चाहते हैं कि हर मेहमान स्वागत महसूस करे और हर होस्ट नियंत्रण में महसूस करे। ये दिशानिर्देश{' '}
              {LEGAL_CONFIG.brandName} पर साझा की गई हर चीज़ पर लागू होते हैं — निमंत्रण, RSVP, संदेश,
              प्रतिक्रियाएँ, पोल, फ़ोटो और इवेंट रूम। इनका उल्लंघन करने पर, हमारी{' '}
              <a href="/legal/terms">शर्तों</a> में बताए अनुसार, सामग्री हटाई जा सकती है, सुविधाओं पर
              प्रतिबंध लग सकता है, या खाता निलंबित हो सकता है।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="respect" title={tr('Be kind and respectful', 'दयालु और सम्मानजनक रहें')}>
        <ul>
          <li>{tr('No harassment, bullying, threats or intimidation — in public or private spaces.', 'कोई उत्पीड़न, धमकाना, धमकियाँ या डराना-धमकाना नहीं — सार्वजनिक या निजी स्थानों में।')}</li>
          <li>{tr('No hate speech or discrimination based on race, caste, religion, gender, sexuality, disability or anything else a person cannot change.', 'नस्ल, जाति, धर्म, लिंग, यौन अभिविन्यास, विकलांगता या ऐसी किसी भी बात के आधार पर, जिसे व्यक्ति बदल नहीं सकता, कोई घृणास्पद भाषण या भेदभाव नहीं।')}</li>
          <li>{tr('Disagree respectfully. A group chat debate is fine; personal attacks are not.', 'असहमति सम्मानपूर्वक जताएँ। ग्रुप चैट में बहस ठीक है; व्यक्तिगत हमले नहीं।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="legal" title={tr('Keep it legal and safe', 'कानूनी और सुरक्षित रखें')}>
        <ul>
          <li>{tr('No illegal activity, or invitations to it — including violence, drugs or underage drinking.', 'कोई अवैध गतिविधि, या उसके लिए निमंत्रण नहीं — जिसमें हिंसा, नशीले पदार्थ या कम उम्र में शराब पीना शामिल हैं।')}</li>
          <li>{tr('No content that exploits, endangers or sexualises minors — ever.', 'नाबालिगों का शोषण करने, उन्हें खतरे में डालने या उनका यौनीकरण करने वाली कोई सामग्री नहीं — कभी नहीं।')}</li>
          <li>{tr('No weapons, unsafe stunt invitations, or events designed to cause harm.', 'कोई हथियार, असुरक्षित स्टंट के निमंत्रण, या नुकसान पहुँचाने के लिए बनाए गए इवेंट नहीं।')}</li>
          <li>{tr("Respect local law for your event: permits, noise, age limits and venue rules are the host's responsibility.", 'अपने इवेंट के लिए स्थानीय कानून का सम्मान करें: अनुमति, शोर, आयु सीमा और स्थान के नियम होस्ट की जिम्मेदारी हैं।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="honest" title={tr('Honest invitations', 'ईमानदार निमंत्रण')}>
        <ul>
          <li>{tr("Don't impersonate another person, brand or organisation.", 'किसी अन्य व्यक्ति, ब्रांड या संगठन का रूप न धारण करें।')}</li>
          <li>{tr("Don't fake events, fake RSVPs or trick people into sharing details.", 'नकली इवेंट, नकली RSVP न बनाएँ और लोगों को धोखे से जानकारी साझा करने के लिए न उकसाएँ।')}</li>
          <li>{tr("Don't use invitations for phishing, scams or fraud.", 'निमंत्रणों का उपयोग फ़िशिंग, घोटालों या धोखाधड़ी के लिए न करें।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="consent" title={tr('Privacy and consent', 'गोपनीयता और सहमति')}>
        <ul>
          <li>{tr("Never share someone's personal information — phone numbers, addresses, photos — without their consent.", 'किसी की व्यक्तिगत जानकारी — फ़ोन नंबर, पते, फ़ोटो — उनकी सहमति के बिना कभी साझा न करें।')}</li>
          <li>{tr('Ask before adding people to invitations; respect when someone declines or leaves.', 'लोगों को निमंत्रण में जोड़ने से पहले पूछें; जब कोई मना करे या छोड़ दे तो उसका सम्मान करें।')}</li>
          <li>{tr('Never share non-consensual intimate imagery. It is removed immediately and may be reported to authorities.', 'बिना सहमति के अंतरंग चित्र कभी साझा न करें। उन्हें तुरंत हटा दिया जाता है और अधिकारियों को सूचित किया जा सकता है।')}</li>
          <li>{tr('Guest contact details you collect as a host belong to your guests — use them only for that event.', 'होस्ट के रूप में आपके द्वारा एकत्र किए गए मेहमानों के संपर्क विवरण आपके मेहमानों के ही हैं — उनका उपयोग केवल उसी इवेंट के लिए करें।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="rooms" title={tr('Event rooms and memories', 'इवेंट रूम और यादें')}>
        <ul>
          <li>{tr("Rooms and albums are shared spaces — post what you'd be happy for the whole guest list to see.", 'रूम और एल्बम साझा स्थान हैं — वही पोस्ट करें जो आप चाहेंगे कि पूरी मेहमान सूची देखे।')}</li>
          <li>{tr('Photos of others need their consent, especially in shared albums.', 'दूसरों की फ़ोटो के लिए उनकी सहमति आवश्यक है, विशेषकर साझा एल्बम में।')}</li>
          <li>{tr('Use report tools for anything that breaks these guidelines; hosts can also moderate their own rooms.', 'इन दिशानिर्देशों को तोड़ने वाली किसी भी चीज़ के लिए रिपोर्ट टूल का उपयोग करें; होस्ट अपने रूम का मॉडरेशन भी कर सकते हैं।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="adult" title={tr('Adult-only features (18+)', 'केवल वयस्कों के लिए सुविधाएँ (18+)')}>
        <p>
          {tr(
            'Some optional social features — such as mutual Crush & Roses — are adult-only and require an explicit 18+ opt-in. They must always be mutual and consensual:',
            'कुछ वैकल्पिक सामाजिक सुविधाएँ — जैसे पारस्परिक Crush & Roses — केवल वयस्कों के लिए हैं और इनके लिए स्पष्ट 18+ ऑप्ट-इन आवश्यक है। ये हमेशा आपसी और सहमति-आधारित होनी चाहिए:',
          )}
        </p>
        <ul>
          <li>{tr('Never use them to pressure, harass or expose anyone.', 'इनका उपयोग किसी पर दबाव डालने, उसे परेशान करने या उजागर करने के लिए कभी न करें।')}</li>
          <li>
            {L(
              <>Respect every &ldquo;no&rdquo; — immediately and completely.</>,
              <>हर &ldquo;ना&rdquo; का सम्मान करें — तुरंत और पूरी तरह।</>,
            )}
          </li>
          <li>{tr("Do not share others' results or choices without their permission.", 'दूसरों के परिणाम या विकल्प उनकी अनुमति के बिना साझा न करें।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="no-spam" title={tr('No spam or undisclosed promotion', 'कोई स्पैम या अघोषित प्रचार नहीं')}>
        <ul>
          <li>{tr('No unsolicited mass invitations or link-dropping in rooms.', 'कोई अवांछित सामूहिक निमंत्रण या रूम में लिंक डालना नहीं।')}</li>
          <li>{tr('If you promote a product, service or brand inside an event space, disclose it clearly.', 'यदि आप किसी इवेंट स्पेस में किसी उत्पाद, सेवा या ब्रांड का प्रचार करते हैं, तो इसे स्पष्ट रूप से बताएँ।')}</li>
          <li>{tr('No buying or selling of inviteo links, engagement or guest data.', 'inviteo लिंक, एंगेजमेंट या मेहमानों के डेटा की कोई खरीद-बिक्री नहीं।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="reporting" title={tr('Reporting violations', 'उल्लंघनों की रिपोर्ट करना')}>
        <p>
          {L(
            <>
              Seen something that breaks these guidelines? Use the{' '}
              <a href="/report">Report abuse</a> page or the in-app report controls on messages and
              content. Include the invitation link and as much context as you can — every report is
              reviewed by our moderation team, and you will receive a reference ID.
            </>,
            <>
              कुछ ऐसा देखा जो इन दिशानिर्देशों को तोड़ता है? <a href="/report">दुरुपयोग की रिपोर्ट करें</a>{' '}
              पृष्ठ या संदेशों और सामग्री पर ऐप के भीतर दिए गए रिपोर्ट नियंत्रणों का उपयोग करें। निमंत्रण का
              लिंक और जितना संभव हो उतना संदर्भ शामिल करें — हर रिपोर्ट की समीक्षा हमारी मॉडरेशन टीम द्वारा की
              जाती है, और आपको एक संदर्भ ID प्राप्त होगा।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="enforcement" title={tr('Enforcement and appeals', 'प्रवर्तन और अपील')}>
        <p>
          {L(
            <>
              We respond proportionally: a warning or content removal first; temporary restrictions for
              repeated violations; account suspension for serious or persistent abuse. Decisions can be
              appealed by replying to the reference ID you received or by contacting{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>.
            </>,
            <>
              हम आनुपातिक रूप से कार्रवाई करते हैं: पहले चेतावनी या सामग्री हटाना; बार-बार उल्लंघन पर अस्थायी
              प्रतिबंध; गंभीर या लगातार दुरुपयोग पर खाता निलंबन। निर्णयों के विरुद्ध अपील आपको प्राप्त संदर्भ ID
              का उत्तर देकर या{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a> पर संपर्क करके की जा
              सकती है।
            </>,
          )}
        </p>
      </LegalSection>
    </LegalShell>
  );
}
