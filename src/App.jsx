import React, { useState, useEffect } from 'react';
import { Monitor, Smartphone, Download, Copy, Trash2, Plus, AlertTriangle, CheckCircle, Save, RefreshCw, Code, ExternalLink, ChevronDown, ChevronRight, Palette } from 'lucide-react';

// --- UTILIDADES MATEMÁTICAS E VALIDAÇÕES ---

const validateGTM = (id) => /^GTM-[A-Z0-9]+$/.test(id.trim());
const validatePixel = (id) => /^\d+$/.test(id.trim());

const getVideoEmbedUrl = (url) => {
  if (!url) return '';
  const youtubeRegExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const youtubeMatch = url.match(youtubeRegExp);
  if (youtubeMatch && youtubeMatch[2].length === 11) return `https://www.youtube.com/embed/${youtubeMatch[2]}`;
  
  const vimeoRegExp = /(?:https?:\/\/)?(?:www\.)?vimeo\.com\/(\d+)/;
  const vimeoMatch = url.match(vimeoRegExp);
  if (vimeoMatch && vimeoMatch[1]) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  
  if (url.includes('embed')) return url;
  return '';
};

// Conversões de Cor
const hexToRgb = (hex) => {
  if(!hex || hex.includes('gradient')) return null;
  const shorthandRegex = /^#?([a-f\d])([a-f\d])([a-f\d])$/i;
  hex = hex.replace(shorthandRegex, (m, r, g, b) => r + r + g + g + b + b);
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) } : null;
};

const getLuminance = (r, g, b) => {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
};

const getContrastRatio = (hex1, hex2) => {
  if(!hex1 || !hex2 || hex1.includes('gradient') || hex2.includes('gradient')) return 0;
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  if (!rgb1 || !rgb2) return 0;
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
};

const hexToHSL = (hex) => {
  let rgb = hexToRgb(hex);
  if (!rgb) return { h: 0, s: 0, l: 0 };
  let { r, g, b } = rgb;
  r /= 255; g /= 255; b /= 255;
  let max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0; 
  } else {
    let d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
};

const hslToHex = (h, s, l) => {
  s /= 100; l /= 100;
  let c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  let toHex = (n) => {
    let hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const generateVariations = (hex) => {
  if (!hex || hex.includes('gradient')) return [];
  const { h, s, l } = hexToHSL(hex);
  return [
    hslToHex(h, s, Math.max(l - 30, 5)),
    hslToHex(h, s, Math.max(l - 15, 10)),
    hex,
    hslToHex(h, s, Math.min(l + 15, 90)),
    hslToHex(h, s, Math.min(l + 30, 95)),
  ];
};

// --- ESTADOS INICIAIS ---

const INITIAL_STATE = {
  pageType: 'Sales Page / VSL',
  meta: {
    pageTitle: '',
    description: '',
  },
  funnel: {
    productPrice: 'R$ 97,00',
    orderBumpText: 'Adicione o VIP Pack',
    orderBumpPrice: 'R$ 27,00',
    upsellPrice: 'R$ 197,00',
    upsellOriginalPrice: 'R$ 497,00',
    downsellInstallments: '3x de R$ 33,00',
  },
  colors: {
    primary: '#443ba8',
    bg: '#ffffff',
    secondary: '#8e86db',
    cta: '#a8a03b',
    ctaText: '#000000',
    text: '#1a1a1a',
    socialText: '#1a1a1a',
    declineText: '#6f6f71',
    orderBumpBg: '#f9f9f9',
    orderBumpBorder: '#a8a03b',
    orderBumpTitle: '#dc3545',
    sections: {
      hero: '#ffffff',
      benefits: '#f8f9fa',
      testimonials: '#ffffff',
      faq: '#f8f9fa',
      cta: '#ffffff'
    }
  },
  typography: {
    headline: 'Playfair Display',
    body: 'Inter',
    customFontSnippet: '', 
    customHeadlineFamily: '',
    customBodyFamily: '',
  },
  content: {
    headline: 'Descubra o Segredo para Escalar seus Resultados',
    subheadline: 'O método passo a passo que gerou múltiplos 7 dígitos, agora revelado.',
    body: 'Muitos empreendedores travam na hora de escalar porque não possuem os processos corretos. Com nossa metodologia, você vai descobrir como automatizar suas vendas e ter previsibilidade.',
    sectionTitles: {
      benefits: 'Por que isso funciona?',
      testimonials: 'O que estão dizendo',
      faq: 'Perguntas Frequentes',
      cta: 'A hora é agora.',
    },
    benefits: ['Aumento imediato de conversão', 'Scripts validados de copy', 'Suporte especializado'],
    testimonials: [
      { name: 'João Silva', role: 'Empreendedor', text: 'Meus resultados dobraram no primeiro mês!', image: 'https://i.pravatar.cc/150?img=11' }
    ],
    showGuarantee: true,
    guarantee: 'Garantia incondicional de 7 dias ou seu dinheiro de volta.',
    faq: [
      { q: 'Por quanto tempo tenho acesso?', a: 'O acesso é vitalício.' }
    ],
    pageTexts: {
      downsellHeadline: 'Você recusou? Temos uma solução mais leve para você!',
      downsellSubtext: 'Entendemos que a oferta anterior pode não ser o momento ideal. Mas não queremos que você fique sem nossa ajuda.',
      downsellButtonYes: 'Aceitar Downsell Agora',
      downsellButtonNo: 'Não, vou pular essa chance também.',
      downsellNoUrl: '',
      upsellBanner: '⚠️ ESPERA! SUA COMPRA NÃO ESTÁ COMPLETA!',
      upsellButtonYes: 'SIM, Quero Adicionar ao Meu Pedido!',
      upsellButtonNo: 'Não, obrigado. Recuso essa oferta única.',
      upsellNoUrl: '',
      checkoutSummaryTitle: 'Resumo da Compra',
      checkoutFormTitle: 'Finalize seu pedido',
      checkoutButton: 'Confirmar Pagamento',
      checkoutBumpDescription: 'Adicione este item exclusivo ao seu pedido por apenas R$ 27,00 agora mesmo. Oferta única.',
      thankYouHeadline: 'Sucesso! Acesso Confirmado',
      thankYouSubtitle: 'Verifique seu Email/WhatsApp para as instruções de acesso e recibo.',
      thankYouStepsLabel: 'Próximos Passos:',
      thankYouButton: 'Acessar meu painel agora',
      thankYouSocialLabel: 'Siga-nos nas redes sociais:',
      squeezeSecurityText: 'Suas informações estão 100% seguras conosco.',
    }
  },
  media: {
    mainImage: '',
    videoUrl: '',
    logo: '',
  },
  cta: {
    type: 'whatsapp',
    emailDestino: '',
    fields: { nome: true, email: true, telefone: false, empresa: false, produto: false },
    whatsappNumber: '+5511999999999',
    whatsappMessage: 'Olá! Tenho interesse em aproveitar a oferta.',
    buttonText: 'Quero Aproveitar Agora',
    thankYouLink: 'https://meu-painel.com/acesso',
    socialInstagram: 'https://instagram.com/suaempresa',
    socialWhatsapp: 'https://wa.me/5511999999999',
    htmlFormCode: '',
    linkUrl: '',
    linkTarget: '_blank',
  },
  tracking: {
    gtm: '',
    meta: '',
    tiktok: '',
    ga4: '',
    hotjar: '',
    validate: true,
  }
};

// --- COMPONENTES AUXILIARES ---

const SectionTitle = ({ icon, title }) => (
  <h2 className="text-[#cee175] text-xl font-bold mb-4 flex items-center gap-2 border-b border-[#443ba8] pb-2">
    <span>{icon}</span> {title}
  </h2>
);

const InputField = ({ label, value, onChange, placeholder, type = "text" }) => (
  <div className="mb-4">
    <label className="block text-sm font-semibold mb-1 text-gray-300">{label}</label>
    {type === 'textarea' ? (
      <textarea className="w-full bg-[#2a2a2a] border border-[#443ba8] text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#cee175] min-h-[80px]" value={value} onChange={onChange} placeholder={placeholder} />
    ) : (
      <input type={type} className="w-full bg-[#2a2a2a] border border-[#443ba8] text-white p-2 rounded focus:outline-none focus:ring-2 focus:ring-[#cee175]" value={value} onChange={onChange} placeholder={placeholder} />
    )}
  </div>
);

const ContrastBadge = ({ ratio }) => {
  if (!ratio) return null;
  if (ratio >= 4.5) return <div className="text-[#28a745] text-xs mt-1 font-bold">✅ Contraste OK (AA)</div>;
  if (ratio >= 3) return <div className="text-[#ffc107] text-xs mt-1 font-bold">⚠️ Contraste baixo</div>;
  return <div className="text-[#dc3545] text-xs mt-1 font-bold">❌ Erro de Contraste</div>;
};

const ColorPicker = ({ label, color, onChange, suggestions = [], contrastRatio, type = "color" }) => (
  <div className="mb-4">
    <label className="block text-sm font-semibold mb-1 text-gray-300">{label}</label>
    <div className="flex items-center gap-2">
      {type === "color" && (
        <input type="color" value={(color && color.length === 7) ? color : '#ffffff'} onChange={(e) => onChange(e.target.value)} className="h-10 w-10 border-0 rounded cursor-pointer bg-transparent shrink-0" />
      )}
      <input type="text" value={color} onChange={(e) => onChange(e.target.value)} className="flex-1 bg-[#2a2a2a] border border-[#443ba8] text-white p-2 rounded focus:outline-none text-sm font-mono" placeholder="Ex: #ffffff" />
    </div>
    <div className="flex gap-1.5 mt-2 flex-wrap">
      {suggestions.map((s, idx) => (
        <button key={idx} className="w-6 h-6 rounded-full border border-gray-600 shadow-sm hover:scale-110 transition" style={{ background: s }} onClick={() => onChange(s)} title={s} />
      ))}
    </div>
    {contrastRatio !== undefined && <ContrastBadge ratio={contrastRatio} />}
  </div>
);

const DobradaColorPicker = ({ label, value, onChange, baseBg, primaryColor }) => {
  const isGradient = (v) => typeof v === 'string' && v.includes('gradient');

  const parseGradient = (v) => {
    const match = v.match(/linear-gradient\(([^,]+),\s*(#[0-9a-fA-F]{3,6}|[a-z]+)\s*,\s*(#[0-9a-fA-F]{3,6}|[a-z]+)\)/);
    if (match) return { dir: match[1].trim(), c1: match[2].trim(), c2: match[3].trim() };
    return null;
  };

  const parsed = isGradient(value) ? parseGradient(value) : null;
  const [showGradient, setShowGradient] = useState(!!parsed);
  const [dir, setDir] = useState(parsed?.dir || '135deg');
  const [c1, setC1] = useState(parsed?.c1 || baseBg || '#ffffff');
  const [c2, setC2] = useState(parsed?.c2 || primaryColor || '#000000');

  useEffect(() => {
    if (!showGradient) setC1(baseBg || '#ffffff');
  }, [baseBg, showGradient]);

  useEffect(() => {
    if (!showGradient) setC2(primaryColor || '#000000');
  }, [primaryColor, showGradient]);

  const handleQuickSelect = (col) => {
    setShowGradient(false);
    onChange(col);
  };

  const getBtnTextCol = (bgHex) => getContrastRatio(bgHex, '#ffffff') > 3 ? '#fff' : '#000';

  return (
    <div className="mb-4 bg-[#222] p-3 rounded border border-gray-700">
      <div className="flex items-center mb-2 gap-2">
        <div className="w-5 h-5 rounded border border-gray-500 shrink-0" style={{ background: value }}></div>
        <label className="text-sm font-semibold text-gray-300">{label}</label>
      </div>
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => handleQuickSelect('#ffffff')} className="px-3 py-1 text-xs bg-white text-black rounded font-bold border border-gray-400">Branco</button>
        <button onClick={() => handleQuickSelect(baseBg)} className="px-3 py-1 text-xs rounded font-bold border border-gray-400" style={{ background: baseBg, color: getBtnTextCol(baseBg) }}>Fundo Base</button>
        <button onClick={() => handleQuickSelect(primaryColor)} className="px-3 py-1 text-xs rounded font-bold border border-gray-400" style={{ background: primaryColor, color: getBtnTextCol(primaryColor) }}>Primária</button>
        <button onClick={() => setShowGradient(!showGradient)} className={`px-3 py-1 text-xs rounded font-bold border transition ${showGradient ? 'bg-[#cee175] text-[#1a1a1a] border-[#cee175]' : 'bg-[#443ba8] text-white border-[#443ba8]'}`}>+ Degradê</button>
      </div>
      {showGradient && (
        <div className="mt-3 p-3 bg-[#1a1a1a] rounded border border-[#6f6f71] flex flex-col gap-2">
           <div className="flex items-center gap-2">
             <input type="color" value={c1} onChange={e => { setC1(e.target.value); onChange(`linear-gradient(${dir}, ${e.target.value}, ${c2})`); }} className="w-8 h-8 rounded cursor-pointer" />
             <span className="text-xs">Cor 1</span>
           </div>
           <div className="flex items-center gap-2">
             <input type="color" value={c2} onChange={e => { setC2(e.target.value); onChange(`linear-gradient(${dir}, ${c1}, ${e.target.value})`); }} className="w-8 h-8 rounded cursor-pointer" />
             <span className="text-xs">Cor 2</span>
           </div>
           <div className="flex items-center gap-2 mt-1">
             <span className="text-xs text-gray-400">Direção:</span>
             <select value={dir} onChange={e => { setDir(e.target.value); onChange(`linear-gradient(${e.target.value}, ${c1}, ${c2})`); }} className="bg-[#2a2a2a] text-white text-xs p-1.5 rounded border border-gray-600 outline-none flex-1">
               <option value="to right">→ Horizontal</option>
               <option value="to bottom">↓ Vertical</option>
               <option value="135deg">↘ Diagonal</option>
             </select>
           </div>
        </div>
      )}
    </div>
  );
};


// --- MOTORES DE GERAÇÃO HTML ---

const getTrackingScripts = (tracking) => {
  let headScripts = '';
  let bodyScripts = '';

  if (tracking.gtm) {
    headScripts += `\n<!-- Google Tag Manager -->\n<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\nnew Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\nj=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n})(window,document,'script','dataLayer','${tracking.gtm}');</script>\n<!-- End Google Tag Manager -->\n`;
    bodyScripts += `\n<!-- Google Tag Manager (noscript) -->\n<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${tracking.gtm}"\nheight="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n<!-- End Google Tag Manager (noscript) -->\n`;
  }
  if (tracking.meta) {
    headScripts += `\n<!-- Meta Pixel Code -->\n<script>\n!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?\nn.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;\nn.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;\nt.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window, document,'script',\n'https://connect.facebook.net/en_US/fbevents.js');\nfbq('init', '${tracking.meta}');\nfbq('track', 'PageView');\n</script>\n<noscript><img height="1" width="1" style="display:none" src="https://www.facebook.com/tr?id=${tracking.meta}&ev=PageView&noscript=1"/></noscript>\n<!-- End Meta Pixel Code -->\n`;
  }
  if (tracking.tiktok) {
    headScripts += `\n<!-- TikTok Pixel -->\n<script>\n!function (w, d, s, l, i) { w[l] = w[l] || []; w[l].push({'tiktok.pixel_id': i}); }(window, document, 'script', 'tiktok', '${tracking.tiktok}');\n</script>\n<img height="1" width="1" style="display:none" src="https://t.tiktok.com/v1/pixel/track?tid=${tracking.tiktok}&event=PageView"/>\n<!-- End TikTok Pixel -->\n`;
  }
  if (tracking.hotjar) {
    headScripts += `\n<!-- Hotjar Tracking Code -->\n<script>\n  (function(h,o,t,j,a,r){\n    h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};\n    h._hjSettings={hjid:${tracking.hotjar},hjsv:6};\n    a=o.getElementsByTagName('head')[0];\n    r=o.createElement('script');r.async=1;\n    r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;\n    a.appendChild(r);\n  })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');\n</script>\n<!-- End Hotjar Tracking Code -->\n`;
  }
  if (tracking.ga4) {
    headScripts += `\n<!-- Google Analytics 4 -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=${tracking.ga4}"></script>\n<script>\nwindow.dataLayer = window.dataLayer || [];\nfunction gtag(){dataLayer.push(arguments);}\ngtag('js', new Date());\ngtag('config', '${tracking.ga4}');\n</script>\n<!-- End Google Analytics 4 -->\n`;
  }

  return { headScripts, bodyScripts };
};

const getStyles = (config, isSystemIo) => {
  const { typography, colors } = config;
  
  const fontHeadlines = typography.headline.replace(/ /g, '+');
  const fontBody = typography.body.replace(/ /g, '+');
  
  const headlineFamily = typography.customHeadlineFamily ? typography.customHeadlineFamily : `'${typography.headline}', serif`;
  const bodyFamily = typography.customBodyFamily ? typography.customBodyFamily : `'${typography.body}', sans-serif`;

  const suppressHeadlineImport = !!typography.customHeadlineFamily;
  const suppressBodyImport = !!typography.customBodyFamily;

  let googleFontsImport = '';
  if (!typography.customFontSnippet) {
    const parts = [];
    if (!suppressHeadlineImport) {
      parts.push(`family=${fontHeadlines}:wght@400;700;900`);
    }
    if (!suppressBodyImport) {
      parts.push(`family=${fontBody}:wght@400;500;700`);
    }
    if (parts.length > 0) {
      googleFontsImport = `@import url('https://fonts.googleapis.com/css2?${parts.join('&')}&display=swap');`;
    }
  }

  const prefix = isSystemIo ? '#doxa-lp ' : '';
  const rootElement = isSystemIo ? '#doxa-lp' : 'body';

  return `
    ${typography.customFontSnippet ? '' : googleFontsImport}

    html { scroll-behavior: smooth; }
    ${rootElement} { margin: 0; padding: 0; background-color: ${colors.bg}; color: ${colors.text}; font-family: ${bodyFamily}; -webkit-font-smoothing: antialiased; box-sizing: border-box; }
    ${prefix}h1, ${prefix}h2, ${prefix}h3, ${prefix}h4, ${prefix}h5, ${prefix}h6 { font-family: ${headlineFamily}; margin-top: 0; }
    ${prefix}* { box-sizing: border-box; }
    
    /* Animações e Hover dos Botões */
    .doxa-btn { transition: all 0.3s ease; }
    .doxa-btn:hover { filter: brightness(1.1); transform: scale(1.03); }
    .doxa-btn:active { transform: scale(0.98); }
  `;
};

const getCtaHTML = (config, size = "large", customText = null, isSecondary = false, isSystemIo = false, isAnchorOnly = false) => {
  const { cta, colors } = config;
  let padding = size === "large" ? "18px 36px" : "14px 28px";
  let fontSize = size === "large" ? "1.25rem" : "1rem";
  let bg = isSecondary ? "#e0e0e0" : colors.cta;
  let txtCol = isSecondary ? "#333" : colors.ctaText;
  let txt = customText || cta.buttonText;
  let bodyStyle = `font-family: inherit;`;

  // Retorna uma âncora simples para o formulário (scroll suave), em vez de renderizar o formulário todo novamente
  if (isAnchorOnly && (cta.type === 'form' || cta.type === 'html_form')) {
    return `<a href="#doxa-form-section" class="doxa-btn" style="background-color: ${bg}; color: ${txtCol}; padding: ${padding}; font-size: ${fontSize}; font-weight: bold; border-radius: 8px; display: inline-block; text-decoration: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; border: none; cursor:pointer; box-sizing: border-box; ${bodyStyle}">${txt}</a>`;
  }

  if (cta.type === 'html_form') {
    return cta.htmlFormCode
      ? cta.htmlFormCode
      : `<div style="border: 2px dashed #ccc; padding: 24px; text-align: center; border-radius: 8px; color: #999; box-sizing: border-box; ${bodyStyle}">Cole o código do formulário externo no painel do builder.</div>`;
  }

  if (cta.type === 'link') {
    return `<a href="${cta.linkUrl || '#'}" target="${cta.linkTarget || '_blank'}" class="doxa-btn" style="background-color: ${bg}; color: ${txtCol}; padding: ${padding}; font-size: ${fontSize}; font-weight: bold; border-radius: 8px; display: inline-block; text-decoration: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; border: none; cursor: pointer; box-sizing: border-box; ${bodyStyle}">${txt}</a>`;
  }
  
  if (cta.type === 'whatsapp') {
    const encodedMsg = encodeURIComponent(cta.whatsappMessage);
    const waLink = `https://wa.me/${cta.whatsappNumber.replace(/\D/g, '')}?text=${encodedMsg}`;
    return `<a href="${waLink}" target="_blank" class="doxa-btn" style="background-color: ${bg}; color: ${txtCol}; padding: ${padding}; font-size: ${fontSize}; font-weight: bold; border-radius: 8px; display: inline-block; text-decoration: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1); text-align: center; border: none; cursor:pointer; box-sizing: border-box; ${bodyStyle}">${txt}</a>`;
  } else {
    if (isSystemIo) {
      return `
      <!-- SYSTEM.IO: Substitua este bloco pelo bloco de Opt-in nativo da plataforma -->
      <div style="border: 2px dashed #443ba8; padding: 32px; border-radius: 12px; text-align: center; color: #666; background: rgba(0,0,0,0.02); margin: 0 auto; max-width: 450px; ${bodyStyle}">
        <span style="font-size: 24px; display: block; margin-bottom: 8px;">📋</span>
        <strong>Formulário System.io</strong><br/>
        <span style="font-size: 0.9rem; opacity: 0.8;">Insira aqui o bloco nativo de formulário/opt-in da plataforma.</span>
      </div>
      <!-- /SYSTEM.IO -->
      `;
    }

    let inputs = '';
    if(cta.fields.nome) inputs += `<input type="text" name="nome" placeholder="Seu Nome" required style="width: 100%; padding: 14px; margin-bottom: 12px; border-radius: 6px; border: 1px solid #ccc; box-sizing: border-box; outline: none; ${bodyStyle}" />`;
    if(cta.fields.email) inputs += `<input type="email" name="email" placeholder="Seu Email" required style="width: 100%; padding: 14px; margin-bottom: 12px; border-radius: 6px; border: 1px solid #ccc; box-sizing: border-box; outline: none; ${bodyStyle}" />`;
    if(cta.fields.telefone) inputs += `<input type="tel" name="telefone" placeholder="Seu WhatsApp" required style="width: 100%; padding: 14px; margin-bottom: 12px; border-radius: 6px; border: 1px solid #ccc; box-sizing: border-box; outline: none; ${bodyStyle}" />`;
    
    return `
      <form id="doxa-form" action="#" method="POST" style="max-width: 450px; margin: 0 auto; background: ${colors.sections.cta || colors.bg}; padding: 32px; border-radius: 12px; border: 1px solid ${colors.secondary}40; box-shadow: 0 10px 25px rgba(0,0,0,0.08); box-sizing: border-box; ${bodyStyle}">
        ${inputs}
        <button type="submit" class="doxa-btn" style="width: 100%; background-color: ${bg}; color: ${txtCol}; padding: ${padding}; font-size: ${fontSize}; font-weight: bold; border: none; border-radius: 6px; cursor: pointer; box-shadow: 0 4px 6px rgba(0,0,0,0.1); ${bodyStyle}">${txt}</button>
        <div id="doxa-form-success" style="display: none; margin-top: 16px; padding: 12px; background-color: #d4edda; color: #155724; border-radius: 6px; font-weight: 500; border: 1px solid #c3e6cb; font-size: 0.9rem; box-sizing: border-box; ${bodyStyle}">Mensagem enviada com sucesso! Em breve entraremos em contato.</div>
        <div id="doxa-form-error" style="display: none; margin-top: 16px; padding: 12px; background-color: #f8d7da; color: #721c24; border-radius: 6px; font-weight: 500; border: 1px solid #f5c6cb; font-size: 0.9rem; box-sizing: border-box; ${bodyStyle}">Ocorreu um erro ao enviar. Tente novamente.</div>
      </form>
    `;
  }
};

const getFormScript = (config) => {
  const fetchEndpoint = config.cta.emailDestino.includes('http') ? config.cta.emailDestino : 'https://formspree.io/f/PLACEHOLDER';
  return config.cta.type === 'form' ? `
<script>
  document.addEventListener('DOMContentLoaded', function() {
    var form = document.getElementById('doxa-form');
    if(form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        var btn = form.querySelector('button[type="submit"]');
        var originalText = btn.innerText;
        btn.innerText = 'Enviando...';
        btn.style.opacity = '0.7';
        btn.disabled = true;

        var formData = new FormData(form);
        var jsonData = {};
        formData.forEach(function(value, key) { jsonData[key] = value; });

        ${config.cta.emailDestino ? `
        // <!-- Substitua PLACEHOLDER pelo seu endpoint Formspree/Zapier/Make -->
        fetch('${fetchEndpoint}', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(jsonData)
        })
        .then(function(response) {
          document.getElementById('doxa-form-success').style.display = 'block';
          var errDiv = document.getElementById('doxa-form-error');
          if (errDiv) errDiv.style.display = 'none';
          form.reset();
        })
        .catch(function(error) {
          var errDiv = document.getElementById('doxa-form-error');
          if (errDiv) errDiv.style.display = 'block';
        })
        .finally(function() {
          btn.innerText = originalText;
          btn.style.opacity = '1';
          btn.disabled = false;
        });` : `
        // Simulação Visual (Sem endpoint configurado)
        setTimeout(function() {
          document.getElementById('doxa-form-success').style.display = 'block';
          var errDiv = document.getElementById('doxa-form-error');
          if (errDiv) errDiv.style.display = 'none';
          form.reset();
          btn.innerText = originalText;
          btn.style.opacity = '1';
          btn.disabled = false;
        }, 1000);
        `}
      });
    }
  });
</script>` : '';
}

const getLayoutContent = (config, isSystemIo) => {
  const { colors, content, media, cta, pageType, funnel } = config;
  const embedUrl = getVideoEmbedUrl(media.videoUrl);
  
  const headlineFamily = config.typography.customHeadlineFamily ? config.typography.customHeadlineFamily : `'${config.typography.headline}', serif`;

  switch (pageType) {
    case 'Squeeze Page (Captura)':
      const squeezeMaxWidth = embedUrl ? '800px' : '600px';
      return `
        <section style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: clamp(40px, 5vw, 80px) 20px; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          <div style="max-width: ${squeezeMaxWidth}; width: 100%; text-align: center;">
            ${media.logo ? `<img src="${media.logo}" alt="Logo" style="max-height: 80px; margin-bottom: 40px; margin-left: auto; margin-right: auto;" />` : ''}
            <h1 style="color: ${colors.primary}; font-size: clamp(2.2rem, 5vw, 3.5rem); font-weight: 900; margin-bottom: 24px; line-height: 1.15; letter-spacing: -0.02em;">${content.headline}</h1>
            <p style="color: ${colors.secondary}; font-size: clamp(1.1rem, 2vw, 1.25rem); margin-bottom: ${embedUrl ? '32px' : '48px'}; line-height: 1.5;">${content.subheadline}</p>
            
            ${embedUrl ? `<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; width: 100%; background: #000; border-radius: 12px; margin-bottom: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); box-sizing: border-box;"><iframe src="${embedUrl}" referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : ''}
            
            ${content.body ? `<p style="color: ${colors.text}; font-size: 1.05rem; margin-bottom: 32px; line-height: 1.6;">${content.body.replace(/\n/g, '<br/>')}</p>` : ''}
            <div id="doxa-form-section" style="width: 100%;">
              ${getCtaHTML(config, 'large', null, false, isSystemIo, false)}
            </div>
            <p style="font-size: 0.85rem; color: ${colors.text}; opacity: 0.6; margin-top: 24px;">${content.pageTexts.squeezeSecurityText}</p>
          </div>
        </section>
      `;

    case 'Checkout + Order Bump':
      return `
        <section style="padding: clamp(40px, 8vw, 80px) 20px; max-width: 1000px; margin: 0 auto; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          ${media.logo ? `<div style="text-align: center; margin-bottom: 40px;"><img src="${media.logo}" alt="Logo" style="max-height: 60px;" /></div>` : ''}
          <div style="display: flex; flex-wrap: wrap; gap: 40px;">
            <div style="flex: 1 1 300px; background: rgba(0,0,0,0.02); padding: 32px; border-radius: 12px; border: 1px solid ${colors.secondary}30; box-sizing: border-box;">
              <h2 style="color: ${colors.primary}; margin-top: 0;">${content.pageTexts.checkoutSummaryTitle}</h2>
              ${media.mainImage ? `<img src="${media.mainImage}" style="width: 100%; border-radius: 8px; margin-bottom: 16px;" />` : ''}
              <h3 style="color: ${colors.text}; margin-bottom: 8px;">${content.headline}</h3>
              <p style="color: ${colors.secondary}; font-size: 0.95rem;">${content.subheadline}</p>
              <hr style="border: 0; border-top: 1px solid ${colors.secondary}30; margin: 24px 0;" />
              <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.25rem; color: ${colors.primary};">
                <span>Total:</span>
                <span>${funnel.productPrice}</span>
              </div>
            </div>
            <div style="flex: 1 1 400px; box-sizing: border-box;">
              <h2 style="color: ${colors.primary}; margin-top: 0; margin-bottom: 24px;">${content.pageTexts.checkoutFormTitle}</h2>
              ${getCtaHTML(config, 'medium', content.pageTexts.checkoutButton, false, isSystemIo)}
              <div style="margin-top: 24px; border: 2px dashed ${colors.orderBumpBorder || colors.cta}; background-color: ${colors.orderBumpBg || '#f9f9f9'}; padding: 24px; border-radius: 12px;">
                <label style="display: flex; gap: 16px; cursor: pointer; align-items: flex-start;">
                  <input type="checkbox" checked style="margin-top: 5px; accent-color: ${colors.cta}; width: 24px; height: 24px; cursor:pointer;" />
                  <div>
                    <strong style="color: ${colors.orderBumpTitle || '#dc3545'}; display: block; margin-bottom: 6px; font-size: 1.1rem;">⚠️ ESPERA! ${funnel.orderBumpText}</strong>
                    <span style="font-size: 0.95rem; color: ${colors.text}; line-height: 1.4; display:block;">${content.pageTexts.checkoutBumpDescription}</span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        </section>
      `;

    case 'Upsell (One-Time Offer)':
      return `
        <section style="padding: clamp(40px, 8vw, 80px) 20px; text-align: center; max-width: 800px; margin: 0 auto; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          <div style="background-color: #dc3545; color: white; padding: 14px; border-radius: 8px; font-weight: bold; font-size: clamp(1rem, 2.5vw, 1.25rem); margin-bottom: 40px; letter-spacing: 1px; box-shadow: 0 4px 6px rgba(220,53,69,0.3);">
            ${content.pageTexts.upsellBanner}
          </div>
          <h1 style="color: ${colors.primary}; font-size: clamp(2rem, 5vw, 3rem); font-weight: 900; margin-bottom: 24px; line-height: 1.1;">${content.headline}</h1>
          ${embedUrl ? `<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; width: 100%; background: #000; border-radius: 12px; margin-bottom: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.15);"><iframe src="${embedUrl}" referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : media.mainImage ? `<img src="${media.mainImage}" style="width: 100%; border-radius: 12px; margin-bottom: 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.15);" />` : ''}
          <h3 style="color: ${colors.secondary}; font-size: clamp(1.2rem, 3vw, 1.5rem); margin-bottom: 40px;">${content.subheadline}</h3>
          <div style="text-align: left; background: rgba(0,0,0,0.03); padding: 32px; border-radius: 12px; margin-bottom: 40px; border: 1px solid ${colors.secondary}30;">
            <ul style="list-style: none; padding: 0; margin: 0; font-size: 1.1rem; color: ${colors.text};">
              ${content.benefits.map(b => `<li style="margin-bottom: 16px; display:flex; align-items:start;"><span style="color: ${colors.cta}; font-weight: bold; margin-right: 12px;">✓</span> ${b}</li>`).join('')}
            </ul>
          </div>
          <div style="font-size: clamp(2rem, 5vw, 3rem); font-weight: 900; color: ${colors.primary}; margin-bottom: 8px;">Apenas ${funnel.upsellPrice}</div>
          <div style="color: #dc3545; text-decoration: line-through; margin-bottom: 40px; font-size: 1.2rem;">Normalmente ${funnel.upsellOriginalPrice}</div>
          <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 450px; margin: 0 auto;">
            <div style="width: 100%; box-sizing: border-box;">
              ${getCtaHTML(config, 'large', content.pageTexts.upsellButtonYes, false, isSystemIo)}
            </div>
            <a href="${content.pageTexts.upsellNoUrl || '#'}" style="color: ${colors.declineText || colors.secondary}; text-decoration: underline; font-size: 1rem; margin-top: 8px;">${content.pageTexts.upsellButtonNo}</a>
          </div>
        </section>
      `;

    case 'Downsell':
      return `
        <section style="padding: clamp(60px, 10vw, 100px) 20px; text-align: center; max-width: 800px; margin: 0 auto; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          <h1 style="color: ${colors.primary}; font-size: clamp(1.8rem, 4vw, 2.5rem); font-weight: 900; margin-bottom: 16px; line-height: 1.2;">${content.pageTexts.downsellHeadline}</h1>
          <p style="color: ${colors.secondary}; font-size: clamp(1.1rem, 2.5vw, 1.25rem); margin-bottom: 48px;">${content.pageTexts.downsellSubtext}</p>
          <div style="border: 2px solid ${colors.cta}40; border-radius: 16px; padding: clamp(24px, 5vw, 48px); background: ${colors.bg}; box-shadow: 0 10px 30px rgba(0,0,0,0.05); box-sizing: border-box;">
            <h2 style="color: ${colors.primary}; margin-top: 0; font-size: 1.8rem;">${content.headline}</h2>
            <p style="margin-bottom: 32px; color: ${colors.text}; font-size: 1.1rem;">${content.subheadline}</p>
            <div style="text-align: left; margin-bottom: 40px; font-size: 1.1rem;">
              ${content.benefits.slice(0,3).map(b => `<div style="margin-bottom: 12px; display:flex; align-items:start;"><span style="margin-right:10px;">🎯</span> <span>${b}</span></div>`).join('')}
            </div>
            <div style="font-size: 2.5rem; font-weight: 900; color: ${colors.cta}; margin-bottom: 32px;">${funnel.downsellInstallments}</div>
            <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; max-width: 350px; margin: 0 auto;">
              <div style="width: 100%; box-sizing: border-box;">
                ${getCtaHTML(config, 'large', content.pageTexts.downsellButtonYes, false, isSystemIo)}
              </div>
              <a href="${content.pageTexts.downsellNoUrl || '#'}" style="color: ${colors.declineText || colors.secondary}; text-decoration: underline; font-size: 0.95rem; margin-top: 8px;">${content.pageTexts.downsellButtonNo}</a>
            </div>
          </div>
        </section>
      `;

    case 'Thank You Page':
      const showSocials = cta.socialInstagram || cta.socialWhatsapp;
      return `
        <section style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 40px 20px; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          <div style="max-width: 600px; width: 100%; text-align: center; background: ${colors.bg}; padding: clamp(32px, 6vw, 60px) clamp(24px, 5vw, 40px); border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.08); border-top: 8px solid #28a745; box-sizing: border-box;">
            <div style="width: 80px; height: 80px; background: #28a745; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 40px; margin: 0 auto 32px; box-shadow: 0 4px 10px rgba(40,167,69,0.3);">✓</div>
            <h1 style="color: ${colors.primary}; font-size: clamp(2rem, 4vw, 2.5rem); font-weight: 900; margin-bottom: 16px;">${content.pageTexts.thankYouHeadline}</h1>
            <p style="color: ${colors.secondary}; font-size: 1.15rem; margin-bottom: 40px;">${content.pageTexts.thankYouSubtitle}</p>
            <div style="background: rgba(0,0,0,0.02); border: 1px solid ${colors.secondary}30; padding: 24px; border-radius: 12px; text-align: left; margin-bottom: 40px; box-sizing: border-box;">
              <h3 style="margin-top: 0; color: ${colors.primary}; font-size: 1.25rem; margin-bottom: 16px;">${content.pageTexts.thankYouStepsLabel}</h3>
              <p style="color: ${colors.text}; line-height: 1.6; margin-bottom: 0; font-size: 1.05rem;">${content.body.replace(/\n/g, '<br/>')}</p>
            </div>
            
            <a href="${cta.thankYouLink}" target="_blank" class="doxa-btn" style="background-color: ${colors.cta}; color: ${colors.ctaText}; padding: 18px 36px; font-size: 1.2rem; font-weight: bold; border-radius: 8px; display: block; text-decoration: none; box-shadow: 0 4px 10px rgba(0,0,0,0.15);">${content.pageTexts.thankYouButton}</a>
            
            ${showSocials ? `
              <div style="margin-top: 48px; text-align: center; padding-top: 32px; border-top: 1px solid ${colors.secondary}30;">
                <p style="color: ${colors.socialText || colors.text}; font-size: 1.15rem; font-weight: bold; margin-bottom: 20px; font-family: ${headlineFamily};">${content.pageTexts.thankYouSocialLabel || 'Acompanhe nossas redes:'}</p>
                <div style="display: flex; flex-wrap: wrap; justify-content: center; gap: 20px;">
                  ${cta.socialInstagram ? `<a href="${cta.socialInstagram}" target="_blank" class="doxa-btn" style="width: 54px; height: 54px; border-radius: 50%; background: linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%); color: white; display: flex; align-items: center; justify-content: center; text-decoration: none; box-shadow: 0 4px 15px rgba(0,0,0,0.1);"><svg viewBox="0 0 24 24" width="26" height="26" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg></a>` : ''}
                  ${cta.socialWhatsapp ? `<a href="${cta.socialWhatsapp}" target="_blank" class="doxa-btn" style="width: 54px; height: 54px; border-radius: 50%; background: #25D366; color: white; display: flex; align-items: center; justify-content: center; text-decoration: none; box-shadow: 0 4px 15px rgba(0,0,0,0.1);"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.305-.885-.653-1.482-1.459-1.656-1.756-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.052 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg></a>` : ''}
                </div>
              </div>
            ` : ''}
          </div>
        </section>
      `;

    default: // Sales Page / VSL
      return `
        <header style="padding: clamp(60px, 10vw, 100px) 20px 40px; text-align: center; box-sizing: border-box; background: ${colors.sections.hero || colors.bg};">
          <div style="width: 100%; max-width: 1000px; margin: 0 auto; box-sizing: border-box;">
            ${media.logo ? `<img src="${media.logo}" alt="Logo" style="max-height: 60px; margin-bottom: 40px; margin-left: auto; margin-right: auto;" />` : ''}
            <h1 style="color: ${colors.primary}; font-size: clamp(2rem, 5vw, 3.5rem); font-weight: 900; margin-bottom: 24px; letter-spacing: -0.02em; line-height: 1.1;">${content.headline}</h1>
            <h3 style="color: ${colors.secondary}; font-size: clamp(1.1rem, 2.5vw, 1.5rem); font-weight: 400; margin-bottom: 48px; max-width: 800px; margin-left: auto; margin-right: auto; line-height: 1.4;">${content.subheadline}</h3>
            ${embedUrl ? `<div style="position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; width: 100%; background: #000; border-radius: 12px; margin-bottom: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.15); box-sizing: border-box;"><iframe src="${embedUrl}" referrerpolicy="strict-origin-when-cross-origin" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : media.mainImage ? `<img src="${media.mainImage}" style="max-width: 100%; border-radius: 12px; margin-bottom: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.15);" />` : ''}
            <div style="margin-top: 32px; width: 100%; box-sizing: border-box;">${getCtaHTML(config, 'large', null, false, isSystemIo, true)}</div>
          </div>
        </header>

        <section style="padding: clamp(60px, 8vw, 80px) 20px; text-align: center; box-sizing: border-box; background: ${colors.sections.benefits || colors.bg};">
          <div style="width: 100%; max-width: 800px; margin: 0 auto; box-sizing: border-box;">
            <p style="font-size: clamp(1.1rem, 2.5vw, 1.25rem); margin-bottom: 48px; text-align: left; line-height: 1.7; color: ${colors.text};">${content.body.replace(/\n/g, '<br/>')}</p>
            ${content.benefits.length > 0 ? `
              <div style="text-align: left; background: ${colors.bg}; padding: clamp(24px, 5vw, 40px); border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border-top: 4px solid ${colors.cta}; box-sizing: border-box;">
                <h2 style="color: ${colors.primary}; margin-bottom: 24px; margin-top: 0; font-size: 1.8rem;">${content.sectionTitles.benefits}</h2>
                <ul style="list-style: none; padding: 0; margin: 0; font-size: 1.15rem; color: ${colors.text};">
                  ${content.benefits.map(b => `<li style="margin-bottom: 16px; display: flex; align-items: start;"><span style="color: ${colors.cta}; margin-right: 12px; font-weight: bold; font-size: 1.2rem;">✓</span> <span style="line-height: 1.4;">${b}</span></li>`).join('')}
                </ul>
              </div>` : ''}
          </div>
        </section>

        ${content.testimonials.length > 0 ? `
        <section style="padding: clamp(60px, 8vw, 80px) 20px; text-align: center; box-sizing: border-box; background: ${colors.sections.testimonials || colors.bg};">
          <div style="width: 100%; max-width: 1000px; margin: 0 auto; box-sizing: border-box;">
            <h2 style="color: ${colors.primary}; font-size: clamp(2rem, 4vw, 2.5rem); margin-bottom: 48px;">${content.sectionTitles.testimonials}</h2>
            <div style="display: flex; flex-wrap: wrap; gap: 24px; justify-content: center;">
              ${content.testimonials.map(t => `
                <div style="flex: 1 1 300px; max-width: 450px; background: ${colors.bg}; padding: 32px; border-radius: 12px; text-align: left; border-top: 4px solid ${colors.primary}; box-shadow: 0 4px 6px rgba(0,0,0,0.05); box-sizing: border-box;">
                  <p style="font-style: italic; margin-bottom: 24px; font-size: 1.1rem; line-height: 1.6; color: ${colors.text};">"${t.text}"</p>
                  <div style="display: flex; align-items: center;">
                    ${t.image ? `<img src="${t.image}" alt="${t.name}" style="width: 56px; height: 56px; border-radius: 50%; margin-right: 16px; object-fit: cover;" />` : ''}
                    <div>
                      <h4 style="font-weight: bold; margin: 0; color: ${colors.primary}; font-size: 1.1rem;">${t.name}</h4>
                      <p style="font-size: 0.9rem; color: ${colors.secondary}; margin: 0; margin-top: 4px;">${t.role}</p>
                    </div>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>` : ''}

        ${content.faq.length > 0 ? `
        <section style="padding: clamp(60px, 8vw, 80px) 20px; text-align: center; box-sizing: border-box; background: ${colors.sections.faq || colors.bg};">
          <div style="width: 100%; max-width: 800px; margin: 0 auto; box-sizing: border-box;">
            <h2 style="color: ${colors.primary}; font-size: clamp(2rem, 4vw, 2.5rem); margin-bottom: 48px;">${content.sectionTitles.faq}</h2>
            ${content.faq.map(f => `
              <div style="margin-bottom: 16px; text-align: left; padding: 24px; border: 1px solid ${colors.secondary}40; border-radius: 8px; background: ${colors.bg}; box-sizing: border-box;">
                <h4 style="font-weight: bold; color: ${colors.primary}; margin-bottom: 12px; margin-top: 0; font-size: 1.2rem;">${f.q}</h4>
                <p style="margin: 0; color: ${colors.text}; opacity: 0.9; line-height: 1.6;">${f.a}</p>
              </div>
            `).join('')}
          </div>
        </section>` : ''}

        <section style="padding: clamp(60px, 8vw, 100px) 20px; text-align: center; box-sizing: border-box; background: ${colors.sections.cta || colors.bg};">
          <div style="width: 100%; max-width: 1000px; margin: 0 auto; box-sizing: border-box;">
            <h2 style="color: ${colors.primary}; font-size: clamp(2rem, 4vw, 2.5rem); margin-bottom: 40px;">${content.sectionTitles.cta}</h2>
            <div id="doxa-form-section" style="width: 100%; box-sizing: border-box;">${getCtaHTML(config, 'large', null, false, isSystemIo, false)}</div>
            ${(content.showGuarantee && content.guarantee) ? `
            <div style="margin-top: 56px; padding: 24px; border: 2px dashed ${colors.secondary}80; border-radius: 12px; max-width: 600px; margin-left: auto; margin-right: auto; display: flex; align-items: center; justify-content: center; gap: 16px; box-sizing: border-box; background: ${colors.bg};">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="${colors.primary}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              <p style="margin: 0; font-weight: bold; color: ${colors.primary}; text-align: left; font-size: 1.1rem;">${content.guarantee}</p>
            </div>` : ''}
          </div>
        </section>
      `;
  }
};

const generateFullExportHTML = (config) => {
  const scripts = getTrackingScripts(config.tracking);
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.meta.pageTitle || config.content.headline}</title>
  <meta name="description" content="${config.meta.description || config.content.subheadline}">
  <meta property="og:title" content="${config.meta.pageTitle || config.content.headline}">
  <meta property="og:description" content="${config.meta.description || config.content.subheadline}">
  
  ${config.typography.customFontSnippet ? config.typography.customFontSnippet : ''}

  ${scripts.headScripts}
  <style>
    ${getStyles(config, false)}
  </style>
</head>
<body>
  ${scripts.bodyScripts}
  ${getLayoutContent(config, false)}
  ${getFormScript(config)}
  <!-- Gerado por Doxa Landing Page Builder -->
</body>
</html>`;
};

const generateSystemIoExport = (config) => {
  const scripts = getTrackingScripts(config.tracking);
  const combinedScripts = `${scripts.headScripts}\n${scripts.bodyScripts}`.trim();
  
  const htmlFragment = `
${config.typography.customFontSnippet ? config.typography.customFontSnippet : ''}
<style>
  ${getStyles(config, true)}
</style>
<div id="doxa-lp">
  ${getLayoutContent(config, true)}
</div>
${getFormScript(config)}
<!-- Gerado por Doxa Landing Page Builder para System.io -->
`.trim();

  return { html: htmlFragment, scripts: combinedScripts };
};


// --- COMPONENTE PRINCIPAL ---

export default function App() {
  const [config, setConfig] = useState(INITIAL_STATE);
  const [previewMode, setPreviewMode] = useState('desktop');
  const [mobileView, setMobileView] = useState('panel'); 
  const [validationErrors, setValidationErrors] = useState([]);
  
  // Preview Dinâmico Debounced (já começa com HTML pra evitar tela branca)
  const [previewHtml, setPreviewHtml] = useState(() => generateFullExportHTML(INITIAL_STATE));

  // Modal Confirm
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    message: '',
    onConfirm: null,
  });

  const openConfirm = (message, onConfirm) => setConfirmModal({ open: true, message, onConfirm });
  const closeConfirm = () => setConfirmModal({ open: false, message: '', onConfirm: null });

  // Modals States
  const [showHtmlModal, setShowHtmlModal] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  
  const [showSystemIoModal, setShowSystemIoModal] = useState(false);
  const [systemIoData, setSystemIoData] = useState({ html: '', scripts: '' });
  const [sysTab, setSysTab] = useState('html'); 

  // Feedback Copiar
  const [copiedFull, setCopiedFull] = useState(false);
  const [copiedSysIo, setCopiedSysIo] = useState(false);

  // LocalStorage State
  const [savedDesigns, setSavedDesigns] = useState([]);
  const [newDesignName, setNewDesignName] = useState('');
  
  // Feedback Inline Errors
  const [designNameError, setDesignNameError] = useState('');
  const [paletteError, setPaletteError] = useState('');

  const [manualColorsExpanded, setManualColorsExpanded] = useState(false);

  useEffect(() => {
    const loaded = localStorage.getItem('doxa_designs');
    if(loaded) {
      try {
        const parsed = JSON.parse(loaded);
        setSavedDesigns(parsed);
        if(parsed.length > 0) {
          // Fallback passivo para designs salvos antes do update
          const saved = parsed[0].config;
          setConfig({
            ...INITIAL_STATE,
            ...saved,
            meta: { ...INITIAL_STATE.meta, ...(saved.meta || {}) },
            funnel: { ...INITIAL_STATE.funnel, ...(saved.funnel || {}) },
            colors: {
              ...INITIAL_STATE.colors,
              ...(saved.colors || {}),
              socialText: saved.colors?.socialText || '#1a1a1a',
              declineText: saved.colors?.declineText || '#6f6f71',
              orderBumpBg: saved.colors?.orderBumpBg || '#f9f9f9',
              orderBumpBorder: saved.colors?.orderBumpBorder || '#a8a03b',
              orderBumpTitle: saved.colors?.orderBumpTitle || '#dc3545',
              sections: { ...INITIAL_STATE.colors.sections, ...(saved.colors?.sections || {}) },
            },
            typography: { ...INITIAL_STATE.typography, ...(saved.typography || {}) },
            tracking: { ...INITIAL_STATE.tracking, ...(saved.tracking || {}) },
            cta: { ...INITIAL_STATE.cta, ...(saved.cta || {}) },
            content: {
              ...INITIAL_STATE.content,
              ...(saved.content || {}),
              sectionTitles: { ...INITIAL_STATE.content.sectionTitles, ...(saved.content?.sectionTitles || {}) },
              pageTexts: { 
                ...INITIAL_STATE.content.pageTexts, 
                ...(saved.content?.pageTexts || {}),
                downsellNoUrl: saved.content?.pageTexts?.downsellNoUrl || '',
                upsellNoUrl: saved.content?.pageTexts?.upsellNoUrl || '',
                checkoutBumpDescription: saved.content?.pageTexts?.checkoutBumpDescription || 'Adicione este item exclusivo ao seu pedido por apenas R$ 27,00 agora mesmo. Oferta única.',
                thankYouSocialLabel: saved.content?.pageTexts?.thankYouSocialLabel || 'Siga-nos nas redes sociais:'
              },
            },
          });
        }
      } catch(e) { console.error("Error loading designs", e); }
    }
  }, []);

  // Effect para Debounce do Iframe de Preview
  useEffect(() => {
    const timer = setTimeout(() => {
      setPreviewHtml(generateFullExportHTML(config));
    }, 400);
    return () => clearTimeout(timer);
  }, [config]);

  const saveDesignToLocalStorage = () => {
    if(!newDesignName.trim()) {
      setDesignNameError("Digite um nome para o design.");
      setTimeout(() => setDesignNameError(''), 3000);
      return; 
    }
    setDesignNameError('');
    
    const newDesign = {
      id: Date.now(),
      name: newDesignName,
      date: new Date().toLocaleDateString(),
      config: JSON.parse(JSON.stringify(config))
    };
    let updatedDesigns = [newDesign, ...savedDesigns];
    if(updatedDesigns.length > 5) updatedDesigns = updatedDesigns.slice(0, 5);
    setSavedDesigns(updatedDesigns);
    localStorage.setItem('doxa_designs', JSON.stringify(updatedDesigns));
    setNewDesignName('');
  };

  const loadDesignFromLocalStorage = (index) => {
    openConfirm(
      "Carregar este design vai substituir as configurações atuais. Continuar?",
      () => {
        const saved = savedDesigns[index].config;
        setConfig({
          ...INITIAL_STATE,
          ...saved,
          meta: { ...INITIAL_STATE.meta, ...(saved.meta || {}) },
          funnel: { ...INITIAL_STATE.funnel, ...(saved.funnel || {}) },
          colors: {
            ...INITIAL_STATE.colors,
            ...(saved.colors || {}),
            socialText: saved.colors?.socialText || '#1a1a1a',
            declineText: saved.colors?.declineText || '#6f6f71',
            orderBumpBg: saved.colors?.orderBumpBg || '#f9f9f9',
            orderBumpBorder: saved.colors?.orderBumpBorder || '#a8a03b',
            orderBumpTitle: saved.colors?.orderBumpTitle || '#dc3545',
            sections: {
              ...INITIAL_STATE.colors.sections,
              ...(saved.colors?.sections || {}),
            },
          },
          typography: { ...INITIAL_STATE.typography, ...(saved.typography || {}) },
          tracking: { ...INITIAL_STATE.tracking, ...(saved.tracking || {}) },
          cta: { ...INITIAL_STATE.cta, ...(saved.cta || {}) },
          content: {
            ...INITIAL_STATE.content,
            ...(saved.content || {}),
            sectionTitles: {
              ...INITIAL_STATE.content.sectionTitles,
              ...(saved.content?.sectionTitles || {}),
            },
            pageTexts: {
              ...INITIAL_STATE.content.pageTexts,
              ...(saved.content?.pageTexts || {}),
              downsellNoUrl: saved.content?.pageTexts?.downsellNoUrl || '',
              upsellNoUrl: saved.content?.pageTexts?.upsellNoUrl || '',
              checkoutBumpDescription: saved.content?.pageTexts?.checkoutBumpDescription || 'Adicione este item exclusivo ao seu pedido por apenas R$ 27,00 agora mesmo. Oferta única.',
              thankYouSocialLabel: saved.content?.pageTexts?.thankYouSocialLabel || 'Siga-nos nas redes sociais:'
            },
          },
        });
        closeConfirm();
      }
    );
  };

  const deleteDesignFromLocalStorage = (index) => {
    openConfirm(
      "Tem certeza que deseja deletar este design?",
      () => {
        const updated = savedDesigns.filter((_, i) => i !== index);
        setSavedDesigns(updated);
        localStorage.setItem('doxa_designs', JSON.stringify(updated));
        closeConfirm();
      }
    );
  };

  const handleReset = () => {
    openConfirm(
      "Tem certeza que deseja resetar todas as configurações?",
      () => {
        setConfig(INITIAL_STATE);
        closeConfirm();
      }
    );
  };

  const updateConfig = (section, field, value) => setConfig(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  
  const updatePageText = (field, value) => {
    setConfig(prev => ({
      ...prev,
      content: {
        ...prev.content,
        pageTexts: { ...prev.content.pageTexts, [field]: value }
      }
    }));
  };

  const handleArrayAdd = (section, item) => setConfig(prev => ({ ...prev, content: { ...prev.content, [section]: [...prev.content[section], item] } }));
  const handleArrayUpdate = (section, index, field, value) => {
    const newArray = [...config.content[section]];
    if(typeof newArray[index] === 'object') newArray[index][field] = value;
    else newArray[index] = value;
    updateConfig('content', section, newArray);
  };
  const handleArrayRemove = (section, index) => {
    const newArray = config.content[section].filter((_, i) => i !== index);
    updateConfig('content', section, newArray);
  };

  const checkValidations = () => {
    let errors = [];
    if (config.tracking.validate) {
      if (config.tracking.gtm && !validateGTM(config.tracking.gtm)) errors.push("ID do GTM inválido (Ex: GTM-XXXXXX).");
      if (config.tracking.meta && !validatePixel(config.tracking.meta)) errors.push("Pixel da Meta inválido (Apenas números).");
      if (config.tracking.tiktok && !validatePixel(config.tracking.tiktok)) errors.push("Pixel do TikTok inválido (Apenas números).");
    }
    if (!config.content.headline && config.pageType !== 'Thank You Page') errors.push("Headline é obrigatória.");
    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleExportFull = () => {
    if (checkValidations()) {
      const code = generateFullExportHTML(config);
      setGeneratedCode(code);
      setShowHtmlModal(true);
    }
  };

  const handleExportSystemIo = () => {
    if (checkValidations()) {
      const data = generateSystemIoExport(config);
      setSystemIoData(data);
      setSysTab('html');
      setShowSystemIoModal(true);
    }
  };

  const handleOpenPreview = () => {
    const html = generateFullExportHTML(config);
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  };

  const copyToClipboardFull = () => {
    navigator.clipboard.writeText(generatedCode);
    setCopiedFull(true);
    setTimeout(() => setCopiedFull(false), 2000);
  };

  const copyToClipboardSysIo = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedSysIo(true);
    setTimeout(() => setCopiedSysIo(false), 2000);
  };

  // Motor Inteligente de Derivação de Paleta
  const derivePalette = () => {
    if (!config.colors.primary || config.colors.primary.includes('gradient')) {
      setPaletteError("Defina uma cor hexadecimal sólida como Cor Principal primeiro.");
      setTimeout(() => setPaletteError(''), 3000);
      return;
    }
    setPaletteError('');
    
    const { h, s, l } = hexToHSL(config.colors.primary);
    
    // Secundária: mais clara
    const secondary = hslToHex(h, Math.max(s - 20, 10), Math.min(l + 30, 85));
    
    // CTA: Complementar (Oposto no Círculo)
    const ctaHue = (h + 180) % 360;
    const cta = hslToHex(ctaHue, Math.min(s + 10, 90), Math.max(l + 10, 45));
    
    // Contraste para textos do CTA
    const contrastWithWhite = getContrastRatio(cta, '#ffffff');
    const contrastWithBlack = getContrastRatio(cta, '#000000');
    const ctaTextColor = contrastWithWhite >= contrastWithBlack ? '#ffffff' : '#000000';
    
    let bgLuminance = 1;
    const rgbBg = hexToRgb(config.colors.bg);
    if(rgbBg) bgLuminance = getLuminance(rgbBg.r, rgbBg.g, rgbBg.b);
    
    const textColor = bgLuminance > 0.5 ? '#1a1a1a' : '#f0f0f0';

    setConfig(prev => ({
      ...prev,
      colors: {
        ...prev.colors,
        secondary,
        cta,
        ctaText: ctaTextColor,
        text: textColor,
      }
    }));
  };

  const isWebhook = config.cta.type === 'form' && config.cta.emailDestino !== '';
  const isLargeHTML = generatedCode.length > 50 * 1024;
  const hasVimeo = config.media.videoUrl.toLowerCase().includes('vimeo');
  const showWarningsFull = isWebhook || isLargeHTML || hasVimeo;
  
  // Controles de Visibilidade da Interface (Context-Aware UI)
  const isVSL = config.pageType === 'Sales Page / VSL';
  const isSqueeze = config.pageType === 'Squeeze Page (Captura)';
  const isCheckout = config.pageType === 'Checkout + Order Bump';
  const isUpsell = config.pageType === 'Upsell (One-Time Offer)';
  const isDownsell = config.pageType === 'Downsell';
  const isThankYou = config.pageType === 'Thank You Page';

  const showBenefits = isVSL || isUpsell || isDownsell;
  const showMedia = isVSL || isSqueeze || isCheckout || isUpsell;

  return (
    <div className="flex flex-col lg:flex-row h-screen w-full bg-[#1a1a1a] text-white font-sans overflow-hidden pb-[60px] lg:pb-0">
      
      {/* PAINEL ESQUERDO (Configuração) */}
      <div className={`w-full lg:w-[45%] h-full flex-col border-r border-[#443ba8] bg-[#1a1a1a] z-10 shadow-2xl relative ${mobileView === 'panel' ? 'flex' : 'hidden'} lg:flex`}>
        <div className="p-4 bg-[#443ba8] flex items-center justify-between shadow-md shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#cee175] rounded flex items-center justify-center text-[#1a1a1a] font-black text-xl">D</div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Doxa Builder</h1>
              <p className="text-xs text-[#cee175]">Landing Page Generator</p>
            </div>
          </div>
          <button onClick={handleReset} className="text-sm bg-transparent border border-white/30 px-3 py-1 rounded hover:bg-white/10 transition font-bold">Resetar</button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          
          {/* SEC: MEUS DESIGNS */}
          <section className="mb-8 bg-[#2a2a2a] p-4 rounded-lg border border-[#6f6f71]/30 shadow-inner">
            <h3 className="text-[#cee175] font-bold mb-3 flex items-center gap-2"><Save size={16}/> Meus Designs Salvos</h3>
            <div className="flex gap-2 mb-4">
              <input type="text" placeholder="Nome do design..." className="flex-1 bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm focus:outline-none focus:border-[#cee175]" value={newDesignName} onChange={(e) => setNewDesignName(e.target.value)} />
              <button onClick={saveDesignToLocalStorage} className="bg-[#443ba8] hover:bg-[#eb3e44] text-white px-4 rounded font-semibold text-sm transition">Salvar Atual</button>
            </div>
            {designNameError && <p className="text-[#eb3e44] text-xs mt-1 mb-4 font-semibold">{designNameError}</p>}
            
            {savedDesigns.length === 0 ? <p className="text-sm text-gray-500 italic">Nenhum design salvo ainda.</p> : (
              <ul className="space-y-2">
                {savedDesigns.map((d, i) => (
                  <li key={d.id} className="flex justify-between items-center bg-[#1a1a1a] p-2 rounded border border-[#443ba8]/20 text-sm">
                    <div><span className="font-semibold text-gray-200">{d.name}</span> <span className="text-xs text-gray-500 ml-2">{d.date}</span></div>
                    <div className="flex gap-2">
                      <button onClick={() => loadDesignFromLocalStorage(i)} className="text-[#cee175] hover:text-white p-1" title="Carregar"><RefreshCw size={14}/></button>
                      <button onClick={() => deleteDesignFromLocalStorage(i)} className="text-[#6f6f71] hover:text-[#eb3e44] p-1" title="Deletar"><Trash2 size={14}/></button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* SEC: TIPO DE PAGINA */}
          <div className="mb-6">
             <label className="block text-sm font-bold mb-2 text-[#cee175]">TIPO DE PÁGINA (Muda o Layout Final)</label>
             <select className="w-full bg-[#2a2a2a] border-2 border-[#443ba8] text-white p-3 rounded font-bold focus:outline-none focus:border-[#cee175] transition" value={config.pageType} onChange={(e) => setConfig({...config, pageType: e.target.value})}>
               <option>Sales Page / VSL</option>
               <option>Squeeze Page (Captura)</option>
               <option>Checkout + Order Bump</option>
               <option>Upsell (One-Time Offer)</option>
               <option>Downsell</option>
               <option>Thank You Page</option>
             </select>
          </div>

          {/* SEC: SEO */}
          <section className="mb-8 bg-[#2a2a2a] p-4 rounded-lg border border-[#443ba8]/40">
            <h3 className="text-[#cee175] font-bold mb-3 flex items-center gap-2 text-sm">🔍 SEO & Meta</h3>
            <InputField label="Título da Aba / <title>" value={config.meta.pageTitle} onChange={(e) => setConfig(prev => ({...prev, meta: {...prev.meta, pageTitle: e.target.value}}))} placeholder="Deixe vazio para usar a Headline" />
            <InputField label="Meta Description" value={config.meta.description} onChange={(e) => setConfig(prev => ({...prev, meta: {...prev.meta, description: e.target.value}}))} placeholder="Deixe vazio para usar a Subheadline" />
          </section>

          {/* SEC: PRECIFICAÇÃO (Aparece condicionalmente) */}
          {(isCheckout || isUpsell || isDownsell) && (
            <section className="mb-8 bg-[#222] p-5 rounded-lg border-2 border-[#eb3e44]/50 shadow-[0_0_15px_rgba(235,62,68,0.1)]">
              <h3 className="text-[#eb3e44] font-bold mb-4 flex items-center gap-2"><span className="text-xl">💰</span> Configurações de Preço do Funil</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <InputField label="Preço Principal" value={config.funnel.productPrice} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, productPrice: e.target.value}}))} placeholder="Ex: R$ 97,00" />
                </div>

                {isCheckout && (
                  <>
                    <InputField label="Título do Order Bump" value={config.funnel.orderBumpText} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, orderBumpText: e.target.value}}))} placeholder="Ex: Adicione o VIP Pack" />
                    <InputField label="Preço do Order Bump" value={config.funnel.orderBumpPrice} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, orderBumpPrice: e.target.value}}))} placeholder="Ex: R$ 27,00" />
                  </>
                )}

                {isUpsell && (
                  <>
                    <InputField label="Preço do Upsell" value={config.funnel.upsellPrice} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, upsellPrice: e.target.value}}))} placeholder="Ex: R$ 197,00" />
                    <InputField label="Preço Original Riscado" value={config.funnel.upsellOriginalPrice} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, upsellOriginalPrice: e.target.value}}))} placeholder="Ex: R$ 497,00" />
                  </>
                )}

                {isDownsell && (
                  <div className="md:col-span-2">
                    <InputField label="Parcelas Downsell" value={config.funnel.downsellInstallments} onChange={(e) => setConfig(prev => ({...prev, funnel: {...prev.funnel, downsellInstallments: e.target.value}}))} placeholder="Ex: 3x de R$ 33,00" />
                  </div>
                )}
              </div>
            </section>
          )}

          {/* SEC: CORES */}
          <section className="mb-8 bg-[#222] p-5 rounded-lg border border-[#443ba8]/30">
            <SectionTitle icon="🎨" title="Cores da Marca" />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mb-4">
              <ColorPicker label="Cor principal (títulos, destaques)" color={config.colors.primary} onChange={(val) => updateConfig('colors', 'primary', val)} suggestions={generateVariations(config.colors.primary)} contrastRatio={getContrastRatio(config.colors.primary, config.colors.bg)} />
              <ColorPicker label="Cor de fundo base" color={config.colors.bg} onChange={(val) => updateConfig('colors', 'bg', val)} suggestions={generateVariations(config.colors.bg)} contrastRatio={getContrastRatio(config.colors.primary, config.colors.bg)} />
            </div>

            <button onClick={derivePalette} className="w-full bg-[#443ba8] hover:bg-[#584ac2] text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition shadow-md border border-[#8e86db]/30 mb-6">
              <Palette size={18} /> ✨ Gerar paleta completa automaticamente
            </button>
            {paletteError && <p className="text-[#eb3e44] text-xs font-semibold text-center mt-[-16px] mb-6">{paletteError}</p>}

            <div className="border border-gray-700 rounded overflow-hidden">
              <button onClick={() => setManualColorsExpanded(!manualColorsExpanded)} className="w-full bg-[#1a1a1a] p-3 text-left font-bold text-sm text-gray-300 flex justify-between items-center hover:bg-gray-800 transition">
                <span className="flex items-center gap-2">⚙️ Ajustar cores manualmente</span>
                {manualColorsExpanded ? <ChevronDown size={16}/> : <ChevronRight size={16}/>}
              </button>
              
              {manualColorsExpanded && (
                <div className="p-4 bg-[#222] grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4 border-t border-gray-700">
                  <ColorPicker label="Cor Secundária (Acentos)" color={config.colors.secondary} onChange={(val) => updateConfig('colors', 'secondary', val)} suggestions={generateVariations(config.colors.secondary)} />
                  <ColorPicker label="Cor do Botão (CTA)" color={config.colors.cta} onChange={(val) => updateConfig('colors', 'cta', val)} suggestions={generateVariations(config.colors.cta)} />
                  <ColorPicker label="Cor do Texto (Body)" color={config.colors.text} onChange={(val) => updateConfig('colors', 'text', val)} suggestions={generateVariations(config.colors.text)} contrastRatio={getContrastRatio(config.colors.text, config.colors.bg)} />
                  <ColorPicker label="Cor do Texto do Botão" color={config.colors.ctaText} onChange={(val) => updateConfig('colors', 'ctaText', val)} suggestions={generateVariations(config.colors.ctaText)} contrastRatio={getContrastRatio(config.colors.ctaText, config.colors.cta)} />
                  
                  {(isUpsell || isDownsell) && (
                    <ColorPicker label="Cor do Link de Recusa" color={config.colors.declineText} onChange={(val) => updateConfig('colors', 'declineText', val)} suggestions={generateVariations(config.colors.secondary)} />
                  )}
                  {isCheckout && (
                    <>
                      <ColorPicker label="Fundo do Order Bump" color={config.colors.orderBumpBg} onChange={(val) => updateConfig('colors', 'orderBumpBg', val)} />
                      <ColorPicker label="Borda do Order Bump" color={config.colors.orderBumpBorder} onChange={(val) => updateConfig('colors', 'orderBumpBorder', val)} />
                      <ColorPicker label="Título do Order Bump" color={config.colors.orderBumpTitle} onChange={(val) => updateConfig('colors', 'orderBumpTitle', val)} />
                    </>
                  )}
                </div>
              )}
            </div>

            {/* FUNDOS POR DOBRA (Adaptativo) */}
            <div className="mt-6 p-4 bg-[#1a1a1a] border border-[#6f6f71]/50 rounded">
              <h3 className="font-bold text-[#cee175] text-sm mb-3">Cores de Fundo {isVSL ? '(Por Dobra)' : ''}</h3>
              <DobradaColorPicker label={isVSL ? "Fundo da Primeira Dobra (Hero)" : "Fundo da Página"} value={config.colors.sections.hero} onChange={(val) => setConfig(p => ({...p, colors: {...p.colors, sections: {...p.colors.sections, hero: val}}}))} baseBg={config.colors.bg} primaryColor={config.colors.primary} />
              
              {isVSL && (
                <>
                  <DobradaColorPicker label="Fundo de Benefícios" value={config.colors.sections.benefits} onChange={(val) => setConfig(p => ({...p, colors: {...p.colors, sections: {...p.colors.sections, benefits: val}}}))} baseBg={config.colors.bg} primaryColor={config.colors.primary} />
                  <DobradaColorPicker label="Fundo de Depoimentos" value={config.colors.sections.testimonials} onChange={(val) => setConfig(p => ({...p, colors: {...p.colors, sections: {...p.colors.sections, testimonials: val}}}))} baseBg={config.colors.bg} primaryColor={config.colors.primary} />
                  <DobradaColorPicker label="Fundo de FAQ" value={config.colors.sections.faq} onChange={(val) => setConfig(p => ({...p, colors: {...p.colors, sections: {...p.colors.sections, faq: val}}}))} baseBg={config.colors.bg} primaryColor={config.colors.primary} />
                  <DobradaColorPicker label="Fundo do CTA Final" value={config.colors.sections.cta} onChange={(val) => setConfig(p => ({...p, colors: {...p.colors, sections: {...p.colors.sections, cta: val}}}))} baseBg={config.colors.bg} primaryColor={config.colors.primary} />
                </>
              )}
            </div>
          </section>

          {/* SEC: TIPOGRAFIA */}
          <section className="mb-8">
             <SectionTitle icon="Aa" title="Tipografia e Fontes" />
             <div className="grid grid-cols-2 gap-4 mb-4">
               <div>
                 <label className="block text-sm font-semibold mb-1 text-gray-300">Fonte Headline</label>
                 <select className="w-full bg-[#2a2a2a] border border-[#443ba8] text-white p-2 rounded" value={config.typography.headline} onChange={(e) => updateConfig('typography', 'headline', e.target.value)}>
                   {['Playfair Display', 'Montserrat', 'Poppins', 'Roboto Slab', 'Inter', 'Abril Fatface'].map(f => <option key={f}>{f}</option>)}
                 </select>
               </div>
               <div>
                 <label className="block text-sm font-semibold mb-1 text-gray-300">Fonte Body</label>
                 <select className="w-full bg-[#2a2a2a] border border-[#443ba8] text-white p-2 rounded" value={config.typography.body} onChange={(e) => updateConfig('typography', 'body', e.target.value)}>
                   {['Poppins', 'Inter', 'Roboto', 'Open Sans', 'Lato', 'Source Sans Pro'].map(f => <option key={f}>{f}</option>)}
                 </select>
               </div>
             </div>

             <div className="p-4 bg-[#2a2a2a] rounded border border-gray-600">
               <h3 className="font-bold text-sm text-[#cee175] mb-2">Importar Fonte Externa (Opcional)</h3>
               <InputField type="textarea" label="Snippet do Google Fonts (<link> ou <style>)" value={config.typography.customFontSnippet} onChange={(e) => updateConfig('typography', 'customFontSnippet', e.target.value)} placeholder={`<link rel="preconnect" href="https://fonts.googleapis.com">...`} />
               <InputField label="font-family para Headline (opcional)" value={config.typography.customHeadlineFamily || ''} onChange={(e) => updateConfig('typography', 'customHeadlineFamily', e.target.value)} placeholder="'Roboto', sans-serif" />
               <InputField label="font-family para Body (opcional)" value={config.typography.customBodyFamily || ''} onChange={(e) => updateConfig('typography', 'customBodyFamily', e.target.value)} placeholder="'Open Sans', sans-serif" />
             </div>
          </section>

          {/* SEC: CONTEÚDO PRINCIPAL (Adaptativo) */}
          {!isThankYou && (
            <section className="mb-8">
              <SectionTitle icon="📝" title={isVSL ? "Conteúdo da Primeira Dobra" : "Conteúdo Principal"} />
              <InputField label="Headline Principal" value={config.content.headline} onChange={(e) => updateConfig('content', 'headline', e.target.value)} />
              <InputField label="Subheadline" value={config.content.subheadline} onChange={(e) => updateConfig('content', 'subheadline', e.target.value)} />
              {(isVSL || isSqueeze) && (
                <InputField label="Texto Principal (Body)" type="textarea" value={config.content.body} onChange={(e) => updateConfig('content', 'body', e.target.value)} />
              )}
            </section>
          )}

          {/* SEC: TEXTOS DA PÁGINA (CONDICIONAL) */}
          {!isVSL && (
            <section className="mb-8 bg-[#222] p-5 rounded-lg border border-[#eb3e44]/40">
              <h3 className="text-[#eb3e44] font-bold mb-4 flex items-center gap-2"><span className="text-xl">✏️</span> Textos da Página</h3>
              
              {isDownsell && (
                <>
                  <InputField label="Headline da Página" value={config.content.pageTexts.downsellHeadline} onChange={e => updatePageText('downsellHeadline', e.target.value)} />
                  <InputField label="Parágrafo de Contexto" type="textarea" value={config.content.pageTexts.downsellSubtext} onChange={e => updatePageText('downsellSubtext', e.target.value)} />
                  <InputField label="Botão Principal (Aceitar)" value={config.content.pageTexts.downsellButtonYes} onChange={e => updatePageText('downsellButtonYes', e.target.value)} />
                  <InputField label="Link de Recusa (URL)" value={config.content.pageTexts.downsellNoUrl} onChange={e => updatePageText('downsellNoUrl', e.target.value)} placeholder="https://..." />
                  <InputField label="Texto de Recusa" value={config.content.pageTexts.downsellButtonNo} onChange={e => updatePageText('downsellButtonNo', e.target.value)} />
                </>
              )}

              {isUpsell && (
                <>
                  <InputField label="Banner de Urgência" value={config.content.pageTexts.upsellBanner} onChange={e => updatePageText('upsellBanner', e.target.value)} />
                  <InputField label="Botão Principal (Aceitar)" value={config.content.pageTexts.upsellButtonYes} onChange={e => updatePageText('upsellButtonYes', e.target.value)} />
                  <InputField label="Link de Recusa (URL)" value={config.content.pageTexts.upsellNoUrl} onChange={e => updatePageText('upsellNoUrl', e.target.value)} placeholder="https://..." />
                  <InputField label="Texto de Recusa" value={config.content.pageTexts.upsellButtonNo} onChange={e => updatePageText('upsellButtonNo', e.target.value)} />
                </>
              )}

              {isCheckout && (
                <>
                  <InputField label="Título do Resumo (Esquerda)" value={config.content.pageTexts.checkoutSummaryTitle} onChange={e => updatePageText('checkoutSummaryTitle', e.target.value)} />
                  <InputField label="Título do Formulário (Direita)" value={config.content.pageTexts.checkoutFormTitle} onChange={e => updatePageText('checkoutFormTitle', e.target.value)} />
                  <InputField label="Texto do Botão de Pagamento" value={config.content.pageTexts.checkoutButton} onChange={e => updatePageText('checkoutButton', e.target.value)} />
                  <InputField label="Descrição do Order Bump" type="textarea" value={config.content.pageTexts.checkoutBumpDescription} onChange={e => updatePageText('checkoutBumpDescription', e.target.value)} />
                </>
              )}

              {isThankYou && (
                <>
                  <InputField label="Headline de Sucesso" value={config.content.pageTexts.thankYouHeadline} onChange={e => updatePageText('thankYouHeadline', e.target.value)} />
                  <InputField label="Subtítulo" value={config.content.pageTexts.thankYouSubtitle} onChange={e => updatePageText('thankYouSubtitle', e.target.value)} />
                  <InputField label="Label dos Próximos Passos" value={config.content.pageTexts.thankYouStepsLabel} onChange={e => updatePageText('thankYouStepsLabel', e.target.value)} />
                  <InputField label="Texto dos Passos (Instruções)" type="textarea" value={config.content.body} onChange={e => updateConfig('content', 'body', e.target.value)} />
                  <InputField label="Texto do Botão de Acesso" value={config.content.pageTexts.thankYouButton} onChange={e => updatePageText('thankYouButton', e.target.value)} />
                </>
              )}

              {isSqueeze && (
                <>
                  <InputField label="Texto de Segurança/Privacidade" value={config.content.pageTexts.squeezeSecurityText} onChange={e => updatePageText('squeezeSecurityText', e.target.value)} />
                </>
              )}
            </section>
          )}

          {/* SEC: TITULOS DAS SECOES */}
          {isVSL && (
            <section className="mb-8">
              <SectionTitle icon="✍️" title="Títulos das Sessões" />
              <InputField label="Título dos Benefícios" value={config.content.sectionTitles.benefits} onChange={(e) => setConfig(prev => ({...prev, content: {...prev.content, sectionTitles: {...prev.content.sectionTitles, benefits: e.target.value}}}))} />
              <InputField label="Título dos Depoimentos" value={config.content.sectionTitles.testimonials} onChange={(e) => setConfig(prev => ({...prev, content: {...prev.content, sectionTitles: {...prev.content.sectionTitles, testimonials: e.target.value}}}))} />
              <InputField label="Título do FAQ" value={config.content.sectionTitles.faq} onChange={(e) => setConfig(prev => ({...prev, content: {...prev.content, sectionTitles: {...prev.content.sectionTitles, faq: e.target.value}}}))} />
              <InputField label="Título do CTA Final" value={config.content.sectionTitles.cta} onChange={(e) => setConfig(prev => ({...prev, content: {...prev.content, sectionTitles: {...prev.content.sectionTitles, cta: e.target.value}}}))} />
            </section>
          )}

          {/* SEC: BENEFÍCIOS */}
          {showBenefits && (
            <section className="mb-8">
              <div className="flex justify-between items-center mb-2">
                 <label className="text-sm font-bold text-[#cee175]">{isVSL ? '✓ Benefícios' : '✓ Tópicos / Benefícios'}</label>
                 <button onClick={() => handleArrayAdd('benefits', 'Novo Benefício')} className="bg-[#443ba8] hover:bg-[#eb3e44] p-1 rounded text-white transition"><Plus size={16}/></button>
              </div>
              {config.content.benefits.map((b, i) => (
                <div key={`ben-${i}`} className="flex gap-2 mb-2">
                  <input className="flex-1 bg-[#2a2a2a] border border-[#6f6f71] text-white p-2 rounded focus:border-[#cee175] outline-none" value={b} onChange={(e) => handleArrayUpdate('benefits', i, null, e.target.value)} />
                  <button onClick={() => handleArrayRemove('benefits', i)} className="p-2 bg-transparent text-[#6f6f71] hover:text-[#eb3e44]"><Trash2 size={18}/></button>
                </div>
              ))}
            </section>
          )}

          {/* SEC: DEPOIMENTOS */}
          {isVSL && (
            <section className="mb-8 bg-[#222] p-4 rounded-lg border border-[#443ba8]/20">
              <div className="flex justify-between items-center mb-4">
                 <label className="text-sm font-bold text-[#cee175]">💬 Depoimentos</label>
                 <button onClick={() => config.content.testimonials.length < 5 && handleArrayAdd('testimonials', {name:'', role:'', text:'', image:''})} disabled={config.content.testimonials.length >= 5} className="bg-[#443ba8] disabled:opacity-50 hover:bg-[#eb3e44] p-1 rounded text-white transition"><Plus size={16}/></button>
              </div>
              {config.content.testimonials.map((t, i) => (
                <div key={`test-${i}`} className="mb-4 pb-4 border-b border-[#6f6f71]/30 relative">
                  <button onClick={() => handleArrayRemove('testimonials', i)} className="absolute top-0 right-0 text-[#6f6f71] hover:text-[#eb3e44]"><Trash2 size={16}/></button>
                  <div className="grid grid-cols-2 gap-2 mb-2 pr-6">
                    <input placeholder="Nome" className="bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm" value={t.name} onChange={(e) => handleArrayUpdate('testimonials', i, 'name', e.target.value)} />
                    <input placeholder="Cargo/Função" className="bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm" value={t.role} onChange={(e) => handleArrayUpdate('testimonials', i, 'role', e.target.value)} />
                  </div>
                  <textarea placeholder="Texto do depoimento..." className="w-full bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm mb-2" value={t.text} onChange={(e) => handleArrayUpdate('testimonials', i, 'text', e.target.value)} />
                  <input placeholder="URL da Foto do perfil" className="w-full bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm" value={t.image} onChange={(e) => handleArrayUpdate('testimonials', i, 'image', e.target.value)} />
                </div>
              ))}
              {config.content.testimonials.length === 0 && <p className="text-sm text-gray-500 italic">Nenhum depoimento adicionado.</p>}
            </section>
          )}

          {/* SEC: FAQ */}
          {isVSL && (
            <section className="mb-8">
              <div className="flex justify-between items-center mb-2">
                 <label className="text-sm font-bold text-[#cee175]">❓ FAQ (Perguntas Frequentes)</label>
                 <button onClick={() => config.content.faq.length < 10 && handleArrayAdd('faq', {q:'', a:''})} disabled={config.content.faq.length >= 10} className="bg-[#443ba8] disabled:opacity-50 hover:bg-[#eb3e44] p-1 rounded text-white transition"><Plus size={16}/></button>
              </div>
              {config.content.faq.map((f, i) => (
                <div key={`faq-${i}`} className="mb-3 bg-[#2a2a2a] p-3 rounded flex gap-2 items-start">
                  <div className="flex-1 space-y-2">
                    <input placeholder="Pergunta" className="w-full bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm font-semibold" value={f.q} onChange={(e) => handleArrayUpdate('faq', i, 'q', e.target.value)} />
                    <textarea placeholder="Resposta" className="w-full bg-[#1a1a1a] border border-[#6f6f71] text-white p-2 rounded text-sm min-h-[60px]" value={f.a} onChange={(e) => handleArrayUpdate('faq', i, 'a', e.target.value)} />
                  </div>
                  <button onClick={() => handleArrayRemove('faq', i)} className="text-[#6f6f71] hover:text-[#eb3e44] mt-2"><Trash2 size={18}/></button>
                </div>
              ))}
            </section>
          )}

          {/* SEC: MÍDIA */}
          {showMedia && (
            <section className="mb-8">
               <SectionTitle icon="📸" title="Mídia" />
               {(isVSL || isSqueeze || isCheckout) && <InputField label="URL Logo da Marca" value={config.media.logo} onChange={(e) => updateConfig('media', 'logo', e.target.value)} placeholder="https://..." />}
               {(isVSL || isUpsell || isSqueeze) && <InputField label="URL Vídeo (YouTube/Vimeo)" value={config.media.videoUrl} onChange={(e) => updateConfig('media', 'videoUrl', e.target.value)} placeholder="https://youtube.com/watch?v=... ou Vimeo" />}
               {(isVSL || isCheckout || isUpsell) && <InputField label="URL Imagem Principal (Fallback)" value={config.media.mainImage} onChange={(e) => updateConfig('media', 'mainImage', e.target.value)} placeholder="https://..." />}
            </section>
          )}

          {/* SEC: CTA & GARANTIA */}
          {!isThankYou && (
            <section className="mb-8">
               <SectionTitle icon="⚡" title="Call To Action (CTA)" />
               <div className="flex flex-col md:flex-row gap-4 mb-4 bg-[#2a2a2a] p-3 rounded border border-gray-700 flex-wrap">
                 <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
                   <input type="radio" name="ctaType" checked={config.cta.type === 'form'} onChange={() => updateConfig('cta', 'type', 'form')} className="accent-[#cee175]" /> Formulário Nativo
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
                   <input type="radio" name="ctaType" checked={config.cta.type === 'html_form'} onChange={() => updateConfig('cta', 'type', 'html_form')} className="accent-[#cee175]" /> HTML Externo (Tally...)
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
                   <input type="radio" name="ctaType" checked={config.cta.type === 'whatsapp'} onChange={() => updateConfig('cta', 'type', 'whatsapp')} className="accent-[#cee175]" /> WhatsApp
                 </label>
                 <label className="flex items-center gap-2 cursor-pointer text-sm font-semibold">
                   <input type="radio" name="ctaType" checked={config.cta.type === 'link'} onChange={() => updateConfig('cta', 'type', 'link')} className="accent-[#cee175]" /> Link Direto
                 </label>
               </div>

               {config.cta.type === 'whatsapp' && (
                 <div className="bg-[#2a2a2a] p-4 rounded border border-[#443ba8] mb-4">
                   <InputField label="Número c/ Código País" value={config.cta.whatsappNumber} onChange={(e) => updateConfig('cta', 'whatsappNumber', e.target.value)} placeholder="+5511999999999" />
                   <InputField label="Mensagem Padrão" type="textarea" value={config.cta.whatsappMessage} onChange={(e) => updateConfig('cta', 'whatsappMessage', e.target.value)} />
                 </div>
               )}
               
               {config.cta.type === 'form' && (
                 <div className="bg-[#2a2a2a] p-4 rounded border border-[#443ba8] mb-4">
                    <InputField label="Endpoint (Formspree/Zapier/Make)" value={config.cta.emailDestino} onChange={(e) => updateConfig('cta', 'emailDestino', e.target.value)} placeholder="https://formspree.io/f/..." />
                    <label className="block text-sm font-semibold mb-2 text-gray-300">Campos do Formulário</label>
                    <div className="flex flex-wrap gap-4">
                      {Object.keys(config.cta.fields).map(field => (
                        <label key={field} className="flex items-center gap-2 text-sm capitalize">
                          <input type="checkbox" checked={config.cta.fields[field]} onChange={(e) => updateConfig('cta', 'fields', {...config.cta.fields, [field]: e.target.checked})} className="accent-[#cee175]" /> {field}
                        </label>
                      ))}
                    </div>
                 </div>
               )}

               {config.cta.type === 'html_form' && (
                 <div className="bg-[#2a2a2a] p-4 rounded border border-[#443ba8] mb-4">
                   <p className="text-xs text-gray-400 mb-3">
                     Cole aqui o código de embed do seu formulário (Tally, RD Station, HubSpot, Typeform, etc). O HTML será inserido na última dobra (ou renderizado diretamente, dependendo da página).
                   </p>
                   <InputField label="Código HTML do Formulário" type="textarea" value={config.cta.htmlFormCode} onChange={(e) => updateConfig('cta', 'htmlFormCode', e.target.value)} placeholder={'<div class="tally-embed"...\nou\n<iframe src="https://tally.so/...'} />
                 </div>
               )}

               {config.cta.type === 'link' && (
                 <div className="bg-[#2a2a2a] p-4 rounded border border-[#443ba8] mb-4">
                   <InputField label="URL de Destino" value={config.cta.linkUrl} onChange={(e) => updateConfig('cta', 'linkUrl', e.target.value)} placeholder="https://checkout.exemplo.com/produto" />
                   <div className="mb-4">
                     <label className="block text-sm font-semibold mb-2 text-gray-300">Abrir em:</label>
                     <div className="flex gap-4">
                       <label className="flex items-center gap-2 text-sm cursor-pointer">
                         <input type="radio" checked={config.cta.linkTarget === '_blank'} onChange={() => updateConfig('cta', 'linkTarget', '_blank')} className="accent-[#cee175]" /> Nova aba
                       </label>
                       <label className="flex items-center gap-2 text-sm cursor-pointer">
                         <input type="radio" checked={config.cta.linkTarget === '_self'} onChange={() => updateConfig('cta', 'linkTarget', '_self')} className="accent-[#cee175]" /> Mesma aba
                       </label>
                     </div>
                   </div>
                 </div>
               )}
               
               <InputField 
                 label={(config.cta.type === 'form' || config.cta.type === 'html_form') ? "Texto do Botão (Âncora/Envio)" : "Texto do Botão Principal"} 
                 value={config.cta.buttonText} 
                 onChange={(e) => updateConfig('cta', 'buttonText', e.target.value)} 
               />

               {/* GARANTIA */}
               {isVSL && (
                 <div className="mt-6 bg-[#222] p-4 rounded border border-[#6f6f71]">
                    <label className="flex items-center gap-2 cursor-pointer font-bold text-[#cee175] mb-2">
                      <input type="checkbox" checked={config.content.showGuarantee} onChange={(e) => updateConfig('content', 'showGuarantee', e.target.checked)} className="accent-[#cee175]" /> Exibir seção de Garantia
                    </label>
                    {config.content.showGuarantee && (
                      <InputField label="Texto da Garantia" value={config.content.guarantee} onChange={(e) => updateConfig('content', 'guarantee', e.target.value)} />
                    )}
                 </div>
               )}
            </section>
          )}

          {/* SEC: THANK YOU LINKS & REDES SOCIAIS */}
          {isThankYou && (
            <section className="mb-8">
              <SectionTitle icon="⚡" title="Links e Redes Sociais" />
              
              <div className="bg-[#cee175]/10 p-5 rounded-lg border border-[#cee175]/50 shadow-inner">
                 <h4 className="text-[#cee175] font-bold mb-4 flex items-center gap-2">🔗 Acesso ao Painel</h4>
                 <InputField label="Link do Botão Principal" value={config.cta.thankYouLink} onChange={(e) => updateConfig('cta', 'thankYouLink', e.target.value)} placeholder="https://seu-painel.com/acesso" />
                 
                 <div className="mt-6 pt-5 border-t border-[#cee175]/30">
                   <label className="block text-sm font-bold text-[#cee175] mb-2">📸 Redes Sociais (Ícones)</label>
                   <p className="text-xs text-gray-400 mb-4 leading-relaxed">Deixe o link vazio para ocultar o ícone da rede social na sua página.</p>
                   
                   <InputField label="URL do Instagram" value={config.cta.socialInstagram} onChange={(e) => updateConfig('cta', 'socialInstagram', e.target.value)} placeholder="https://instagram.com/sua_conta" />
                   <InputField label="URL do WhatsApp" value={config.cta.socialWhatsapp} onChange={(e) => updateConfig('cta', 'socialWhatsapp', e.target.value)} placeholder="https://wa.me/5511999999999" />
                   
                   <div className="mt-4 p-4 bg-[#1a1a1a] rounded border border-[#cee175]/20">
                     <InputField label="Texto Acima dos Ícones" value={config.content.pageTexts.thankYouSocialLabel} onChange={(e) => updatePageText('thankYouSocialLabel', e.target.value)} />
                     <ColorPicker label="Cor deste Texto" color={config.colors.socialText} onChange={(val) => updateConfig('colors', 'socialText', val)} suggestions={generateVariations(config.colors.primary)} />
                   </div>
                 </div>
              </div>
            </section>
          )}

          {/* SEC: RASTREAMENTO */}
          <section className="mb-8">
             <SectionTitle icon="📊" title="Rastreamento (Pixels)" />
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InputField label="Google Tag Manager ID" value={config.tracking.gtm} onChange={(e) => updateConfig('tracking', 'gtm', e.target.value)} placeholder="GTM-XXXXXXX" />
              <InputField label="Meta Pixel ID" value={config.tracking.meta} onChange={(e) => updateConfig('tracking', 'meta', e.target.value)} placeholder="Somente números" />
              <InputField label="TikTok Pixel ID" value={config.tracking.tiktok} onChange={(e) => updateConfig('tracking', 'tiktok', e.target.value)} placeholder="Somente números" />
              <InputField label="Hotjar ID" value={config.tracking.hotjar} onChange={(e) => updateConfig('tracking', 'hotjar', e.target.value)} placeholder="ID do Site" />
              <div className="md:col-span-2">
                <InputField label="Google Analytics 4 ID" value={config.tracking.ga4} onChange={(e) => updateConfig('tracking', 'ga4', e.target.value)} placeholder="G-XXXXXXXXX" />
              </div>
             </div>
             <label className="flex items-center gap-2 mt-2 cursor-pointer text-sm font-semibold">
                <input type="checkbox" checked={config.tracking.validate} onChange={(e) => updateConfig('tracking', 'validate', e.target.checked)} className="accent-[#cee175] w-4 h-4" />
                Validar IDs antes de exportar
             </label>
          </section>

        </div>

        {/* BOTOES DE EXPORTAÇÃO */}
        <div className="p-4 bg-[#1a1a1a] border-t border-[#443ba8] flex flex-wrap gap-2 shrink-0">
          <button onClick={handleExportFull} className="flex-1 min-w-[200px] bg-[#443ba8] hover:bg-[#584ac2] text-white font-bold py-3 px-2 rounded flex items-center justify-center gap-2 transition text-sm">
            <Download size={16}/> Exp. HTML Completo
          </button>
          <button onClick={handleExportSystemIo} className="flex-1 min-w-[150px] bg-[#cee175] hover:bg-[#b5c760] text-[#1a1a1a] font-bold py-3 px-2 rounded flex items-center justify-center gap-2 transition text-sm">
            <Code size={16}/> Exp. System.io
          </button>
          <button onClick={handleOpenPreview} className="flex-none bg-transparent hover:bg-white/10 border border-white/50 text-white font-bold py-3 px-3 rounded flex items-center justify-center gap-2 transition text-sm">
            <ExternalLink size={16}/> Abrir Preview
          </button>
        </div>

      </div>

      {/* PAINEL DIREITO (Preview) */}
      <div className={`flex-1 bg-[#d1d5db] flex-col relative h-full ${mobileView === 'preview' ? 'flex' : 'hidden'} lg:flex`}>
        <div className="h-12 bg-white border-b flex items-center justify-between px-4 shadow-sm z-10 shrink-0 text-gray-800">
          <div className="font-semibold flex items-center gap-2 text-sm text-gray-500">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div> Preview em Tempo Real
          </div>
          <div className="flex bg-gray-100 rounded-lg p-1 border">
             <button onClick={() => setPreviewMode('desktop')} className={`p-1.5 rounded transition ${previewMode === 'desktop' ? 'bg-white shadow text-[#443ba8]' : 'text-gray-400 hover:text-gray-800'}`}>
               <Monitor size={18}/>
             </button>
             <button onClick={() => setPreviewMode('mobile')} className={`p-1.5 rounded transition ${previewMode === 'mobile' ? 'bg-white shadow text-[#443ba8]' : 'text-gray-400 hover:text-gray-800'}`}>
               <Smartphone size={18}/>
             </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto flex items-center justify-center p-4 lg:p-8">
           <div 
             className={`bg-white shadow-2xl transition-all duration-300 ease-in-out relative flex-shrink-0 mx-auto ${previewMode === 'mobile' ? 'w-[375px] h-[812px] rounded-[40px] border-[12px] border-[#1a1a1a] overflow-hidden' : 'w-full h-full'}`}
           >
             <iframe 
               title="Live Preview"
               srcDoc={previewHtml}
               className="w-full h-full border-0 absolute inset-0 bg-white"
               sandbox="allow-scripts allow-forms allow-same-origin"
             />
           </div>
        </div>
      </div>

      {/* MOBILE TOGGLE BOTTOM BAR */}
      <div className="flex gap-2 bg-[#443ba8] p-3 fixed bottom-0 left-0 right-0 z-50 lg:hidden justify-center shadow-[0_-4px_10px_rgba(0,0,0,0.3)]">
         <button className={`flex-1 py-3 rounded font-bold transition flex items-center justify-center gap-2 ${mobileView === 'panel' ? 'bg-[#cee175] text-[#1a1a1a]' : 'bg-[#1a1a1a] text-white hover:bg-[#2a2a2a]'}`} onClick={() => setMobileView('panel')}>
           📋 Painel Esquerdo
         </button>
         <button className={`flex-1 py-3 rounded font-bold transition flex items-center justify-center gap-2 ${mobileView === 'preview' ? 'bg-[#cee175] text-[#1a1a1a]' : 'bg-[#1a1a1a] text-white hover:bg-[#2a2a2a]'}`} onClick={() => setMobileView('preview')}>
           👁️ Preview Direita
         </button>
      </div>

      {/* MODAL EXPORTAÇÃO PADRÃO (FULL) */}
      {showHtmlModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] border border-[#443ba8] rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#443ba8] flex justify-between items-center bg-[#222]">
              <h3 className="text-[#cee175] font-bold text-xl flex items-center gap-2"><CheckCircle size={20}/> Código HTML Completo</h3>
              <button onClick={() => setShowHtmlModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>
            {validationErrors.length > 0 ? (
              <div className="p-6">
                <div className="bg-[#eb3e44]/20 border border-[#eb3e44] p-4 rounded-lg">
                  <h4 className="text-[#eb3e44] font-bold mb-2 flex items-center gap-2"><AlertTriangle size={18}/> Erros de Validação</h4>
                  <ul className="list-disc pl-5 text-red-200 mt-2">{validationErrors.map((err, i) => <li key={i}>{err}</li>)}</ul>
                  <button onClick={() => setShowHtmlModal(false)} className="mt-4 bg-[#6f6f71] hover:bg-[#eb3e44] px-4 py-2 rounded font-bold text-white transition">Voltar e Corrigir</button>
                </div>
              </div>
            ) : (
              <>
                {showWarningsFull && (
                  <div className="p-4 bg-[#2a2a2a] border-b border-[#443ba8] text-sm overflow-y-auto max-h-[30vh]">
                    <h4 className="text-[#ffc107] font-bold mb-3 flex items-center gap-2"><AlertTriangle size={18}/> AVISOS E DICAS</h4>
                    <div className="space-y-3">
                      {isWebhook && <div className="bg-[#cee175]/10 border border-[#cee175]/50 p-3 rounded text-[#cee175]"><strong>✅ FORMSPREE/WEBHOOK:</strong> Seu formulário utilizará fetch() para envio POST em JSON.</div>}
                      {isLargeHTML && <div className="bg-[#dc3545]/10 border border-[#dc3545]/50 p-3 rounded text-[#dc3545]"><strong>ℹ️ ARQUIVO GRANDE:</strong> Este HTML possui <strong>{(generatedCode.length / 1024).toFixed(1)}KB</strong>. Considere hospedagem direta.</div>}
                      {hasVimeo && <div className="bg-[#4a90e2]/10 border border-[#4a90e2]/50 p-3 rounded text-[#4a90e2]"><strong>ℹ️ VIMEO DETECTADO:</strong> Verifique as restrições de privacidade no seu vídeo.</div>}
                    </div>
                  </div>
                )}
                <div className="flex-1 overflow-auto p-4 bg-[#0d0d0d]">
                  <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">{generatedCode}</pre>
                </div>
                <div className="p-4 border-t border-[#443ba8] bg-[#222] flex justify-end gap-3">
                  <button onClick={() => setShowHtmlModal(false)} className="px-6 py-2 rounded font-bold text-gray-300 hover:bg-[#6f6f71] transition">Fechar</button>
                  <button onClick={copyToClipboardFull} className={`${copiedFull ? 'bg-[#28a745] hover:bg-[#218838]' : 'bg-[#443ba8] hover:bg-[#eb3e44]'} text-white px-6 py-2 rounded font-bold flex items-center gap-2 transition`}>
                    {copiedFull ? <>✅ Copiado!</> : <><Copy size={18}/> Copiar Código</>}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* MODAL EXPORTAÇÃO SYSTEM.IO */}
      {showSystemIoModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] border border-[#cee175] rounded-xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-4 border-b border-[#cee175]/30 flex justify-between items-center bg-[#222]">
              <h3 className="text-[#cee175] font-bold text-xl flex items-center gap-2"><Code size={20}/> Exportação System.io</h3>
              <button onClick={() => setShowSystemIoModal(false)} className="text-gray-400 hover:text-white">✕</button>
            </div>

            <div className="p-4 bg-yellow-900/30 text-yellow-200 text-sm border-b border-yellow-700/50">
               <strong>⚠️ Como usar no System.io:</strong><br/>
               (1) Copie o conteúdo da aba 'Corpo' e cole em um bloco "Código HTML" na sua página.<br/>
               (2) Copie os scripts da aba 'Head' e cole em Configurações &gt; Código de Rastreamento (Cabeçalho).<br/>
               (3) Se usar formulário, adicione o bloco "Opt-in" nativo do System onde indicado.
            </div>

            {systemIoData.html.length > 80000 && (
              <div className="p-4 bg-[#dc3545]/20 text-[#ffb3b8] text-sm border-b border-[#dc3545]/50">
                <strong>⚠️ Fragmento muito grande ({(systemIoData.html.length / 1024).toFixed(1)}kb):</strong> O System.io pode rejeitar blocos de HTML nativo muito extensos. Considere reduzir textos ou depoimentos.
              </div>
            )}

            <div className="flex bg-[#222]">
               <button onClick={() => setSysTab('html')} className={`flex-1 py-3 font-bold transition border-b-2 ${sysTab === 'html' ? 'border-[#cee175] text-[#cee175] bg-[#1a1a1a]' : 'border-transparent text-gray-400 hover:bg-[#1a1a1a]/50'}`}>
                 1. Corpo da Página (Fragmento)
               </button>
               <button onClick={() => setSysTab('scripts')} className={`flex-1 py-3 font-bold transition border-b-2 ${sysTab === 'scripts' ? 'border-[#cee175] text-[#cee175] bg-[#1a1a1a]' : 'border-transparent text-gray-400 hover:bg-[#1a1a1a]/50'}`}>
                 2. Scripts de Rastreamento (Head)
               </button>
            </div>
            
            <div className="flex-1 overflow-auto p-4 bg-[#0d0d0d]">
              <pre className="text-sm text-green-400 font-mono whitespace-pre-wrap">
                {sysTab === 'html' ? systemIoData.html : systemIoData.scripts || "<!-- Nenhum script de rastreamento configurado -->"}
              </pre>
            </div>

            <div className="p-4 border-t border-[#cee175]/30 bg-[#222] flex justify-end gap-3">
              <button onClick={() => setShowSystemIoModal(false)} className="px-6 py-2 rounded font-bold text-gray-300 hover:bg-[#6f6f71] transition">Fechar</button>
              <button onClick={() => copyToClipboardSysIo(sysTab === 'html' ? systemIoData.html : systemIoData.scripts)} className={`${copiedSysIo ? 'bg-[#28a745] hover:bg-[#218838]' : 'bg-[#cee175] hover:bg-[#b5c760]'} text-[#1a1a1a] px-6 py-2 rounded font-bold flex items-center gap-2 transition`}>
                {copiedSysIo ? <span className="text-white">✅ Copiado!</span> : <><Copy size={18}/> Copiar {sysTab === 'html' ? 'Fragmento' : 'Scripts'}</>}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM MODAL (INLINE) */}
      {confirmModal.open && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] p-4">
          <div className="bg-[#222] border border-[#443ba8] rounded-xl p-6 max-w-sm w-full shadow-2xl">
            <p className="text-white text-base mb-6 leading-relaxed">{confirmModal.message}</p>
            <div className="flex gap-3 justify-end">
              <button onClick={closeConfirm}
                className="px-5 py-2 rounded font-bold text-gray-300 hover:bg-[#6f6f71] transition text-sm">
                Cancelar
              </button>
              <button onClick={confirmModal.onConfirm}
                className="px-5 py-2 rounded font-bold bg-[#eb3e44] hover:bg-red-700 text-white transition text-sm">
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSS Global da Interface do Builder */}
      <style dangerouslySetInnerHTML={{__html: `
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #443ba8; border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #cee175; }
      `}} />
    </div>
  );
}