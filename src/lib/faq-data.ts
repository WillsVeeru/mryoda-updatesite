/* FAQ copy shared between a product page (its first five) and the /faqs page (the rest, under
   that product's filter). Same wording in both regions. */
export type FaqItem = { q: string; a: string };

export const DNA_FAQS: readonly FaqItem[] = [
  {
    q: "Is this the same as 23andMe or AncestryDNA?",
    a: "Those services focus on ancestry and traits. DNA Decoder is a clinical-grade test that screens for disease risk across 40+ conditions, drug response for 260+ medications, and carrier status for 100+ inherited conditions. The results are physician-reviewed and designed to be shared with your doctor.",
  },
  {
    q: "How accurate is a DNA Decoder report?",
    a: "The disease-risk and drug-response reports read clinically validated variants on a laboratory-grade platform, and a physician reviews every result before it reaches you. No genetic test is a diagnosis, so we report actionable findings and point you to confirmatory testing where it is warranted.",
  },
  {
    q: "Is my genetic data private?",
    a: "Yes. Your data is encrypted, stored separately from your name, and visible only to you and the reviewing physician. We never sell it, and we never share it with employers or insurers. You can request permanent deletion at any time.",
  },
  {
    q: "How long does it take?",
    a: "Most reports are ready in about two to three weeks from the day your sample reaches the lab. You get an email the moment it lands in your account, and drug-response results often arrive a little sooner.",
  },
  {
    q: "Can I share it with my doctor?",
    a: "That is the point. Every report is written to be handed to a clinician, with a physician summary and suggested next steps. You can download a PDF or share a secure link in one tap.",
  },
  {
    q: "What can it not tell me?",
    a: "It reads inherited DNA, not your current disease status, and it does not cover every gene or condition. A typical result is not a prediction, it is a risk signal that is most useful alongside your history, your labs and your physician's judgment.",
  },
  {
    q: "Saliva or blood, and does it hurt?",
    a: "Blood. In India every DNA Decoder report is read from one blood sample, drawn by a trained phlebotomist at home or at a Mr Yoda centre. It takes a minute and feels like any routine blood test.",
  },
  {
    q: "Do I need a referral?",
    a: "No. A licensed physician authorizes every order for you, so there is no separate appointment or paperwork before you book.",
  },
];

/* how many of the DNA questions the DNA Decoder page shows; the rest live on /faqs */
export const DNA_FAQS_ON_PAGE = 5;

/* MedMatch: the first four are the questions the page always carried; the rest draw on the
   page's own copy (panel coverage, turnaround, what the price includes, sharing with a doctor). */
export const MEDMATCH_FAQS: readonly FaqItem[] = [
  {
    q: "Can I share this with my pharmacist?",
    a: "Yes. Your pharmacist can use MedMatch results to flag interactions and adjust dosing. The report is designed to be shared with any prescriber or pharmacist.",
  },
  {
    q: "How do I give my sample?",
    a: "One blood sample, drawn by a trained phlebotomist at home or at a Mr Yoda centre. It goes straight to our lab.",
  },
  {
    q: "Do the results expire?",
    a: "No. Your genes do not change, so one MedMatch test keeps informing every prescription for the rest of your life.",
  },
  {
    q: "Do I need a referral?",
    a: "No. A licensed physician authorizes the order and reviews your report before it reaches you.",
  },
  {
    q: "How many medications does MedMatch cover?",
    a: "The Comprehensive PGx panel reads how your genes process 260+ medications across every major category. The focused panels cover the medications used in one area, such as heart health, mental health or pain relief.",
  },
  {
    q: "How long does the report take?",
    a: "Focused panels report in about two weeks from the day your swab reaches the lab, and the Comprehensive panel in about three. Your report appears in your account once the physician has reviewed it.",
  },
  {
    q: "What is included in the price?",
    a: "The home swab kit with postage, your response report across the panel's medications, physician review and sign-off, and a doctor-ready PDF you can share.",
  },
  {
    q: "Can my doctor use the results?",
    a: "Yes. Every report is written for clinicians and comes as a doctor-ready PDF, so your doctor can start a prescription from your biology instead of the population average.",
  },
];

/* how many of the MedMatch questions the MedMatch page shows; the rest live on /faqs */
export const MEDMATCH_FAQS_ON_PAGE = 5;

/* Yodaara, India: Joey's India brief (2026-10-12), all eleven on /yodaara and the same list on /faqs.
   His twelfth ("Can I pay in instalments?") waits for a confirmed EMI answer. The USA list below keeps
   its own questions (the old shared list said HSA / FSA, a US answer). */
export const YODAARA_FAQS: readonly FaqItem[] = [
  {
    q: "What is Yodaara?",
    a: "Yodaara is Mr Yoda's developmental health programme. It brings assessment, testing, nutrition guidance and coordinated care for children into one place.",
  },
  {
    q: "What is included when I book the Autism Decoder Panel?",
    a: "21 tests across 8 body systems from one home-collected sample, a genetic counsellor walkthrough of your results, and 12 months of Mr Yoda Initial Membership.",
  },
  {
    q: "What does Initial Membership give my family?",
    // Joey's correction (16 Oct): free home collection is no longer listed as a membership benefit
    a: "My Health set up around your child, with a daily care plan, medication tracking, progress logs and retest reminders, plus 10% off every test for every family member, for 12 months.",
  },
  {
    q: "Does FRAT come with membership too?",
    a: "Yes. FRAT is ₹12,999 and includes 12 months of Initial Membership.",
  },
  {
    q: "My child has already done some of these tests. Do I have to repeat them?",
    a: "No. On the panel page, switch off the tests your child has already done, upload those reports and request a custom panel. Our team will call you with the price. Custom panels do not include membership.",
  },
  {
    q: "Is this panel a diagnosis?",
    a: "No. Autism is diagnosed clinically by a specialist. The panel looks for biological factors that may be contributing to your child's symptoms, which helps shape the care plan.",
  },
  {
    q: "What is the screening call?",
    a: "A 30-minute, doctor-led conversation using the CARS assessment. No lab work, no commitment. Often the first step for families who are not sure yet.",
  },
  {
    q: "Do I need a referral?",
    a: "No. You can book a screening call or a test directly.",
  },
  {
    q: "How long do results take?",
    a: "5 to 7 weeks. Some tests are processed at specialist labs, which is why the full panel takes longer than routine bloodwork.",
  },
  {
    q: "Do supplements replace therapy?",
    a: "No. Supplements address specific findings, like a folate pathway issue. Therapy builds behaviour, communication and skills. Most care plans include both.",
  },
  {
    q: "Do you offer therapy?",
    a: "Yes. Personalised therapy plans, including behavioural and speech support, are part of the care plan built around your child's results.",
  },
];

/* the USA Yodaara page shows its first five; the rest live on /faqs under its filter */
export const YODAARA_FAQS_ON_PAGE = 5;

/* My Health: two regional lists (the US and India pages are written as separate experiences).
   Two questions in the brief were marked "needs product confirmation" (mobile availability,
   data after cancelling) and are left out until product answers them. */
export const MYHEALTH_FAQS_US: readonly FaqItem[] = [
  {
    q: "What is MyHealth?",
    a: "MyHealth is Mr. Yoda’s health monitoring platform and personal health record that helps you keep your health information, test results, lab reports, biomarkers, and connected health data together in one place. It gives you a convenient way to manage and track your health information online over time.",
  },
  {
    q: "Can I track my health test results with MyHealth?",
    a: "Yes. MyHealth allows you to track your health test results, lab results, and biomarkers over time, helping you monitor changes in your health beyond a single testing visit. Your results remain organized so you can review your health information in one place.",
  },
  {
    q: "Can I upload my previous lab results to MyHealth?",
    a: "Yes. You can upload eligible previous lab results and health records to MyHealth so your past health information can be kept together with your Mr. Yoda test results. This can help create a more complete online health record over time.",
  },
  {
    q: "Can I connect wearable health data to MyHealth?",
    a: "Yes. MyHealth can connect with supported platforms such as Oura, WHOOP, and Apple Health, allowing supported wearable and health data to be brought together with your test results and other health information in one place.",
  },
  {
    q: "Can I see my biomarkers over time?",
    a: "Yes. MyHealth is designed for biomarker tracking, helping you view health markers and test results over time rather than looking at individual results in isolation. Tracking changes in biomarkers can give you a clearer view of your health history.",
  },
  {
    q: "Can MyHealth keep my health information in one place?",
    a: "Yes. MyHealth brings your test results, uploaded lab reports, biomarkers, and supported connected health data together in one place. This creates a centralized personal health record that can make it easier to access and review your health information online.",
  },
  {
    q: "When will my test results appear in MyHealth?",
    a: "Test results appear in the app the next day, with a licensed physician reviewing each report before it is delivered to you. Actual timing may vary depending on the test and other factors.",
  },
  {
    q: "Where is MyHealth available?",
    a: "MyHealth is available through Mr. Yoda in California, Florida, Texas, Washington, Virginia, and Alabama. Available services, testing options, and MyHealth features may vary depending on your location.",
  },
];
export const MYHEALTH_FAQS_IN: readonly FaqItem[] = [
  { q: "What is My Health and how does it work?", a: "My Health brings your health information into one place, with reports, trends, biological age, plans, and more." },
  { q: "Do I need to take a test before I can use My Health?", a: "No. You can start with reports from any lab. My Health can use them to update your profile." },
  { q: "Will I still get reports on WhatsApp?", a: "Yes, exactly as before. My Health is where those reports become something you can actually explore." },
  { q: "Can reports from another lab be uploaded?", a: "Yes. Reports from another lab can be uploaded and used to update your profile." },
  { q: "Can I add my parents’ reports?", a: "Yes. Add them as family members and their reports appear in your account too." },
  { q: "Can one family account manage health records for parents and children together?", a: "Yes. Add parents and children as family members and switch profiles to view each person’s reports in one account." },
  { q: "Does it recommend medicines?", a: "No. Only supplement suggestions, based on your reports. Medicines are always your doctor’s decision." },
  { q: "Is the data private?", a: "Your data is encrypted, visible only to you and the reviewing doctor. Never shared without consent." },
  { q: "Do I pay extra for My Health?", a: "It comes included with Yodaara. For other tests, Mr. Yoda Club unlocks it." }, // DNA Decoder and MedMatch are not offered in the USA yet
];
export const MYHEALTH_FAQS_ON_PAGE = 5;

/* ============================================================
   USA sets from the SEO FAQ sheet (2026-09-23). Each product set shows its
   first *_ON_PAGE questions on the product page; the rest sit under the
   topic on /faqs. HOME_FAQS_US doubles as the USA "General" topic.
   ============================================================ */
export const HOME_FAQS_US: readonly FaqItem[] = [
  {
    "q": "What does the USA membership include?",
    "a": "One biomarker membership includes two testing visits a year, with the full panel of 164 biomarkers across 17 categories at both visits and your results in MyHealth. Results arrive 24-48 hours after your sample reaches our lab."
  },
  {
    "q": "Can I choose individual biomarkers?",
    "a": "The membership panel is fixed and included as a whole at both visits. You can explore the individual biomarkers and their explanations, but they are not selected, removed or purchased separately."
  },
  {
    "q": "How do the two yearly visits work?",
    "a": "Visit 1 gives you a full set of results. Three to six months later, visit 2 runs the full panel again so you can see what changed in MyHealth. If something still needs a closer look, you can add a retest for it."
  },
  {
    "q": "How much does membership cost?",
    "a": "The Biomarker Membership is $299 a year at launch (list price $399), paid once by credit or debit card, Google Pay or Apple Pay. It covers both visits."
  },
  {
    "q": "Are DNA Decoder, MedMatch and Yodaara still available?",
    "a": "Yes. DNA Decoder, MedMatch, Nutrigenomics, Sports Genetics and Yodaara are specialist panels you can choose on their own, with the same panel options as before."
  },
  {
    "q": "Where can my sample be collected?",
    "a": "At home, a phlebotomist comes to the address of the person being tested within a 2-hour arrival window you choose, from 5 am to 2 pm. You can also visit one of our two Dallas-area labs."
  },
  {
    "q": "Can I book for someone in my family?",
    "a": "Yes. At checkout, choose who is being tested. Family members can live anywhere we collect, so you can book a Dallas visit from New York."
  },
  {
    "q": "Where can I see my results?",
    "a": "MyHealth brings results together by body system, with individual biomarkers within each group. Review previous results and discuss changes with your healthcare professional. A result alone is not a diagnosis."
  }
];

export const DNA_FAQS_US: readonly FaqItem[] = [
  {
    q: "What is DNA Decoder?",
    a: "DNA Decoder is a genetic testing panel designed to analyze your DNA and provide insights into inherited health risks, genetic health factors, and other genetic characteristics included in the selected panel. The test uses your DNA to provide personalized genetic information based on the areas analyzed.",
  },
  {
    q: "Is DNA Decoder a blood test?",
    a: "No. DNA Decoder is a DNA test and genetic test that uses a DNA sample rather than a standard blood test. Your sample is analyzed to identify genetic information relevant to the areas covered by your selected genetic testing panel.",
  },
  {
    q: "How often do I need to take a DNA Decoder test?",
    a: "Your underlying DNA does not normally change, so genetic information obtained from a DNA sample can remain useful over time. Unlike routine health tests that may need to be repeated regularly, a genetic test generally does not need to be repeated simply because time has passed.",
  },
  {
    q: "What can my DNA Decoder report tell me?",
    a: "Your DNA Decoder report can provide genetic insights related to inherited health risks, genetic characteristics, and other areas included in the selected DNA testing panel. The report is designed to help you understand relevant genetic information and how it may relate to your health.",
  },
  {
    q: "Can DNA Decoder help me understand inherited health risks?",
    a: "Yes. DNA Decoder is designed to provide information about genetic factors associated with inherited health risks. A genetic testing panel can identify certain genetic variants relevant to the conditions and health areas included in the test, providing additional information for understanding your genetic profile.",
  },
  {
    q: "Can DNA results change over time?",
    a: "Your underlying DNA does not normally change. However, the interpretation of genetic information can evolve as scientific research develops and new evidence becomes available. This means your genetic test results may be interpreted differently in the future even though your DNA itself remains the same.",
  },
  {
    q: "Can DNA Decoder results support conversations with my healthcare provider?",
    a: "Yes. Your genetic test results can provide additional information that may support more informed conversations with your healthcare provider. Your provider can help you understand your genetic report, discuss relevant health factors, and determine whether any further evaluation or testing may be appropriate.",
  },
  {
    q: "Where is DNA Decoder available?",
    a: "DNA Decoder is available through Mr. Yoda in California, Florida, Texas, Washington, Virginia, and Alabama. Availability, testing options, and service coverage may vary depending on your location. Check your local Mr. Yoda availability to confirm whether DNA testing services are offered in your area.",
  },
];

export const MEDMATCH_FAQS_US: readonly FaqItem[] = [
  {
    q: "What is MedMatch?",
    a: "MedMatch is a pharmacogenomic testing panel that analyzes genetic differences that may influence how your body processes and responds to certain medications. This type of genetic testing for medication response can provide insights into how your genetics may affect medication processing and response.",
  },
  {
    q: "How does MedMatch pharmacogenomic testing work?",
    a: "MedMatch uses a DNA sample to analyze genetic information associated with medication response. The results provide pharmacogenomic insights into how your biology may influence the way certain medications are processed and how you may respond to them.",
  },
  {
    q: "Does MedMatch tell me which medication to take?",
    a: "No. MedMatch provides genetic medication-response information that may support discussions with your healthcare provider about medication options. The results do not replace professional medical advice, diagnosis, or treatment recommendations.",
  },
  {
    q: "Can MedMatch help explain differences in medication response?",
    a: "Yes. Genetic differences can influence how some medications are processed and may contribute to differences in medication response or side effects. MedMatch provides pharmacogenetic information that can help identify genetic factors associated with these differences.",
  },
  {
    q: "Do I need to take MedMatch more than once?",
    a: "Generally, your underlying genetic information does not change. Because of this, the pharmacogenomic information obtained through MedMatch can continue to be useful over time and does not normally need to be repeated simply because time has passed.",
  },
  {
    q: "What types of medications can MedMatch cover?",
    a: "MedMatch is designed to provide pharmacogenomic information for medications across multiple therapeutic areas. The specific drugs and medication-response genes covered depend on the MedMatch panel selected.",
  },
  {
    q: "How can MedMatch results be used?",
    a: "MedMatch results provide genetic information about medication response that you can discuss with your healthcare provider. These insights may support conversations about medication options, expected response, and factors that may influence how certain medications are processed.",
  },
  {
    q: "Where is MedMatch available?",
    a: "MedMatch is available through Mr. Yoda in California, Florida, Texas, Washington, Virginia, and Alabama. Availability, testing options, and services may vary depending on your location. Check your local Mr. Yoda availability to confirm whether MedMatch testing is offered in your area.",
  },
];

export const YODAARA_FAQS_US: readonly FaqItem[] = [
  {
    q: "What is Yodaara?",
    a: "Yodaara is a connected child developmental support pathway designed to help parents understand developmental concerns, explore possible contributing factors, and identify relevant next steps. It brings together developmental assessment, guidance, and support to help families better understand a child’s developmental needs.",
  },
  {
    q: "When should I consider a child development assessment?",
    a: "A child development assessment may be useful when you notice persistent differences in communication, social interaction, repetitive behaviors, sensory responses, learning, or other developmental patterns. A developmental assessment can help provide a clearer understanding of the concerns being observed and guide appropriate next steps.",
  },
  {
    q: "Is Yodaara only for autism?",
    a: "No. Yodaara looks at the broader child development and developmental assessment picture rather than focusing on one symptom or diagnosis in isolation. It can help families explore a range of developmental concerns, including concerns that may be associated with autism.",
  },
  {
    q: "What developmental concerns can Yodaara help investigate?",
    a: "Yodaara can help families explore developmental concerns involving communication, social interaction, repetitive behaviors, sensory responses, learning, and other broader developmental patterns. The pathway is designed to help parents better understand areas of concern and identify relevant next steps.",
  },
  {
    q: "What happens after a Yodaara assessment?",
    a: "After a developmental assessment, Yodaara continues with guidance designed to help families understand the findings and identify relevant next steps. Depending on the concerns being explored, this may help parents determine what additional support, evaluation, or professional guidance may be appropriate.",
  },
  {
    q: "Does Yodaara provide personalized guidance?",
    a: "Yes. Yodaara is designed to provide personalized developmental guidance based on the concerns being explored and the findings from the assessment. The goal is to help families understand their child’s developmental needs and navigate the next steps more clearly.",
  },
  {
    q: "Who can use Yodaara?",
    a: "Yodaara is designed for parents and families seeking support for child developmental concerns, including concerns related to communication, social development, behavior, sensory responses, or other developmental patterns. It can help families understand what they are observing and determine what to explore next.",
  },
  {
    q: "Where is Yodaara available?",
    a: "Yodaara is available through Mr. Yoda in California, Florida, Texas, Washington, Virginia, and Alabama. Availability, assessment options, and services may vary depending on your location. Check your local Mr. Yoda availability to confirm which Yodaara services are offered in your area.",
  },
];

/* state FAQs: all six on /faqs#locations; Texas also on the Dallas-Fort Worth and
   Houston pages, Virginia on the Virginia page */
export const LOCATION_FAQS_US: readonly { state: string; items: readonly FaqItem[] }[] = [
  { state: "California", items: [
    {
      q: "What health testing is available in California?",
      a: "Mr. Yoda offers health testing in California, including blood testing, genetic testing, and personalized health services. Available tests and collection options may vary depending on your specific location and the service selected.",
    },
    {
      q: "Can I track my health test results online in California?",
      a: "Yes. MyHealth allows you to keep past lab results, test results, biomarkers, and supported health data together and track your health information over time. Availability of testing and services may vary by location in California.",
    },
    {
      q: "Can I get genetic testing in California through Mr. Yoda?",
      a: "Yes. Mr. Yoda offers genetic testing in California covering areas such as inherited health risks, medication response, nutrition, and sports-related genetics. Specific tests and panels may vary depending on your location.",
    },
    {
      q: "How can I find Mr. Yoda health testing near me in California?",
      a: "Mr. Yoda offers health testing in select locations across California. To find health testing near you, check the Mr. Yoda locations available in your area and review the testing services and collection options offered at your nearby location.",
    },
  ] },
  { state: "Florida", items: [
    {
      q: "What health testing is available in Florida?",
      a: "Mr. Yoda offers health testing in Florida, including blood tests, genetic testing, and personalized health services. Available tests, services, and collection options depend on your location and the service selected.",
    },
    {
      q: "Can I track my health test results online in Florida?",
      a: "Yes. MyHealth helps you keep previous lab results, Mr. Yoda test results, biomarkers, and supported health data together so you can track your health information over time.",
    },
    {
      q: "Can I get genetic testing in Florida through Mr. Yoda?",
      a: "Yes. Mr. Yoda provides genetic testing in Florida across areas such as inherited health risks, medication response, nutrition, and sports-related genetics. Test availability may vary by location and selected panel.",
    },
    {
      q: "Is there a Mr. Yoda testing location near me in Florida?",
      a: "Mr. Yoda has testing services available in select areas of Florida. To find a Mr. Yoda testing location near you, check the locations serving your area and confirm available tests, collection options, and services.",
    },
  ] },
  { state: "Texas", items: [
    {
      q: "What health testing is available in Texas?",
      a: "Mr. Yoda offers health testing in Texas, including blood testing, genetic testing, and other personalized health services. Testing availability and collection options may differ depending on your location.",
    },
    {
      q: "Can I track my health test results online in Texas?",
      a: "Yes. MyHealth allows you to access and organize your health test results, eligible past lab reports, biomarkers, and supported connected health data so you can monitor your health information over time.",
    },
    {
      q: "Can I get genetic testing in Texas through Mr. Yoda?",
      a: "Yes. Mr. Yoda offers genetic testing in Texas covering areas such as inherited health risks, medication response, nutrition, and sports-related genetics. Specific genetic tests may depend on your location.",
    },
    {
      q: "How can I find health testing near me in Texas?",
      a: "Mr. Yoda offers health testing in select locations throughout Texas. To find health testing near you, check the Mr. Yoda locations in your area and review the available testing and collection options before booking.",
    },
  ] },
  { state: "Washington", items: [
    {
      q: "What health testing is available in Washington?",
      a: "Mr. Yoda offers health testing in Washington, including blood tests, genetic testing, and personalized health services. Available services and collection options may vary depending on your location.",
    },
    {
      q: "Can I track my health test results online in Washington?",
      a: "Yes. MyHealth allows you to keep your test results, eligible previous lab results, biomarkers, and supported health data together and review your health information over time.",
    },
    {
      q: "Can I get genetic testing in Washington through Mr. Yoda?",
      a: "Yes. Mr. Yoda offers genetic testing in Washington across areas including inherited health risks, medication response, nutrition, and sports-related genetics. Availability may vary by location and selected panel.",
    },
    {
      q: "Is there a Mr. Yoda testing location nearby in Washington?",
      a: "Mr. Yoda provides testing services in select areas of Washington. To find a nearby testing location, check the Mr. Yoda locations serving your area and confirm which tests and collection options are currently available.",
    },
  ] },
  { state: "Virginia", items: [
    {
      q: "What health testing is available in Virginia?",
      a: "Mr. Yoda offers health testing in Virginia, including blood testing, genetic testing, and other personalized health services. Available tests and collection methods may vary based on your local area.",
    },
    {
      q: "Can I track my health test results online in Virginia?",
      a: "Yes. MyHealth helps you access and organize your health test results, eligible previous lab reports, biomarkers, and supported health information so you can follow changes over time.",
    },
    {
      q: "Can I get genetic testing in Virginia through Mr. Yoda?",
      a: "Yes. Mr. Yoda offers genetic testing in Virginia for areas such as inherited health risks, medication response, nutrition, and sports-related genetics. Specific test availability depends on your location and selected panel.",
    },
    {
      q: "How can I find genetic testing near me in Virginia?",
      a: "Mr. Yoda offers genetic testing in select areas of Virginia. To find genetic testing near you, check the Mr. Yoda locations available in your area and confirm the genetic panels and testing options offered at that location.",
    },
  ] },
  { state: "Alabama", items: [
    {
      q: "What health testing is available in Alabama?",
      a: "Mr. Yoda offers health testing in Alabama, including blood testing, genetic testing, and personalized health services. Available tests and collection options may vary depending on your location.",
    },
    {
      q: "Can I track my health test results online in Alabama?",
      a: "Yes. MyHealth allows you to keep past lab results, Mr. Yoda test results, biomarkers, and supported health data together and track your health information over time.",
    },
    {
      q: "Can I get genetic testing in Alabama through Mr. Yoda?",
      a: "Yes. Mr. Yoda offers genetic testing in Alabama covering areas such as inherited health risks, medication response, nutrition, and sports-related genetics. Specific tests and panels may vary depending on your location.",
    },
    {
      q: "Where can I find Mr. Yoda health testing nearby in Alabama?",
      a: "Mr. Yoda offers health testing in select locations across Alabama. To find health testing nearby, check the Mr. Yoda location serving your area and review the available tests, collection options, and services.",
    },
  ] },
];

/* India city FAQs from the SEO sheet "Mr. Yoda India FAQs" (2026-09-23): ten questions per service city.
   All eight cities sit under the Locations topic on /faqs (one city at a time); Hyderabad's set also
   opens the Hyderabad location page's FAQ. */
export const INDIA_CITY_FAQS: readonly { city: string; items: readonly FaqItem[] }[] = [
  {
    city: "Hyderabad",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Hyderabad online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Hyderabad covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Hyderabad covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Hyderabad (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Hyderabad includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Hyderabad covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Hyderabad with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Hyderabad, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Hyderabad to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Hyderabad, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Tirupati",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Tirupati online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Tirupati covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Tirupati covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Tirupati (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Tirupati includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Tirupati covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Tirupati with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Tirupati, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Tirupati to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Tirupati, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Kakinada",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Kakinada online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Kakinada covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Kakinada covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Kakinada (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Kakinada includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Kakinada covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Kakinada with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Kakinada, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Kakinada to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Kakinada, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Guntur",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Guntur online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Guntur covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Guntur covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Guntur (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Guntur includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Guntur covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Guntur with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Guntur, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Guntur to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Guntur, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Kadapa",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Kadapa online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Kadapa covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Kadapa covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Kadapa (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Kadapa includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Kadapa covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Kadapa with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Kadapa, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Kadapa to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Kadapa, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Khammam",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Khammam online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Khammam covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Khammam covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Khammam (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Khammam includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Khammam covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Khammam with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Khammam, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Khammam to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Khammam, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Warangal",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Warangal online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Warangal covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Warangal covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Warangal (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Warangal includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Warangal covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Warangal with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Warangal, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Warangal to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Warangal, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience." },
    ],
  },
  {
    city: "Visakhapatnam",
    items: [
      { q: "How do I book a full body checkup?", a: "Book a full body checkup in Visakhapatnam online in a few clicks. Pick a package covering 60+ parameters, choose a home sample collection slot, and get your complete health report digitally." },
      { q: "What does a fever test package include?", a: "A fever test package in Visakhapatnam covers dengue, malaria, typhoid, and a Complete Blood Count (CBC) to identify the cause of unexplained fever, without leaving home." },
      { q: "How can I book a diabetes test?", a: "Book a diabetes test in Visakhapatnam covering HbA1c and fasting blood sugar. Since diabetes often shows no early symptoms, this test helps detect it before complications develop." },
      { q: "When should I book a thyroid test?", a: "Tired, gaining weight, or sleeping poorly? Don’t blame stress. Book a thyroid test in Visakhapatnam (TSH, T3, T4) to get clear, accurate answers about your thyroid health." },
      { q: "What is included in a heart checkup?", a: "A heart checkup in Visakhapatnam includes a lipid profile and ECG to assess cardiac risk factors early, since heart disease can build up silently over years without symptoms." },
      { q: "What does a women’s health checkup cover?", a: "A women’s health checkup in Visakhapatnam covers hormone testing, PCOS screening, and general wellness built around real questions, with time to actually discuss your results." },
      { q: "How do I book a senior citizen health checkup for a parent?", a: "Book a senior citizen health checkup in Visakhapatnam with home sample collection, so elderly parents don’t need to travel. Includes complete geriatric screening for age-related risks." },
      { q: "Are pregnancy test packages trimester-specific?", a: "Yes. Book trimester-wise pregnancy test packages in Visakhapatnam, since each stage of pregnancy needs a different set of tests, with home sample collection available throughout." },
      { q: "How do I book an allergy test?", a: "Book an allergy test in Visakhapatnam to find out what’s triggering your symptoms - food, dust, pollen, or other allergens - so you’re not guessing anymore." },
      { q: "Is home sample collection available for all packages?", a: "Yes, most health checkup packages in Visakhapatnam, including full body checkups, diabetes, thyroid, and senior citizen tests, offer free home sample collection at your convenience. &nbsp; &nbsp;" },
    ],
  },
];
