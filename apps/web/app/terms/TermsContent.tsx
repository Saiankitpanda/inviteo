'use client';

import React from 'react';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { localizeLegalConfig } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function TermsContent() {
  const { locale, tr } = useAppTheme();
  const hi = locale === 'hi';
  const L = (en: React.ReactNode, hiNode: React.ReactNode) => (hi ? hiNode : en);
  const LEGAL_CONFIG = localizeLegalConfig(locale);

  const SECTIONS = [
    { id: 'acceptance', label: tr('Acceptance', 'स्वीकृति') },
    { id: 'eligibility', label: tr('Eligibility', 'पात्रता') },
    { id: 'service', label: tr('The service', 'सेवा') },
    { id: 'accounts', label: tr('Accounts', 'खाते') },
    { id: 'content', label: tr('Your content', 'आपकी सामग्री') },
    { id: 'acceptable-use', label: tr('Acceptable use', 'स्वीकार्य उपयोग') },
    { id: 'hosts', label: tr('Hosts', 'होस्ट') },
    { id: 'guests', label: tr('Guests & RSVPs', 'मेहमान और RSVP') },
    { id: 'rooms', label: tr('Event rooms', 'इवेंट रूम') },
    { id: 'third-party', label: tr('Third parties', 'तृतीय पक्ष') },
    { id: 'ip', label: tr('Intellectual property', 'बौद्धिक संपदा') },
    { id: 'warranty', label: tr('Warranties', 'वारंटी') },
    { id: 'liability', label: tr('Liability', 'दायित्व') },
    { id: 'indemnity', label: tr('Indemnity', 'क्षतिपूर्ति') },
    { id: 'termination', label: tr('Suspension', 'निलंबन') },
    { id: 'changes', label: tr('Changes', 'परिवर्तन') },
    { id: 'law', label: tr('Governing law', 'शासी कानून') },
    { id: 'contact', label: tr('Contact', 'संपर्क') },
  ];

  return (
    <LegalShell
      kicker={tr('Terms & Conditions', 'नियम और शर्तें')}
      title={tr('The rules of the party.', 'पार्टी के नियम।')}
      lead={
        hi
          ? `संक्षेप में: सम्मानजनक रहें, जो सामग्री आप पोस्ट करते हैं उसके स्वामी बनें, अपने मेहमानों का विश्वास बनाए रखें, और ${LEGAL_CONFIG.brandName} का उपयोग कानूनी रूप से करें। विस्तृत संस्करण नीचे दिया गया है।`
          : `Short version: be respectful, own what you post, keep your guests' trust, and use ${LEGAL_CONFIG.brandName} lawfully. The detailed version is below.`
      }
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/privacy-policy', label: tr('Privacy Policy', 'गोपनीयता नीति'), hint: tr('How we handle personal data.', 'हम व्यक्तिगत डेटा को कैसे संभालते हैं।') },
        { href: '/legal/guidelines', label: tr('Community Guidelines', 'सामुदायिक दिशानिर्देश'), hint: tr('What keeps inviteo safe.', 'inviteo को सुरक्षित क्या रखता है।') },
        { href: '/cookie-policy', label: tr('Cookie Policy', 'कुकी नीति'), hint: tr('Cookies and local storage.', 'कुकीज़ और लोकल स्टोरेज।') },
        { href: '/help', label: tr('Help Centre', 'सहायता केंद्र'), hint: tr('Answers for hosts and guests.', 'होस्ट और मेहमानों के लिए उत्तर।') },
        { href: '/report', label: tr('Report abuse', 'दुरुपयोग की रिपोर्ट करें'), hint: tr('Flag a violation.', 'किसी उल्लंघन की सूचना दें।') },
        { href: '/contact', label: tr('Contact us', 'हमसे संपर्क करें'), hint: tr('Questions about these terms.', 'इन शर्तों के बारे में प्रश्न।') },
      ]}
    >
      <LegalSection id="acceptance" title={tr('Acceptance of these terms', 'इन शर्तों की स्वीकृति')}>
        {L(
          <p>
            By creating an invitation, submitting an RSVP, or otherwise using{' '}
            {LEGAL_CONFIG.brandName} (the &ldquo;Service&rdquo;), you agree to these Terms &amp;
            Conditions, our <a href="/privacy-policy">Privacy Policy</a>, our{' '}
            <a href="/cookie-policy">Cookie Policy</a> and our{' '}
            <a href="/legal/guidelines">Community Guidelines</a>. If you do not agree, do not use the
            Service.
          </p>,
          <p>
            निमंत्रण बनाकर, RSVP जमा करके, या अन्यथा {LEGAL_CONFIG.brandName} (&ldquo;सेवा&rdquo;) का
            उपयोग करके, आप इन नियमों और शर्तों, हमारी <a href="/privacy-policy">गोपनीयता नीति</a>,
            हमारी <a href="/cookie-policy">कुकी नीति</a> और हमारे{' '}
            <a href="/legal/guidelines">सामुदायिक दिशानिर्देशों</a> से सहमत होते हैं। यदि आप सहमत
            नहीं हैं, तो कृपया सेवा का उपयोग न करें।
          </p>,
        )}
      </LegalSection>

      <LegalSection id="eligibility" title={tr('Eligibility', 'पात्रता')}>
        <p>
          {tr(
            'You must be at least 13 years old — or the minimum age required in your country — to use the Service. If you create an account for a business or organisation, you confirm you have authority to bind it to these Terms.',
            'सेवा का उपयोग करने के लिए आपकी आयु कम से कम 13 वर्ष — या आपके देश में आवश्यक न्यूनतम आयु — होनी चाहिए। यदि आप किसी व्यवसाय या संगठन के लिए खाता बनाते हैं, तो आप पुष्टि करते हैं कि आपके पास उसे इन शर्तों से बाध्य करने का अधिकार है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="service" title={tr('About the Service', 'सेवा के बारे में')}>
        <p>
          {L(
            <>
              {LEGAL_CONFIG.brandName} lets hosts create beautiful invitations, share them by link,
              collect RSVPs and collaborate with guests before and after events. The Service is
              currently free for hosts and guests.
            </>,
            <>
              {LEGAL_CONFIG.brandName} होस्ट को सुंदर निमंत्रण बनाने, उन्हें लिंक के माध्यम से साझा करने,
              RSVP एकत्र करने और इवेंट से पहले तथा बाद में मेहमानों के साथ सहयोग करने की सुविधा देता है।
              यह सेवा वर्तमान में होस्ट और मेहमानों दोनों के लिए निःशुल्क है।
            </>,
          )}
        </p>
        <p>
          {L(
            <>
              {LEGAL_CONFIG.brandName} is a platform and a toolkit — <strong>not</strong> an organiser
              of your events. We do not own, run, insure or guarantee any event. We do not process
              payments, settlements or expense splitting between hosts and guests.
            </>,
            <>
              {LEGAL_CONFIG.brandName} एक प्लेटफ़ॉर्म और टूलकिट है — यह आपके इवेंट का <strong>आयोजक नहीं</strong> है।
              हम किसी भी इवेंट के स्वामी नहीं हैं, उसका संचालन, बीमा या गारंटी नहीं करते। हम होस्ट और
              मेहमानों के बीच भुगतान, निपटान या खर्च के बँटवारे की प्रक्रिया नहीं करते।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="accounts" title={tr('Your account', 'आपका खाता')}>
        <ul>
          <li>
            {tr(
              'Keep your sign-in credentials secure and do not share your account.',
              'अपने साइन-इन क्रेडेंशियल सुरक्षित रखें और अपना खाता किसी के साथ साझा न करें।',
            )}
          </li>
          <li>
            {tr(
              'You are responsible for all activity under your account.',
              'आपके खाते के अंतर्गत होने वाली सभी गतिविधियों के लिए आप उत्तरदायी हैं।',
            )}
          </li>
          <li>
            {tr(
              'Provide accurate information and keep it current — particularly your contact details where they matter for an event.',
              'सटीक जानकारी दें और उसे अद्यतन रखें — विशेष रूप से अपने संपर्क विवरण, जहाँ वे किसी इवेंट के लिए महत्वपूर्ण हों।',
            )}
          </li>
          <li>
            {L(
              <>
                Tell us immediately if you believe your account has been compromised, via{' '}
                <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>.
              </>,
              <>
                यदि आपको लगता है कि आपके खाते की सुरक्षा भंग हुई है, तो तुरंत हमें{' '}
                <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a> पर सूचित करें।
              </>,
            )}
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="content" title={tr('Your content and licences', 'आपकी सामग्री और लाइसेंस')}>
        <p>
          {L(
            <>
              You retain ownership of the invitations, photos, messages and other content you create
              (&ldquo;Your Content&rdquo;). You grant {LEGAL_CONFIG.brandName} a worldwide,
              non-exclusive, royalty-free licence to host, store, display, reproduce and distribute Your
              Content solely to operate the Service — for example, serving your invitation page to
              guests, delivering reminders, and showing event-room content to participants.
            </>,
            <>
              आपके द्वारा बनाए गए निमंत्रण, फ़ोटो, संदेश और अन्य सामग्री (&ldquo;आपकी सामग्री&rdquo;) का
              स्वामित्व आपके पास ही रहता है। आप {LEGAL_CONFIG.brandName} को आपकी सामग्री को केवल सेवा का
              संचालन करने के लिए — उदाहरण के लिए, मेहमानों को आपका निमंत्रण पृष्ठ दिखाने, रिमाइंडर भेजने,
              और प्रतिभागियों को इवेंट-रूम की सामग्री दिखाने के लिए — होस्ट करने, संग्रहीत करने, प्रदर्शित
              करने, पुनः प्रस्तुत करने और वितरित करने हेतु एक विश्वव्यापी, गैर-अनन्य, रॉयल्टी-मुक्त लाइसेंस
              प्रदान करते हैं।
            </>,
          )}
        </p>
        <p>
          {tr(
            'You are responsible for ensuring you have the rights to share Your Content — including the consent of people who appear in photos you upload.',
            'यह सुनिश्चित करना आपकी जिम्मेदारी है कि आपके पास आपकी सामग्री साझा करने के अधिकार हों — जिसमें आपके द्वारा अपलोड की गई फ़ोटो में दिखने वाले लोगों की सहमति भी शामिल है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="acceptable-use" title={tr('Acceptable use', 'स्वीकार्य उपयोग')}>
        <p>{tr('You agree not to use the Service to:', 'आप सहमत हैं कि आप सेवा का उपयोग निम्नलिखित के लिए नहीं करेंगे:')}</p>
        <ul>
          <li>{tr('harass, threaten, defraud or harm anyone;', 'किसी को परेशान करना, धमकाना, धोखा देना या नुकसान पहुँचाना;')}</li>
          <li>
            {tr(
              'share hate speech, illegal content or material that exploits anyone;',
              'घृणास्पद भाषण, अवैध सामग्री या किसी का शोषण करने वाली सामग्री साझा करना;',
            )}
          </li>
          <li>{tr('impersonate another person or organisation;', 'किसी अन्य व्यक्ति या संगठन का रूप धारण करना;')}</li>
          <li>
            {tr(
              'send spam, phishing or unsolicited mass invitations;',
              'स्पैम, फ़िशिंग या अवांछित सामूहिक निमंत्रण भेजना;',
            )}
          </li>
          <li>
            {L(
              <>
                share non-consensual intimate imagery or private information of others
                (&ldquo;doxxing&rdquo;);
              </>,
              <>
                बिना सहमति के अंतरंग चित्र या दूसरों की निजी जानकारी साझा करना (&ldquo;डॉक्सिंग&rdquo;);
              </>,
            )}
          </li>
          <li>
            {tr(
              'interfere with the security, integrity or availability of the Service;',
              'सेवा की सुरक्षा, अखंडता या उपलब्धता में हस्तक्षेप करना;',
            )}
          </li>
          <li>
            {tr(
              'scrape, reverse engineer or extract data from the Service without permission;',
              'अनुमति के बिना सेवा से डेटा स्क्रैप करना, रिवर्स इंजीनियर करना या निकालना;',
            )}
          </li>
          <li>
            {tr(
              'violate any applicable law, including local event, alcohol and safety regulations.',
              'किसी भी लागू कानून का उल्लंघन करना, जिसमें स्थानीय इवेंट, शराब और सुरक्षा संबंधी नियम शामिल हैं।',
            )}
          </li>
          <li>
            {tr(
              'create fraudulent or misleading events, or collect personal information under false pretences;',
              'धोखाधड़ी या भ्रामक इवेंट बनाना, या झूठे बहानों से व्यक्तिगत जानकारी एकत्र करना;',
            )}
          </li>
          <li>
            {tr(
              'upload malicious files, or attempt unauthorized access to accounts, events or systems;',
              'दुर्भावनापूर्ण फ़ाइलें अपलोड करना, या खातों, इवेंट या सिस्टम में अनधिकृत पहुँच का प्रयास करना;',
            )}
          </li>
          <li>
            {tr(
              'infringe the intellectual property rights of others;',
              'दूसरों के बौद्धिक संपदा अधिकारों का उल्लंघन करना;',
            )}
          </li>
          <li>
            {tr(
              'misuse guest information — sharing, selling or repurposing guest contact details beyond the event they were collected for;',
              'मेहमानों की जानकारी का दुरुपयोग करना — जिस इवेंट के लिए जानकारी एकत्र की गई थी उससे परे मेहमानों के संपर्क विवरण साझा करना, बेचना या पुनः उपयोग करना;',
            )}
          </li>
          <li>
            {tr(
              'abuse the platform — automated mass creation, artificially inflating metrics or gaming moderation systems.',
              'प्लेटफ़ॉर्म का दुरुपयोग करना — स्वचालित बड़े पैमाने पर निर्माण, मेट्रिक्स को कृत्रिम रूप से बढ़ाना या मॉडरेशन सिस्टम से खिलवाड़ करना।',
            )}
          </li>
        </ul>
        <p>
          {L(
            <>
              Full community standards live in our{' '}
              <a href="/legal/guidelines">Community Guidelines</a>.
            </>,
            <>
              पूर्ण सामुदायिक मानक हमारे <a href="/legal/guidelines">सामुदायिक दिशानिर्देशों</a> में उपलब्ध हैं।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="hosts" title={tr('Host responsibilities', 'होस्ट की जिम्मेदारियाँ')}>
        <ul>
          <li>
            {L(
              <>
                <strong>Accuracy</strong> — event details you publish (time, venue, capacity, rules)
                must be truthful and kept up to date.
              </>,
              <>
                <strong>सटीकता</strong> — आपके द्वारा प्रकाशित इवेंट विवरण (समय, स्थान, क्षमता, नियम) सत्य
                होने चाहिए और अद्यतन रखे जाने चाहिए।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Permission</strong> — you must have the right to use any venue and to invite
                the people you invite.
              </>,
              <>
                <strong>अनुमति</strong> — आपके पास किसी भी स्थान का उपयोग करने और अपने आमंत्रित लोगों को
                आमंत्रित करने का अधिकार होना चाहिए।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Guest data</strong> — guest contact details you collect belong to your guests.
                Use them only for the event, keep them confidential, and delete them when no longer
                needed.
              </>,
              <>
                <strong>मेहमानों का डेटा</strong> — आपके द्वारा एकत्र किए गए मेहमानों के संपर्क विवरण आपके
                मेहमानों के ही हैं। उनका उपयोग केवल इवेंट के लिए करें, उन्हें गोपनीय रखें, और आवश्यकता न रहने
                पर हटा दें।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Safety and legality</strong> — you are responsible for your event&apos;s
                compliance with local laws (age limits, licensing, permits) and for the wellbeing of
                attendees.
              </>,
              <>
                <strong>सुरक्षा और वैधता</strong> — आपके इवेंट द्वारा स्थानीय कानूनों (आयु सीमा, लाइसेंस,
                अनुमति) के पालन और उपस्थित लोगों के कल्याण की जिम्मेदारी आपकी है।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>External links</strong> — any third-party links, payments or costs you share
                are between you, your guests and that third party. We are not a party to them.
              </>,
              <>
                <strong>बाहरी लिंक</strong> — आपके द्वारा साझा किए गए किसी भी तृतीय-पक्ष लिंक, भुगतान या
                लागत का संबंध आपके, आपके मेहमानों और उस तृतीय पक्ष के बीच है। हम उनमें पक्षकार नहीं हैं।
              </>,
            )}
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="guests" title={tr('Guests and RSVPs', 'मेहमान और RSVP')}>
        <p>
          {tr(
            "An RSVP is a commitment to attend. Please respond honestly and update your response if your plans change — hosts plan around you. Where a host hides a venue until you RSVP, that address is for your personal use for that event; do not share it publicly or with people who were not invited.",
            'RSVP उपस्थित होने की प्रतिबद्धता है। कृपया ईमानदारी से उत्तर दें और यदि आपकी योजना बदलती है तो अपना उत्तर अपडेट करें — होस्ट आपके अनुसार योजना बनाते हैं। जहाँ कोई होस्ट आपके RSVP करने तक स्थान छिपाकर रखता है, वह पता केवल उस इवेंट के लिए आपके व्यक्तिगत उपयोग हेतु है; उसे सार्वजनिक रूप से या उन लोगों के साथ साझा न करें जिन्हें आमंत्रित नहीं किया गया था।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="rooms" title={tr('Event rooms, memories and user content', 'इवेंट रूम, यादें और उपयोगकर्ता सामग्री')}>
        <p>
          {tr(
            "Event rooms, photo albums, polls and related features are shared spaces. Content you post there is visible to the event's participants and may be moderated. Respect participants' privacy: ask before sharing others' photos or contact details.",
            'इवेंट रूम, फ़ोटो एल्बम, पोल और संबंधित सुविधाएँ साझा स्थान हैं। वहाँ आपके द्वारा पोस्ट की गई सामग्री इवेंट के प्रतिभागियों को दिखाई देती है और उसका मॉडरेशन किया जा सकता है। प्रतिभागियों की गोपनीयता का सम्मान करें: दूसरों की फ़ोटो या संपर्क विवरण साझा करने से पहले अनुमति लें।',
          )}
        </p>
        <p>
          {tr(
            'We may remove content and suspend access to these features where content violates our Guidelines, and we provide report tools for participants. Adult-only optional features (such as mutual Crush & Roses) require an explicit 18+ opt-in and mutual consent.',
            'जहाँ सामग्री हमारे दिशानिर्देशों का उल्लंघन करती है, वहाँ हम सामग्री हटा सकते हैं और इन सुविधाओं तक पहुँच निलंबित कर सकते हैं, और हम प्रतिभागियों के लिए रिपोर्ट टूल उपलब्ध कराते हैं। केवल वयस्कों के लिए वैकल्पिक सुविधाओं (जैसे पारस्परिक Crush & Roses) के लिए स्पष्ट 18+ ऑप्ट-इन और आपसी सहमति आवश्यक है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="third-party" title={tr('Third-party services', 'तृतीय-पक्ष सेवाएँ')}>
        <p>
          {tr(
            'The Service integrates with third parties you choose — for example Google sign-in, Google Drive albums, Google Meet links, Google Calendar, and music links you add. Those services have their own terms and privacy policies, and your use of them is between you and that provider. We are not responsible for their availability or content.',
            'यह सेवा उन तृतीय पक्षों के साथ एकीकृत होती है जिन्हें आप चुनते हैं — उदाहरण के लिए Google साइन-इन, Google Drive एल्बम, Google Meet लिंक, Google Calendar, और आपके द्वारा जोड़े गए संगीत लिंक। उन सेवाओं की अपनी शर्तें और गोपनीयता नीतियाँ हैं, और उनका उपयोग आपके और उस प्रदाता के बीच का मामला है। हम उनकी उपलब्धता या सामग्री के लिए उत्तरदायी नहीं हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="ip" title={tr('Intellectual property', 'बौद्धिक संपदा')}>
        <p>
          {L(
            <>
              The {LEGAL_CONFIG.brandName} name, logo, design, software and templates are owned by the
              operating entity behind the Service and protected by applicable laws. We grant you a
              limited, non-exclusive licence to use the Service for personal or internal purposes —
              not to copy, resell or rebrand it.
            </>,
            <>
              {LEGAL_CONFIG.brandName} का नाम, लोगो, डिज़ाइन, सॉफ़्टवेयर और टेम्पलेट सेवा के पीछे की
              संचालक इकाई के स्वामित्व में हैं और लागू कानूनों द्वारा संरक्षित हैं। हम आपको सेवा का उपयोग
              व्यक्तिगत या आंतरिक उद्देश्यों के लिए करने का सीमित, गैर-अनन्य लाइसेंस देते हैं — इसकी नकल
              करने, इसे पुनः बेचने या इसे नए ब्रांड नाम से प्रस्तुत करने के लिए नहीं।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="warranty" title={tr('Disclaimer of warranties', 'वारंटी का अस्वीकरण')}>
        <p>
          {L(
            <>
              The Service is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo;, without
              warranties of any kind, express or implied — including fitness for a particular purpose,
              availability or error-free operation. We work hard to keep {LEGAL_CONFIG.brandName}{' '}
              reliable, but we do not promise it will be uninterrupted or free of defects.
            </>,
            <>
              सेवा &ldquo;जैसी है&rdquo; और &ldquo;जैसी उपलब्ध है&rdquo; के आधार पर, किसी भी प्रकार की
              स्पष्ट या निहित वारंटी के बिना प्रदान की जाती है — जिसमें किसी विशेष उद्देश्य के लिए उपयुक्तता,
              उपलब्धता या त्रुटि-मुक्त संचालन शामिल हैं। हम {LEGAL_CONFIG.brandName} को विश्वसनीय बनाए रखने
              के लिए कड़ी मेहनत करते हैं, लेकिन हम यह वादा नहीं करते कि यह निर्बाध या दोषों से मुक्त रहेगा।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="liability" title={tr('Limitation of liability', 'दायित्व की सीमा')}>
        <p>
          {tr(
            'To the maximum extent permitted by law, the operating entity behind the Service, its affiliates and their team members will not be liable for indirect, incidental, special, consequential or punitive damages — including lost data, lost profits or event-related losses — arising from your use of the Service. Our total liability for any claim is limited to the greater of the amount you paid us in the twelve months before the claim (if any) or ₹1,000.',
            'कानून द्वारा अनुमत अधिकतम सीमा तक, सेवा के पीछे की संचालक इकाई, उसकी सहयोगी संस्थाएँ और उनके टीम सदस्य आपके द्वारा सेवा के उपयोग से उत्पन्न अप्रत्यक्ष, आकस्मिक, विशेष, परिणामी या दंडात्मक क्षति — जिसमें डेटा की हानि, लाभ की हानि या इवेंट-संबंधी हानियाँ शामिल हैं — के लिए उत्तरदायी नहीं होंगे। किसी भी दावे के लिए हमारा कुल दायित्व, दावे से पहले के बारह महीनों में आपके द्वारा हमें भुगतान की गई राशि (यदि कोई हो) या ₹1,000 में से जो अधिक हो, उस तक सीमित है।',
          )}
        </p>
        <p>
          {tr(
            'Nothing in these Terms limits liability that cannot be limited by law.',
            'इन शर्तों में ऐसा कुछ भी नहीं है जो उस दायित्व को सीमित करे जिसे कानून द्वारा सीमित नहीं किया जा सकता।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="indemnity" title={tr('Indemnification', 'क्षतिपूर्ति')}>
        <p>
          {tr(
            'You agree to indemnify and hold harmless the operating entity behind the Service and its team members from claims, damages and costs arising from Your Content, your events, or your breach of these Terms or applicable law.',
            'आप सेवा के पीछे की संचालक इकाई और उसके टीम सदस्यों को आपकी सामग्री, आपके इवेंट, या इन शर्तों अथवा लागू कानून के आपके उल्लंघन से उत्पन्न दावों, क्षति और लागतों से क्षतिपूर्ति करने और उन्हें हानिरहित रखने के लिए सहमत हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="termination" title={tr('Suspension and termination', 'निलंबन और समाप्ति')}>
        <p>
          {L(
            <>
              We may suspend or terminate access to the Service for violations of these Terms, our
              Guidelines or applicable law, and remove offending content. You may stop using the
              Service and delete your account at any time — see our{' '}
              <a href="/privacy-policy">Privacy Policy</a> for what happens to your data afterwards.
            </>,
            <>
              इन शर्तों, हमारे दिशानिर्देशों या लागू कानून के उल्लंघन पर हम सेवा तक पहुँच निलंबित या समाप्त
              कर सकते हैं और आपत्तिजनक सामग्री हटा सकते हैं। आप किसी भी समय सेवा का उपयोग बंद कर सकते हैं और
              अपना खाता हटा सकते हैं — उसके बाद आपके डेटा का क्या होता है, यह जानने के लिए हमारी{' '}
              <a href="/privacy-policy">गोपनीयता नीति</a> देखें।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="changes" title={tr('Changes to these terms', 'इन शर्तों में परिवर्तन')}>
        <p>
          {tr(
            'We may update these Terms as the product evolves. Material changes will be announced on this page, and where required we will notify you in the app before they take effect. Your continued use after changes means you accept the updated Terms.',
            'उत्पाद के विकसित होने के साथ हम इन शर्तों को अपडेट कर सकते हैं। महत्वपूर्ण परिवर्तनों की घोषणा इस पृष्ठ पर की जाएगी, और जहाँ आवश्यक होगा वहाँ प्रभावी होने से पहले हम आपको ऐप में सूचित करेंगे। परिवर्तनों के बाद आपके निरंतर उपयोग का अर्थ है कि आप अपडेट की गई शर्तों को स्वीकार करते हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="law" title={tr('Governing law and dispute resolution', 'शासी कानून और विवाद समाधान')}>
        <p>
          {L(
            <>
              These Terms are governed by the laws of {LEGAL_CONFIG.jurisdiction}. You agree to try to
              resolve any dispute with us informally first, by contacting{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. If we
              cannot resolve it, disputes will be subject to the exclusive jurisdiction of the
              competent courts in the jurisdiction identified in the entity details above.
            </>,
            <>
              ये शर्तें {LEGAL_CONFIG.jurisdiction} के कानूनों द्वारा शासित हैं। आप सहमत हैं कि हमारे साथ
              किसी भी विवाद को पहले अनौपचारिक रूप से{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a> पर संपर्क करके
              सुलझाने का प्रयास करेंगे। यदि हम उसे नहीं सुलझा पाते, तो विवाद ऊपर दिए गए इकाई विवरण में
              उल्लिखित अधिकार-क्षेत्र के सक्षम न्यायालयों के अनन्य अधिकार-क्षेत्र के अधीन होंगे।
            </>,
          )}
        </p>
        <p>
          {tr('Entity:', 'इकाई:')} {LEGAL_CONFIG.legalEntityName} · {tr('Registration:', 'पंजीकरण:')}{' '}
          {LEGAL_CONFIG.registrationInfo}
        </p>
        <p>
          {tr(
            'These Terms have been reviewed and verified by a lawyer:',
            'इन शर्तों की एक वकील द्वारा समीक्षा और सत्यापन किया गया है:',
          )}{' '}
          {LEGAL_CONFIG.legalVerification}
        </p>
      </LegalSection>

      <LegalSection id="contact" title={tr('Contact', 'संपर्क')}>
        <p>
          {tr('Questions about these Terms:', 'इन शर्तों के बारे में प्रश्न:')}{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
      </LegalSection>
    </LegalShell>
  );
}
