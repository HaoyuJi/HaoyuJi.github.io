// A single identity across the two languages, the website and the publications.
const siteName = '吉昊宇 · Haoyu Ji';
const schema = 'https://schema.org';
const indexNowProof = 'a7765409fbfc4b41b804e5382d895785';

export async function publishSearchFiles({ save, siteURL, urls, html }) {
  // IndexNow uses a deliberately public proof of control, separate from a
  // Bing Webmaster Tools account's optional ownership verification tag.
  await save(indexNowProof + '.txt', indexNowProof);
  const entries = urls.map(url => '  <url><loc>' + html(url) + '</loc></url>');
  await save('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + entries.join('\n') + '\n</urlset>\n');
  await save('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + siteURL + 'sitemap.xml\n');
}

export function searchMetadata({lang, url, twin, siteURL, profile, paper, image, html, authorList, isProfileAuthor}) {
  const zh = lang === 'zh';
  const alternate = zh ? 'en' : 'zh';
  const language = zh ? 'zh-CN' : 'en';
  const title = paper ? paper.title + (zh ? ' | 吉昊宇 · Haoyu Ji' : ' | Haoyu Ji') :
    (zh ? '吉昊宇 · Haoyu Ji 个人主页｜哈尔滨工业大学（深圳）' :
      'Haoyu Ji (吉昊宇) | Academic Homepage | Harbin Institute of Technology, Shenzhen');
  const description = paper ? (zh ? paper.abstractZh : paper.abstractEn) :
    (zh ? '吉昊宇（Haoyu Ji）的个人主页。哈尔滨工业大学（深圳）机械工程博士研究生，师从刘洪海教授。研究方向为计算机视觉、人体行为分析与时序动作分割。查看论文、代码、专利与学术履历。' :
      'Haoyu Ji (吉昊宇) is a PhD student at Harbin Institute of Technology, Shenzhen (HIT Shenzhen), studying computer vision, human behavior analysis and temporal action segmentation. Explore his papers, code and academic background.');
  const person = {
    '@type':'Person', '@id':siteURL+'#person', name:profile.name[lang], alternateName:profile.name[alternate],
    givenName:zh?'昊宇':'Haoyu', familyName:zh?'吉':'Ji', url:siteURL, image:siteURL+'assets/images/haoyu-ji.webp',
    jobTitle:profile.role[lang], knowsAbout:profile.interests[lang],
    affiliation:{'@type':'CollegeOrUniversity',name:profile.affiliation[lang],alternateName:profile.affiliation[alternate]},
    alumniOf:{'@type':'CollegeOrUniversity',name:profile.education[1].school[lang]},
    sameAs:[profile.orcid,profile.scholar,profile.dblp,profile.github,profile.openreview]
  };
  const site = {
    '@type':'WebSite','@id':siteURL+'#website',name:siteName,alternateName:['Haoyu Ji','吉昊宇'],
    url:siteURL,inLanguage:['zh-CN','en'],publisher:{'@id':person['@id']}
  };
  const pdf = paper?.links?.find(link => link.label === 'PDF')?.url;
  const entity = !paper ? person : {
    '@type':'ScholarlyArticle','@id':siteURL+'papers/'+paper.id+'/#article',
    name:paper.title,headline:paper.title,description,image, inLanguage:'en',
    author:authorList(paper).map(name=> isProfileAuthor(name) ?
      {...person,name,alternateName:profile.name.zh} : {'@type':'Person',name}),
    isPartOf:{'@type':'CreativeWork',name:paper.venue},
    ...(paper.status !== 'accepted' && {datePublished:String(paper.year)}),
    ...(paper.pages && {pagination:paper.pages}),
    ...(paper.doi && {identifier:{'@type':'PropertyValue',propertyID:'DOI',value:paper.doi}}),
    ...(pdf && {encoding:{'@type':'MediaObject',encodingFormat:'application/pdf',contentUrl:new URL(pdf,siteURL).href}}),
    ...(paper.url && {url:paper.url})
  };
  const page = {
    '@context':schema,'@type':paper?'WebPage':'ProfilePage','@id':url+'#page',url,
    name:title,description,inLanguage:language,isPartOf:site,mainEntity:entity
  };
  const verification = [['msvalidate.01', process.env.BING_SITE_VERIFICATION],
    ['google-site-verification',process.env.GOOGLE_SITE_VERIFICATION]]
    .filter(([,value])=>url===siteURL && value && /^[\w-]{8,160}$/.test(value))
    .map(([name,value])=>`<meta name="${name}" content="${html(value)}">`).join('\n');
  return `<title>${html(title)}</title>
<meta name="description" content="${html(description)}">
<meta name="author" content="${html(zh ? siteName : 'Haoyu Ji')}">
<meta name="theme-color" content="#101113">
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="zh-CN" href="${zh?url:twin}">
<link rel="alternate" hreflang="en" href="${zh?twin:url}">
<link rel="alternate" hreflang="x-default" href="${zh?url:twin}">
<meta property="og:site_name" content="${siteName}">
<meta property="og:type" content="${paper?'article':'profile'}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="${zh?'zh_CN':'en_US'}">
<meta property="og:locale:alternate" content="${zh?'en_US':'zh_CN'}">
<meta property="og:title" content="${html(title)}">
<meta property="og:description" content="${html(description)}">
<meta property="og:image" content="${html(image)}">
${verification}
<script type="application/ld+json">${JSON.stringify(page).replace(/</g,'\\u003c')}</script>`;
}
