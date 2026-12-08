'use client';

import React from 'react';
import { LegalShell } from '@/components/legal/LegalShell';
import { LegalSection } from '@/components/legal/LegalSection';
import { localizeLegalConfig } from '@/lib/legalConfig';
import { useAppTheme } from '@/lib/context/ThemeContext';

export function PrivacyContent() {
  const { locale, tr } = useAppTheme();
  const hi = locale === 'hi';
  const L = (en: React.ReactNode, hiNode: React.ReactNode) => (hi ? hiNode : en);
  const LEGAL_CONFIG = localizeLegalConfig(locale);

  const SECTIONS = [
    { id: 'overview', label: tr('Overview', 'अवलोकन') },
    { id: 'what-we-collect', label: tr('What we collect', 'हम क्या एकत्र करते हैं') },
    { id: 'how-we-use', label: tr('How we use it', 'हम इसका उपयोग कैसे करते हैं') },
    { id: 'legal-bases', label: tr('Legal bases', 'कानूनी आधार') },
    { id: 'sharing', label: tr('Sharing', 'साझा करना') },
    { id: 'retention', label: tr('Retention', 'अवधारण') },
    { id: 'your-rights', label: tr('Your rights', 'आपके अधिकार') },
    { id: 'children', label: tr('Children', 'बच्चे') },
    { id: 'security', label: tr('Security', 'सुरक्षा') },
    { id: 'third-party', label: tr('Third-party services', 'तृतीय-पक्ष सेवाएँ') },
    { id: 'international', label: tr('Transfers', 'हस्तांतरण') },
    { id: 'cookies', label: tr('Cookies', 'कुकीज़') },
    { id: 'changes', label: tr('Changes', 'परिवर्तन') },
    { id: 'contact', label: tr('Contact', 'संपर्क') },
  ];

  return (
    <LegalShell
      kicker={tr('Privacy Policy', 'गोपनीयता नीति')}
      title={tr('Your privacy, kept simple.', 'आपकी गोपनीयता, सरल रूप में।')}
      lead={
        hi
          ? `यह नीति बताती है कि ${LEGAL_CONFIG.brandName} क्या जानकारी एकत्र करता है, हम उसे क्यों एकत्र करते हैं, और आपके पास कौन-से विकल्प हैं। हम निमंत्रण बनाते हैं, निगरानी नहीं — हमारा डेटा संग्रह केवल उतने तक सीमित है जितने की उत्पाद को आवश्यकता है।`
          : `This policy explains what ${LEGAL_CONFIG.brandName} collects, why we collect it, and the choices you have. We build invitations, not surveillance — our data collection is limited to what the product needs.`
      }
      updated={LEGAL_CONFIG.effectiveDate}
      sections={SECTIONS}
      related={[
        { href: '/terms', label: tr('Terms of Service', 'सेवा की शर्तें'), hint: tr('The rules for using inviteo.', 'inviteo के उपयोग के नियम।') },
        { href: '/cookie-policy', label: tr('Cookie Policy', 'कुकी नीति'), hint: tr('Which cookies and storage inviteo uses.', 'inviteo कौन-सी कुकीज़ और स्टोरेज का उपयोग करता है।') },
        { href: '/legal/guidelines', label: tr('Community Guidelines', 'सामुदायिक दिशानिर्देश'), hint: tr('What stays respectful and safe.', 'क्या सम्मानजनक और सुरक्षित बना रहता है।') },
        { href: '/account/delete', label: tr('Delete your account', 'अपना खाता हटाएँ'), hint: tr('Remove your account and personal data.', 'अपना खाता और व्यक्तिगत डेटा हटाएँ।') },
        { href: '/report', label: tr('Report abuse', 'दुरुपयोग की रिपोर्ट करें'), hint: tr('Flag unsafe invitations or behaviour.', 'असुरक्षित निमंत्रण या व्यवहार की सूचना दें।') },
        { href: '/contact', label: tr('Contact us', 'हमसे संपर्क करें'), hint: tr('Privacy questions and data requests.', 'गोपनीयता संबंधी प्रश्न और डेटा अनुरोध।') },
      ]}
    >
      <LegalSection id="overview" title={tr('Overview', 'अवलोकन')}>
        <p>
          {L(
            <>
              {LEGAL_CONFIG.brandName} is an event-invitation platform. Hosts create invitations and
              manage guests; guests open a link, RSVP and take part in event spaces. This policy covers
              the data we process to make that work — through our website, our services and your
              interactions with invitations you receive.
            </>,
            <>
              {LEGAL_CONFIG.brandName} एक इवेंट-निमंत्रण प्लेटफ़ॉर्म है। होस्ट निमंत्रण बनाते हैं और मेहमानों
              का प्रबंधन करते हैं; मेहमान लिंक खोलते हैं, RSVP करते हैं और इवेंट स्पेस में भाग लेते हैं। यह नीति
              उस डेटा को कवर करती है जिसे हम इसे संभव बनाने के लिए प्रोसेस करते हैं — हमारी वेबसाइट, हमारी
              सेवाओं और आपको प्राप्त निमंत्रणों के साथ आपकी बातचीत के माध्यम से।
            </>,
          )}
        </p>
        <p>
          {tr(
            'We collect the minimum information needed to deliver invitations, record RSVPs, and run collaborative event features. We do not sell personal information, and we do not place third-party advertising trackers inside private invitations or the guest RSVP flow.',
            'हम निमंत्रण पहुँचाने, RSVP दर्ज करने और सहयोगात्मक इवेंट सुविधाएँ चलाने के लिए आवश्यक न्यूनतम जानकारी ही एकत्र करते हैं। हम व्यक्तिगत जानकारी नहीं बेचते, और हम निजी निमंत्रणों या मेहमानों के RSVP प्रवाह में तृतीय-पक्ष विज्ञापन ट्रैकर नहीं लगाते।',
          )}
        </p>
        <p>
          {tr(
            'Information provided by hosts and information provided directly by guests are different things. When a host writes event details or stores guest contact information, that is the host\u2019s content, used to run their event. When you respond to an invitation or contact support, that information comes directly from you.',
            'होस्ट द्वारा दी गई जानकारी और मेहमानों द्वारा सीधे दी गई जानकारी अलग-अलग चीज़ें हैं। जब कोई होस्ट इवेंट विवरण लिखता है या मेहमानों की संपर्क जानकारी संग्रहीत करता है, तो वह होस्ट की सामग्री होती है, जो उनके इवेंट को चलाने के लिए उपयोग होती है। जब आप किसी निमंत्रण का उत्तर देते हैं या सहायता से संपर्क करते हैं, तो वह जानकारी सीधे आपसे आती है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="what-we-collect" title={tr('Information we collect', 'हम जो जानकारी एकत्र करते हैं')}>
        <ul>
          <li>
            {L(
              <>
                <strong>Account information</strong> — when you sign in with Google or phone, we store
                the identifier provided by the sign-in provider (such as your Google user ID or phone
                number), your display name and profile photo, if you choose one.
              </>,
              <>
                <strong>खाता जानकारी</strong> — जब आप Google या फ़ोन से साइन इन करते हैं, तो हम साइन-इन प्रदाता
                द्वारा दी गई पहचान (जैसे आपका Google यूज़र ID या फ़ोन नंबर), आपका प्रदर्शित नाम और, यदि आप चुनते
                हैं, प्रोफ़ाइल फ़ोटो संग्रहीत करते हैं।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Event content</strong> — titles, descriptions, dates, locations, venues, covers,
                themes and settings you create as a host.
              </>,
              <>
                <strong>इवेंट सामग्री</strong> — होस्ट के रूप में आपके द्वारा बनाए गए शीर्षक, विवरण, तिथियाँ,
                स्थान, वेन्यू, कवर, थीम और सेटिंग्स।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Guest and RSVP data</strong> — when someone responds to your invitation we store
                their name, response (going / maybe / declined), plus-one counts and any answers to
                questions you ask on the invitation.
              </>,
              <>
                <strong>मेहमान और RSVP डेटा</strong> — जब कोई आपके निमंत्रण का उत्तर देता है, तो हम उनका नाम,
                उत्तर (आ रहे हैं / शायद / अस्वीकृत), प्लस-वन की संख्या और निमंत्रण पर आपके द्वारा पूछे गए
                प्रश्नों के कोई भी उत्तर संग्रहीत करते हैं।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Collaboration content</strong> — messages, reactions, polls, announcements and
                photos shared in event rooms, albums and related features.
              </>,
              <>
                <strong>सहयोग सामग्री</strong> — इवेंट रूम, एल्बम और संबंधित सुविधाओं में साझा किए गए संदेश,
                प्रतिक्रियाएँ, पोल, घोषणाएँ और फ़ोटो।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Usage and device data</strong> — basic technical data such as browser type,
                approximate usage patterns and error reports, used to keep the service reliable.
              </>,
              <>
                <strong>उपयोग और डिवाइस डेटा</strong> — बुनियादी तकनीकी डेटा जैसे ब्राउज़र का प्रकार, अनुमानित
                उपयोग पैटर्न और त्रुटि रिपोर्ट, जिनका उपयोग सेवा को विश्वसनीय बनाए रखने के लिए किया जाता है।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Support communications</strong> — messages you send to our support desk,
                including abuse reports and privacy requests.
              </>,
              <>
                <strong>सहायता संवाद</strong> — हमारे सहायता डेस्क को आपके द्वारा भेजे गए संदेश, जिनमें
                दुरुपयोग की रिपोर्ट और गोपनीयता संबंधी अनुरोध शामिल हैं।
              </>,
            )}
          </li>
        </ul>
        <p>
          {tr(
            'Guest contact details that a host stores (such as a phone number or address added to a guest record) are restricted to the host and are never exposed in public invitation pages.',
            'होस्ट द्वारा संग्रहीत मेहमानों के संपर्क विवरण (जैसे मेहमान के रिकॉर्ड में जोड़ा गया फ़ोन नंबर या पता) केवल होस्ट तक सीमित हैं और सार्वजनिक निमंत्रण पृष्ठों पर कभी प्रदर्शित नहीं किए जाते।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="how-we-use" title={tr('How we use your information', 'हम आपकी जानकारी का उपयोग कैसे करते हैं')}>
        <ul>
          <li>{tr('To create, deliver and manage invitations and their links.', 'निमंत्रण और उनके लिंक बनाने, पहुँचाने और प्रबंधित करने के लिए।')}</li>
          <li>{tr('To record RSVPs accurately and show hosts who is coming.', 'RSVP को सटीक रूप से दर्ज करने और होस्ट को यह दिखाने के लिए कि कौन आ रहा है।')}</li>
          <li>{tr('To run event features: rooms, polls, reminders, albums and guest tools.', 'इवेंट सुविधाएँ चलाने के लिए: रूम, पोल, रिमाइंडर, एल्बम और मेहमान टूल।')}</li>
          <li>{tr('To authenticate you and keep your account secure.', 'आपको प्रमाणित करने और आपका खाता सुरक्षित रखने के लिए।')}</li>
          <li>{tr('To respond to support tickets, abuse reports and privacy requests.', 'सहायता टिकट, दुरुपयोग रिपोर्ट और गोपनीयता अनुरोधों का उत्तर देने के लिए।')}</li>
          <li>{tr('To improve performance, fix defects and prevent misuse or fraud.', 'प्रदर्शन सुधारने, दोष ठीक करने और दुरुपयोग या धोखाधड़ी रोकने के लिए।')}</li>
          <li>{tr('To send transactional messages you expect — never marketing without your consent.', 'आपकी अपेक्षित लेन-देन संबंधी सूचनाएँ भेजने के लिए — आपकी सहमति के बिना कभी मार्केटिंग संदेश नहीं।')}</li>
          <li>{tr('To operate advertising, only on public content pages and only where advertising is enabled — never inside invitations, RSVP flows or private event content.', 'विज्ञापन संचालित करने के लिए — केवल सार्वजनिक सामग्री पृष्ठों पर और केवल वहीं जहाँ विज्ञापन सक्षम हो — निमंत्रणों, RSVP प्रवाह या निजी इवेंट सामग्री के अंदर कभी नहीं।')}</li>
        </ul>
      </LegalSection>

      <LegalSection id="legal-bases" title={tr('Legal bases for processing', 'प्रोसेसिंग के कानूनी आधार')}>
        <p>{tr('We process personal information on these grounds:', 'हम व्यक्तिगत जानकारी को इन आधारों पर प्रोसेस करते हैं:')}</p>
        <ul>
          <li>
            {L(
              <>
                <strong>Performance of a contract</strong> — creating events, recording RSVPs and
                running features you ask for.
              </>,
              <>
                <strong>अनुबंध का निष्पादन</strong> — इवेंट बनाना, RSVP दर्ज करना और आपके द्वारा अनुरोध की गई
                सुविधाएँ चलाना।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Legitimate interests</strong> — keeping the platform secure, preventing abuse,
                and improving the service, balanced against your rights.
              </>,
              <>
                <strong>वैध हित</strong> — प्लेटफ़ॉर्म को सुरक्षित रखना, दुरुपयोग रोकना और सेवा में सुधार करना,
                जिसे आपके अधिकारों के साथ संतुलित रखा जाता है।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Consent</strong> — where required, such as optional features or analytics, which
                you may withdraw at any time.
              </>,
              <>
                <strong>सहमति</strong> — जहाँ आवश्यक हो, जैसे वैकल्पिक सुविधाएँ या एनालिटिक्स, जिसे आप किसी भी
                समय वापस ले सकते हैं।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Legal obligations</strong> — responding to lawful requests and keeping records
                we are required to keep.
              </>,
              <>
                <strong>कानूनी दायित्व</strong> — वैध अनुरोधों का उत्तर देना और वे रिकॉर्ड रखना जिन्हें रखना
                हमारे लिए आवश्यक है।
              </>,
            )}
          </li>
        </ul>
      </LegalSection>

      <LegalSection id="sharing" title={tr('Who we share information with', 'हम जानकारी किसके साथ साझा करते हैं')}>
        <ul>
          <li>
            {L(
              <>
                <strong>Other participants</strong> — invitation details, RSVP responses and event-room
                content are visible to the people the host invites, according to the host&apos;s privacy
                settings.
              </>,
              <>
                <strong>अन्य प्रतिभागी</strong> — निमंत्रण का विवरण, RSVP उत्तर और इवेंट-रूम की सामग्री होस्ट
                द्वारा आमंत्रित लोगों को, होस्ट की गोपनीयता सेटिंग्स के अनुसार, दिखाई देती है।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Service providers</strong> — we use infrastructure providers (including Google
                Firebase) for hosting, authentication and storage. They process data only on our
                instructions under contractual safeguards.
              </>,
              <>
                <strong>सेवा प्रदाता</strong> — हम होस्टिंग, प्रमाणीकरण और स्टोरेज के लिए इन्फ्रास्ट्रक्चर
                प्रदाताओं (जिनमें Google Firebase शामिल है) का उपयोग करते हैं। वे अनुबंधात्मक सुरक्षा उपायों के
                तहत केवल हमारे निर्देशों पर डेटा प्रोसेस करते हैं।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Legal and safety</strong> — we may disclose information when required by law, to
                protect rights and safety, or to enforce our Terms and Community Guidelines.
              </>,
              <>
                <strong>कानूनी और सुरक्षा</strong> — कानून द्वारा आवश्यक होने पर, अधिकारों और सुरक्षा की रक्षा
                के लिए, या हमारे नियमों और सामुदायिक दिशानिर्देशों को लागू करने के लिए हम जानकारी का खुलासा कर
                सकते हैं।
              </>,
            )}
          </li>
        </ul>
        <p>
          {tr(
            'We do not sell personal information. We do not share guest lists with advertisers or data brokers.',
            'हम व्यक्तिगत जानकारी नहीं बेचते। हम मेहमानों की सूची विज्ञापनदाताओं या डेटा ब्रोकरों के साथ साझा नहीं करते।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="retention" title={tr('How long we keep information', 'हम जानकारी को कितने समय तक रखते हैं')}>
        <p>
          {tr(
            'We keep your data only as long as it is needed for the purposes above. Event content stays with the event; RSVP records stay while the host needs them. When an account is deleted, we remove or anonymise personal information in line with our deletion process — subject to limited retention where the law requires it (such as security or financial records).',
            'हम आपके डेटा को केवल तब तक रखते हैं जब तक वह ऊपर बताए गए उद्देश्यों के लिए आवश्यक है। इवेंट की सामग्री इवेंट के साथ रहती है; RSVP रिकॉर्ड तब तक रहते हैं जब तक होस्ट को उनकी आवश्यकता है। जब कोई खाता हटाया जाता है, तो हम अपनी हटाने की प्रक्रिया के अनुसार व्यक्तिगत जानकारी को हटा देते हैं या अनाम बना देते हैं — जहाँ कानून आवश्यक करता है (जैसे सुरक्षा या वित्तीय रिकॉर्ड) वहाँ सीमित अवधारण के अधीन।',
          )}
        </p>
        <p>
          {tr(
            'Hosts may delete events at any time. Deleting an event removes its invitations, guest records and associated rooms and albums.',
            'होस्ट किसी भी समय इवेंट हटा सकते हैं। किसी इवेंट को हटाने से उसके निमंत्रण, मेहमानों के रिकॉर्ड और संबंधित रूम तथा एल्बम हट जाते हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="your-rights" title={tr('Your rights and choices', 'आपके अधिकार और विकल्प')}>
        <ul>
          <li>
            {L(
              <>
                <strong>Access and copy</strong> — ask what personal information we hold about you.
              </>,
              <>
                <strong>पहुँच और प्रतिलिपि</strong> — पूछें कि हमारे पास आपके बारे में कौन-सी व्यक्तिगत जानकारी
                है।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Correct</strong> — fix inaccurate information (you can edit most profile and
                event data yourself in the app).
              </>,
              <>
                <strong>सुधार</strong> — गलत जानकारी ठीक करें (आप ऐप में अधिकांश प्रोफ़ाइल और इवेंट डेटा स्वयं
                संपादित कर सकते हैं)।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Delete</strong> — delete your account and personal information, including
                individual events and guest records you created.
              </>,
              <>
                <strong>हटाना</strong> — अपना खाता और व्यक्तिगत जानकारी हटाएँ, जिसमें आपके द्वारा बनाए गए
                व्यक्तिगत इवेंट और मेहमानों के रिकॉर्ड शामिल हैं।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Withdraw consent</strong> — for any processing based on consent, at any time.
              </>,
              <>
                <strong>सहमति वापस लेना</strong> — सहमति पर आधारित किसी भी प्रोसेसिंग के लिए, किसी भी समय।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Object or restrict</strong> — ask us to limit processing in specific
                situations.
              </>,
              <>
                <strong>आपत्ति या प्रतिबंध</strong> — विशिष्ट परिस्थितियों में हमसे प्रोसेसिंग सीमित करने के लिए
                कहें।
              </>,
            )}
          </li>
          <li>
            {L(
              <>
                <strong>Portability</strong> — receive the data you provided in a structured format.
              </>,
              <>
                <strong>पोर्टेबिलिटी</strong> — आपके द्वारा दिया गया डेटा संरचित प्रारूप में प्राप्त करें।
              </>,
            )}
          </li>
        </ul>
        <p>
          {L(
            <>
              To exercise any of these rights, use the account-deletion page or email{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>. We verify
              requests to protect your account and respond within the timelines required by law.
            </>,
            <>
              इनमें से किसी भी अधिकार का प्रयोग करने के लिए, खाता-हटाने वाले पृष्ठ का उपयोग करें या{' '}
              <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a> पर ईमेल करें। हम
              आपके खाते की सुरक्षा के लिए अनुरोधों का सत्यापन करते हैं और कानून द्वारा आवश्यक समय-सीमा के भीतर
              उत्तर देते हैं।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="children" title={tr("Children's privacy", 'बच्चों की गोपनीयता')}>
        <p>
          {L(
            <>
              {LEGAL_CONFIG.brandName} is not directed to children under 13 (or the applicable minimum
              age in your country). We do not knowingly collect personal information from children
              without verifiable parental consent. If you believe a child has provided us personal
              information, contact us and we will remove it.
            </>,
            <>
              {LEGAL_CONFIG.brandName} 13 वर्ष से कम आयु के बच्चों (या आपके देश में लागू न्यूनतम आयु) के लिए
              नहीं है। हम सत्यापन योग्य अभिभावकीय सहमति के बिना बच्चों से जानबूझकर व्यक्तिगत जानकारी एकत्र नहीं
              करते। यदि आपको लगता है कि किसी बच्चे ने हमें व्यक्तिगत जानकारी दी है, तो हमसे संपर्क करें और हम
              उसे हटा देंगे।
            </>,
          )}
        </p>
      </LegalSection>

      <LegalSection id="security" title={tr('How we protect your information', 'हम आपकी जानकारी की सुरक्षा कैसे करते हैं')}>
        <p>
          {L(
            <>
              We apply industry-standard safeguards: encrypted transport (HTTPS), scoped access
              controls, hashed invitation tokens, server-side checks for privileged actions, and rate
              limiting on public endpoints. Unlisted invitations are served with{' '}
              <code>noindex</code> directives, and invitation pages do not leak referrer information.
            </>,
            <>
              हम उद्योग-मानक सुरक्षा उपाय लागू करते हैं: एन्क्रिप्टेड ट्रांसपोर्ट (HTTPS), सीमित एक्सेस
              नियंत्रण, हैश किए गए निमंत्रण टोकन, विशेषाधिकार प्राप्त कार्यों के लिए सर्वर-साइड जाँच, और
              सार्वजनिक एंडपॉइंट पर रेट लिमिटिंग। असूचीबद्ध निमंत्रण <code>noindex</code> निर्देशों के साथ
              प्रदान किए जाते हैं, और निमंत्रण पृष्ठ रेफ़रर जानकारी लीक नहीं करते।
            </>,
          )}
        </p>
        <p>
          {tr(
            'No system is perfectly secure. If you believe your account or an invitation has been compromised, contact us immediately.',
            'कोई भी प्रणाली पूरी तरह सुरक्षित नहीं होती। यदि आपको लगता है कि आपके खाते या किसी निमंत्रण की सुरक्षा भंग हुई है, तो तुरंत हमसे संपर्क करें।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="international" title={tr('International data transfers', 'अंतर्राष्ट्रीय डेटा हस्तांतरण')}>
        <p>
          {tr(
            "We operate through infrastructure providers that may store data in data centres in other countries, including the United States and India. Where data crosses borders, we rely on recognised safeguards such as the providers' contractual commitments and standard contractual clauses.",
            'हम ऐसे इन्फ्रास्ट्रक्चर प्रदाताओं के माध्यम से संचालन करते हैं जो डेटा को अन्य देशों के डेटा सेंटरों में संग्रहीत कर सकते हैं, जिनमें संयुक्त राज्य अमेरिका और भारत शामिल हैं। जहाँ डेटा सीमाओं के पार जाता है, वहाँ हम मान्यता प्राप्त सुरक्षा उपायों, जैसे प्रदाताओं की अनुबंधात्मक प्रतिबद्धताओं और मानक अनुबंध खंडों, पर निर्भर करते हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="cookies" title={tr('Cookies and local storage', 'कुकीज़ और लोकल स्टोरेज')}>
        <p>
          {L(
            <>
              We use strictly necessary cookies and local storage for sign-in sessions, your theme and
              language preferences, and password-protected invitation unlock tokens. Full details are in
              our <a href="/cookie-policy">Cookie Policy</a>.
            </>,
            <>
              हम साइन-इन सत्रों, आपकी थीम और भाषा प्राथमिकताओं, और पासवर्ड-संरक्षित निमंत्रण अनलॉक टोकन के लिए
              केवल अत्यावश्यक कुकीज़ और लोकल स्टोरेज का उपयोग करते हैं। पूरी जानकारी हमारी{' '}
              <a href="/cookie-policy">कुकी नीति</a> में है।
            </>,
          )}
        </p>
        <p>
          {tr(
            'Advertising technologies. inviteo does not currently serve advertising cookies. If advertising is enabled on public content pages, Google AdSense may use cookies, web beacons, IP addresses and other identifiers to serve and measure ads — including personalized advertising where applicable consent has been obtained. Google and its partners may use those identifiers to show you ads based on your visits to this and other websites.',
            'विज्ञापन तकनीकें। inviteo फिलहाल विज्ञापन कुकीज़ सेव नहीं करता। यदि सार्वजनिक सामग्री पृष्ठों पर विज्ञापन सक्षम किया जाता है, तो Google AdSense विज्ञापन दिखाने और मापने के लिए कुकीज़, वेब बीकन, IP पते और अन्य पहचानकर्ताओं का उपयोग कर सकता है — जिसमें वैयक्तिकृत विज्ञापन भी शामिल है, जहाँ लागू सहमति प्राप्त की गई हो। Google और उसके साझेदार इस तथा अन्य वेबसाइटों पर आपकी यात्राओं के आधार पर आपको विज्ञापन दिखाने के लिए इन पहचानकर्ताओं का उपयोग कर सकते हैं।',
          )}{' '}
          {tr('You can review how Google uses information for advertising at', 'आप जान सकते हैं कि Google विज्ञापन के लिए जानकारी का उपयोग कैसे करता है:')}{' '}
          <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">
            policies.google.com/technologies/partner-sites
          </a>{' '}
          {tr('and manage your ad personalization at', 'और अपना विज्ञापन वैयक्तिकरण प्रबंधित करें:')}{' '}
          <a href="https://myadcenter.google.com/" rel="noopener noreferrer" target="_blank">
            myadcenter.google.com
          </a>
          .
        </p>
        <p>
          {tr(
            'Where advertising or optional analytics are subject to consent requirements (for example in the EEA, UK and Switzerland), those technologies are not set or read until valid consent is collected through the consent mechanism we operate.',
            'जहाँ विज्ञापन या वैकल्पिक एनालिटिक्स सहमति आवश्यकताओं के अधीन हैं (उदाहरण के लिए EEA, UK और स्विट्ज़रलैंड में), वहाँ तकनीकें तब तक सेट या पढ़ी नहीं जातीं जब तक हमारे द्वारा संचालित सहमति तंत्र के माध्यम से वैध सहमति एकत्र नहीं की जाती।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="third-party" title={tr('Third-party services', 'तृतीय-पक्ष सेवाएँ')}>
        <p>{tr('The services below actually process data as part of inviteo:', 'नीचे दी गई सेवाएँ वास्तव में inviteo के हिस्से के रूप में डेटा प्रोसेस करती हैं:')}</p>
        <ul>
          <li>
            <strong>Google Firebase</strong> {tr('(Google LLC) — authentication, database and storage infrastructure.', '(Google LLC) — प्रमाणीकरण, डेटाबेस और स्टोरेज इन्फ्रास्ट्रक्चर।')}{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Privacy Policy</a>
          </li>
          <li>
            <strong>Google sign-in, Drive, Meet and Calendar</strong> {tr('(Google LLC) — features you opt into when you sign in with Google or generate albums, meeting links or calendar entries.', '(Google LLC) — जब आप Google से साइन इन करते हैं या एल्बम, मीटिंग लिंक या कैलेंडर प्रविष्टियाँ बनाते हैं तो आपके द्वारा चुनी गई सुविधाएँ।')}{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Privacy Policy</a>
          </li>
          <li>
            <strong>Vercel</strong> {tr('(Vercel Inc.) — website hosting and delivery, including first-party performance analytics.', '(Vercel Inc.) — वेबसाइट होस्टिंग और डिलीवरी, जिसमें फर्स्ट-पार्टी प्रदर्शन एनालिटिक्स शामिल है।')}{' '}
            <a href="https://vercel.com/legal/privacy-policy" rel="noopener noreferrer" target="_blank">Privacy Policy</a>
          </li>
          <li>
            <strong>Google AdSense</strong> {tr('(Google LLC) — advertising technology, only if and when advertising is enabled on public content pages.', '(Google LLC) — विज्ञापन तकनीक, केवल तभी जब सार्वजनिक सामग्री पृष्ठों पर विज्ञापन सक्षम किया जाता है।')}{' '}
            <a href="https://policies.google.com/privacy" rel="noopener noreferrer" target="_blank">Privacy Policy</a>
          </li>
        </ul>
        <p>
          {tr(
            'We do not list services simply because they are commonly used — this list reflects the providers configured for inviteo at the time of writing.',
            'हम केवल इसलिए सेवाओं की सूची नहीं बनाते क्योंकि वे आमतौर पर उपयोग होती हैं — यह सूची लेखन के समय inviteo के लिए कॉन्फ़िगर किए गए प्रदाताओं को दर्शाती है।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="changes" title={tr('Changes to this policy', 'इस नीति में परिवर्तन')}>
        <p>
          {tr(
            'We may update this policy as the product evolves. When we make material changes, we update the date at the top of this page and, where appropriate, notify you in the app. Continued use after a change means you accept the updated policy.',
            'उत्पाद के विकसित होने के साथ हम इस नीति को अपडेट कर सकते हैं। जब हम महत्वपूर्ण परिवर्तन करते हैं, तो हम इस पृष्ठ के शीर्ष पर दी गई तिथि अपडेट करते हैं और, जहाँ उचित हो, आपको ऐप में सूचित करते हैं। परिवर्तन के बाद निरंतर उपयोग का अर्थ है कि आप अपडेट की गई नीति को स्वीकार करते हैं।',
          )}
        </p>
      </LegalSection>

      <LegalSection id="contact" title={tr('Contact and grievance redressal', 'संपर्क और शिकायत निवारण')}>
        <p>
          {tr('Questions about this policy or your data:', 'इस नीति या आपके डेटा के बारे में प्रश्न:')}{' '}
          <a href={`mailto:${LEGAL_CONFIG.contactEmail}`}>{LEGAL_CONFIG.contactEmail}</a>
        </p>
        <p>
          {tr('Entity:', 'इकाई:')} {LEGAL_CONFIG.legalEntityName}. {tr('Grievance Officer:', 'शिकायत अधिकारी:')}{' '}
          {LEGAL_CONFIG.grievanceOfficer}.
        </p>
        <p>
          {tr(
            'This policy has been reviewed and verified by a lawyer:',
            'इस नीति की एक वकील द्वारा समीक्षा और सत्यापन किया गया है:',
          )}{' '}
          {LEGAL_CONFIG.legalVerification}.
        </p>
        <p>
          {tr(
            'If you have a complaint about how we handle personal information, contact us first — we are committed to resolving it fairly. You also have the right to lodge a complaint with the applicable data-protection authority in your jurisdiction.',
            'यदि आपको हमारे द्वारा व्यक्तिगत जानकारी को संभालने के तरीके के बारे में कोई शिकायत है, तो पहले हमसे संपर्क करें — हम उसे निष्पक्ष रूप से सुलझाने के लिए प्रतिबद्ध हैं। आपको अपने अधिकार-क्षेत्र के लागू डेटा-संरक्षण प्राधिकरण के पास शिकायत दर्ज करने का भी अधिकार है।',
          )}
        </p>
      </LegalSection>
    </LegalShell>
  );
}
