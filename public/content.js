// content.js
// Structured, per-language content for the repeating sections.
// "icon" keys map to the ICONS dictionary defined in app.js

const CONTENT = {
  bn: {
    services: [
      {icon:"megaphone", title:"ডিজিটাল মার্কেটিং", desc:"সম্পূর্ণ ডিজিটাল মার্কেটিং সল্যুশন, অ্যাড ক্যাম্পেইন থেকে গ্রোথ স্ট্র্যাটেজি পর্যন্ত।"},
      {icon:"shield", title:"সাইবার সিকিউরিটি", desc:"আপনার ব্যবসা ও ডেটাকে অনলাইন হুমকি থেকে সুরক্ষিত রাখা।"},
      {icon:"code", title:"কাস্টম ওয়েবসাইট ডেভেলপমেন্ট", desc:"আপনার ব্র্যান্ডের জন্য দ্রুত, নিরাপদ ও সুন্দর ওয়েবসাইট।"},
      {icon:"search", title:"এসইও সার্ভিস", desc:"গুগল সার্চে আপনার ব্র্যান্ডকে শীর্ষে নিয়ে যাওয়া।"},
      {icon:"film", title:"ভিডিও এডিটিং", desc:"পেশাদার মানের ভিডিও, যা দর্শককে ধরে রাখে।"},
      {icon:"palette", title:"গ্রাফিক ডিজাইন", desc:"চোখে পড়ার মতো ভিজ্যুয়াল যা বলে দেয় আপনার ব্র্যান্ডের গল্প।"},
      {icon:"play", title:"২ডি অ্যানিমেশন", desc:"গল্প বলার জন্য প্রাণবন্ত ২ডি অ্যানিমেশন।"},
      {icon:"waves", title:"মোশন গ্রাফিক্স", desc:"গতিশীল গ্রাফিক্স যা কন্টেন্টকে করে তোলে আকর্ষণীয়।"},
      {icon:"sparkles", title:"এআই সার্ভিস", desc:"ব্যবসার জন্য স্মার্ট এআই টুল ও অটোমেশন সল্যুশন।"}
    ],
    skills: [
      {name:"ডিজিটাল মার্কেটিং এক্সপার্ট", level:95},
      {name:"ভিডিও এডিটিং এক্সপার্ট", level:90},
      {name:"গ্রাফিক ডিজাইন ও এসইও এক্সপার্ট", level:92},
      {name:"সাইবার সিকিউরিটি এক্সপার্ট", level:88}
    ],
    portfolio: [
      {icon:"trend", tag:"ডিজিটাল মার্কেটিং", title:"ই-কমার্স ব্র্যান্ড গ্রোথ ক্যাম্পেইন", desc:"সোশ্যাল মিডিয়া অ্যাড ও এসইও দিয়ে অনলাইন সেলস বৃদ্ধি।"},
      {icon:"browser", tag:"ওয়েব ডেভেলপমেন্ট", title:"কর্পোরেট ওয়েবসাইট রিডিজাইন", desc:"পুরনো ওয়েবসাইটকে দ্রুত ও নিরাপদ আধুনিক সাইটে রূপান্তর।"},
      {icon:"shield", tag:"সাইবার সিকিউরিটি", title:"স্টার্টআপের জন্য সাইবার সিকিউরিটি অডিট", desc:"দুর্বলতা চিহ্নিত করে নিরাপত্তা ব্যবস্থা শক্তিশালী করা।"}
    ],
    certs: [
      {title:"সাইবার সিকিউরিটি সার্টিফিকেশন", desc:"সাইবার সিকিউরিটি বিষয়ে পেশাদার প্রশিক্ষণ ও সনদ।"},
      {title:"কম্পিউটার ইঞ্জিনিয়ারিং", desc:"কম্পিউটার ইঞ্জিনিয়ারিং বিষয়ে শিক্ষাগত যোগ্যতা।"}
    ],
    blog: [
      {title:"২০২৬ সালের ডিজিটাল মার্কেটিং ট্রেন্ড", desc:"এই বছরের সবচেয়ে গুরুত্বপূর্ণ মার্কেটিং পরিবর্তনগুলো।"},
      {title:"ছোট ব্যবসার জন্য সাইবার সিকিউরিটি টিপস", desc:"সহজ কিছু পদক্ষেপে ব্যবসাকে নিরাপদ রাখুন।"},
      {title:"এআই টুল যা আপনার কাজ সহজ করবে", desc:"প্রতিদিনের কাজে ব্যবহারযোগ্য কিছু স্মার্ট টুল।"}
    ]
  },
  en: {
    services: [
      {icon:"megaphone", title:"Digital Marketing", desc:"Complete digital marketing solutions, from ad campaigns to growth strategy."},
      {icon:"shield", title:"Cyber Security", desc:"Protecting your business and data from online threats."},
      {icon:"code", title:"Custom Website Development", desc:"Fast, secure, and beautifully crafted websites for your brand."},
      {icon:"search", title:"SEO Services", desc:"Taking your brand to the top of Google search."},
      {icon:"film", title:"Video Editing", desc:"Professional-grade videos that keep viewers watching."},
      {icon:"palette", title:"Graphic Design", desc:"Eye-catching visuals that tell your brand's story."},
      {icon:"play", title:"2D Animation", desc:"Lively 2D animations that bring stories to life."},
      {icon:"waves", title:"Motion Graphics", desc:"Dynamic graphics that make content stand out."},
      {icon:"sparkles", title:"AI Services", desc:"Smart AI tools and automation solutions for business."}
    ],
    skills: [
      {name:"Digital Marketing Expert", level:95},
      {name:"Video Editing Expert", level:90},
      {name:"Graphic Design & SEO Expert", level:92},
      {name:"Cyber Security Expert", level:88}
    ],
    portfolio: [
      {icon:"trend", tag:"Digital Marketing", title:"E-commerce Brand Growth Campaign", desc:"Boosting online sales through social ads and SEO."},
      {icon:"browser", tag:"Web Development", title:"Corporate Website Redesign", desc:"Transforming a legacy site into a fast, secure modern platform."},
      {icon:"shield", tag:"Cyber Security", title:"Cyber Security Audit for a Startup", desc:"Identifying vulnerabilities and strengthening security posture."}
    ],
    certs: [
      {title:"Cyber Security Certification", desc:"Professional training and certification in cyber security."},
      {title:"Computer Engineering", desc:"Academic background in computer engineering."}
    ],
    blog: [
      {title:"Digital Marketing Trends for 2026", desc:"The most important marketing shifts of the year."},
      {title:"Cyber Security Tips for Small Businesses", desc:"Simple steps to keep your business safe."},
      {title:"AI Tools That Simplify Your Work", desc:"A few smart tools worth adding to your daily workflow."}
    ]
  },
  hi: {
    services: [
      {icon:"megaphone", title:"डिजिटल मार्केटिंग", desc:"विज्ञापन अभियान से लेकर ग्रोथ रणनीति तक, संपूर्ण समाधान।"},
      {icon:"shield", title:"साइबर सुरक्षा", desc:"आपके व्यवसाय और डेटा को ऑनलाइन खतरों से सुरक्षित रखना।"},
      {icon:"code", title:"कस्टम वेबसाइट डेवलपमेंट", desc:"आपके ब्रांड के लिए तेज़, सुरक्षित और खूबसूरत वेबसाइट।"},
      {icon:"search", title:"एसईओ सेवाएं", desc:"आपके ब्रांड को गूगल सर्च में शीर्ष पर पहुंचाना।"},
      {icon:"film", title:"वीडियो एडिटिंग", desc:"पेशेवर स्तर के वीडियो जो दर्शकों को बांधे रखें।"},
      {icon:"palette", title:"ग्राफिक डिज़ाइन", desc:"आकर्षक विज़ुअल्स जो आपके ब्रांड की कहानी कहें।"},
      {icon:"play", title:"2D एनिमेशन", desc:"कहानियों को जीवंत बनाने वाले 2D एनिमेशन।"},
      {icon:"waves", title:"मोशन ग्राफिक्स", desc:"गतिशील ग्राफिक्स जो कंटेंट को खास बनाएं।"},
      {icon:"sparkles", title:"एआई सेवाएं", desc:"व्यवसाय के लिए स्मार्ट एआई टूल्स और ऑटोमेशन।"}
    ],
    skills: [
      {name:"डिजिटल मार्केटिंग विशेषज्ञ", level:95},
      {name:"वीडियो एडिटिंग विशेषज्ञ", level:90},
      {name:"ग्राफिक डिज़ाइन और एसईओ विशेषज्ञ", level:92},
      {name:"साइबर सुरक्षा विशेषज्ञ", level:88}
    ],
    portfolio: [
      {icon:"trend", tag:"डिजिटल मार्केटिंग", title:"ई-कॉमर्स ब्रांड ग्रोथ कैंपेन", desc:"सोशल मीडिया विज्ञापन और एसईओ से ऑनलाइन बिक्री बढ़ाना।"},
      {icon:"browser", tag:"वेब डेवलपमेंट", title:"कॉर्पोरेट वेबसाइट रीडिज़ाइन", desc:"पुरानी साइट को तेज़ और सुरक्षित आधुनिक साइट में बदलना।"},
      {icon:"shield", tag:"साइबर सुरक्षा", title:"स्टार्टअप के लिए साइबर सुरक्षा ऑडिट", desc:"कमजोरियों की पहचान कर सुरक्षा को मज़बूत बनाना।"}
    ],
    certs: [
      {title:"साइबर सुरक्षा प्रमाणपत्र", desc:"साइबर सुरक्षा में पेशेवर प्रशिक्षण और प्रमाणन।"},
      {title:"कंप्यूटर इंजीनियरिंग", desc:"कंप्यूटर इंजीनियरिंग में शैक्षणिक योग्यता।"}
    ],
    blog: [
      {title:"2026 के डिजिटल मार्केटिंग ट्रेंड्स", desc:"इस साल के सबसे अहम मार्केटिंग बदलाव।"},
      {title:"छोटे व्यवसायों के लिए साइबर सुरक्षा टिप्स", desc:"अपने व्यवसाय को सुरक्षित रखने के सरल कदम।"},
      {title:"एआई टूल्स जो आपका काम आसान बनाएं", desc:"रोज़ के काम में उपयोगी कुछ स्मार्ट टूल्स।"}
    ]
  },
  ar: {
    services: [
      {icon:"megaphone", title:"التسويق الرقمي", desc:"حلول تسويق رقمي متكاملة، من الحملات الإعلانية إلى استراتيجية النمو."},
      {icon:"shield", title:"الأمن السيبراني", desc:"حماية عملك وبياناتك من التهديدات الإلكترونية."},
      {icon:"code", title:"تطوير مواقع مخصصة", desc:"مواقع سريعة وآمنة ومصممة بعناية لعلامتك التجارية."},
      {icon:"search", title:"خدمات السيو", desc:"الارتقاء بعلامتك التجارية إلى قمة نتائج بحث جوجل."},
      {icon:"film", title:"مونتاج الفيديو", desc:"فيديوهات احترافية تجذب المشاهدين."},
      {icon:"palette", title:"التصميم الجرافيكي", desc:"تصاميم بصرية جذابة تحكي قصة علامتك التجارية."},
      {icon:"play", title:"رسوم متحركة ثنائية الأبعاد", desc:"رسوم متحركة نابضة بالحياة لسرد القصص."},
      {icon:"waves", title:"الرسوم المتحركة (موشن جرافيك)", desc:"رسومات متحركة ديناميكية تجعل المحتوى مميزاً."},
      {icon:"sparkles", title:"خدمات الذكاء الاصطناعي", desc:"أدوات ذكاء اصطناعي وحلول أتمتة ذكية للأعمال."}
    ],
    skills: [
      {name:"خبير التسويق الرقمي", level:95},
      {name:"خبير مونتاج الفيديو", level:90},
      {name:"خبير التصميم الجرافيكي والسيو", level:92},
      {name:"خبير الأمن السيبراني", level:88}
    ],
    portfolio: [
      {icon:"trend", tag:"التسويق الرقمي", title:"حملة نمو علامة تجارية للتجارة الإلكترونية", desc:"زيادة المبيعات عبر الإعلانات الاجتماعية والسيو."},
      {icon:"browser", tag:"تطوير الويب", title:"إعادة تصميم موقع شركة", desc:"تحويل موقع قديم إلى منصة حديثة سريعة وآمنة."},
      {icon:"shield", tag:"الأمن السيبراني", title:"تدقيق أمني لشركة ناشئة", desc:"تحديد الثغرات وتعزيز الوضع الأمني."}
    ],
    certs: [
      {title:"شهادة في الأمن السيبراني", desc:"تدريب مهني وشهادة في مجال الأمن السيبراني."},
      {title:"هندسة الحاسوب", desc:"خلفية أكاديمية في هندسة الحاسوب."}
    ],
    blog: [
      {title:"اتجاهات التسويق الرقمي لعام 2026", desc:"أهم تحولات التسويق هذا العام."},
      {title:"نصائح أمنية للشركات الصغيرة", desc:"خطوات بسيطة للحفاظ على أمان عملك."},
      {title:"أدوات ذكاء اصطناعي تسهل عملك", desc:"بعض الأدوات الذكية المفيدة في عملك اليومي."}
    ]
  },
  es: {
    services: [
      {icon:"megaphone", title:"Marketing Digital", desc:"Soluciones completas de marketing digital, desde campañas hasta estrategia de crecimiento."},
      {icon:"shield", title:"Ciberseguridad", desc:"Protegiendo tu negocio y datos de amenazas en línea."},
      {icon:"code", title:"Desarrollo Web Personalizado", desc:"Sitios web rápidos, seguros y bien diseñados para tu marca."},
      {icon:"search", title:"Servicios SEO", desc:"Llevando tu marca a lo más alto de Google."},
      {icon:"film", title:"Edición de Video", desc:"Videos de calidad profesional que cautivan a la audiencia."},
      {icon:"palette", title:"Diseño Gráfico", desc:"Visuales atractivos que cuentan la historia de tu marca."},
      {icon:"play", title:"Animación 2D", desc:"Animaciones 2D vibrantes que dan vida a las historias."},
      {icon:"waves", title:"Motion Graphics", desc:"Gráficos dinámicos que hacen destacar el contenido."},
      {icon:"sparkles", title:"Servicios de IA", desc:"Herramientas de IA inteligentes y soluciones de automatización."}
    ],
    skills: [
      {name:"Experto en Marketing Digital", level:95},
      {name:"Experto en Edición de Video", level:90},
      {name:"Experto en Diseño Gráfico y SEO", level:92},
      {name:"Experto en Ciberseguridad", level:88}
    ],
    portfolio: [
      {icon:"trend", tag:"Marketing Digital", title:"Campaña de Crecimiento para E-commerce", desc:"Aumento de ventas online mediante anuncios sociales y SEO."},
      {icon:"browser", tag:"Desarrollo Web", title:"Rediseño de Sitio Corporativo", desc:"Transformando un sitio antiguo en una plataforma moderna, rápida y segura."},
      {icon:"shield", tag:"Ciberseguridad", title:"Auditoría de Ciberseguridad para Startup", desc:"Identificando vulnerabilidades y fortaleciendo la seguridad."}
    ],
    certs: [
      {title:"Certificación en Ciberseguridad", desc:"Formación profesional y certificación en ciberseguridad."},
      {title:"Ingeniería en Computación", desc:"Formación académica en ingeniería en computación."}
    ],
    blog: [
      {title:"Tendencias de Marketing Digital 2026", desc:"Los cambios de marketing más importantes del año."},
      {title:"Consejos de Ciberseguridad para Pequeñas Empresas", desc:"Pasos simples para mantener tu negocio seguro."},
      {title:"Herramientas de IA que Simplifican tu Trabajo", desc:"Algunas herramientas inteligentes útiles para el día a día."}
    ]
  }
};
