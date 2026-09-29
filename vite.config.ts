import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { BRAND_INFO, SOP_MODULES } from './src/data/sopData';

function escapeHtml(str: unknown): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function generatePrerenderHtml(): string {
  const breadcrumb = `
    <nav aria-label="breadcrumb" class="mb-6 text-sm text-gray-400">
      <a href="${escapeHtml(BRAND_INFO.siteUrl)}" class="hover:text-white underline">首頁</a> &rsaquo;
      <a href="${escapeHtml(BRAND_INFO.introUrl)}" class="hover:text-white underline">協會簡介</a> &rsaquo;
      <span class="text-gray-200">出團標準作業流程</span>
    </nav>
  `;

  const header = `
    <header class="mb-10">
      <h1 class="text-2xl sm:text-3xl font-bold text-white mb-4">${escapeHtml(BRAND_INFO.title)}</h1>
      <p class="text-base text-gray-300 leading-relaxed">${escapeHtml(BRAND_INFO.seoDescription)}</p>
    </header>
  `;

  const modulesHtml = SOP_MODULES.map((mod) => {
    const stagesHtml = mod.stages.map((stage) => {
      const stepsHtml = stage.standardFlow.map((step) => {
        const keyPointsHtml = step.keyPoints && step.keyPoints.length > 0
          ? `<ul class="list-disc list-inside text-xs sm:text-sm text-gray-400 space-y-1 my-2 ml-2">
              ${step.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join('')}
            </ul>`
          : '';
        const templateHtml = step.templateSnippet
          ? `<pre class="my-2 p-3 bg-[#0d0f0d] border border-[#2d3a2d] rounded-lg text-xs font-mono text-gray-300 whitespace-pre-wrap overflow-x-auto">${escapeHtml(step.templateSnippet)}</pre>`
          : '';

        return `
          <div class="mb-4">
            <h4 class="text-sm sm:text-base font-semibold text-[#7cae7a] mb-1">${escapeHtml(step.stepNumber)} ${escapeHtml(step.title)}</h4>
            <p class="text-xs sm:text-sm text-gray-300 leading-relaxed">${escapeHtml(step.description)}</p>
            ${keyPointsHtml}
            ${templateHtml}
          </div>
        `;
      }).join('');

      const leaderNotesHtml = stage.leaderNotes && stage.leaderNotes.length > 0
        ? `<div class="my-4 p-4 rounded-lg bg-[#0d0f0d] border border-[#2d3a2d]">
            <div class="text-xs font-bold text-[#f27d26] uppercase mb-2">領隊注意事項</div>
            ${stage.leaderNotes.map((note) => `
              <div class="mb-2 last:mb-0">
                <div class="text-xs font-semibold text-white">${escapeHtml(note.title)}</div>
                <div class="text-xs text-gray-300 mt-0.5">${escapeHtml(note.content)}</div>
              </div>
            `).join('')}
          </div>`
        : '';

      const checklistHtml = stage.checklist && stage.checklist.length > 0
        ? `<div class="my-4">
            <div class="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">領隊檢核項目</div>
            <ul class="space-y-1.5 text-xs sm:text-sm text-gray-300">
              ${stage.checklist.map((item) => `
                <li class="flex items-start gap-2">
                  <span class="text-[#7cae7a] font-bold">✓</span>
                  <div>
                    <span class="font-medium text-white">${escapeHtml(item.label)}</span>
                    ${item.detail ? `<span class="text-gray-400 ml-1.5">— ${escapeHtml(item.detail)}</span>` : ''}
                  </div>
                </li>
              `).join('')}
            </ul>
          </div>`
        : '';

      const practicalRefHtml = stage.practicalReference
        ? `<div class="my-4 p-4 rounded-lg bg-[#0d0f0d] border border-[#2d3a2d]">
            <div class="text-xs font-bold text-[#7cae7a] uppercase mb-1">${escapeHtml(stage.practicalReference.title)}</div>
            <p class="text-xs text-gray-300 mb-2">${escapeHtml(stage.practicalReference.description)}</p>
            ${stage.practicalReference.items && stage.practicalReference.items.length > 0
              ? `<ul class="list-disc list-inside text-xs text-gray-400 space-y-1 mb-2 ml-2">
                  ${stage.practicalReference.items.map((it) => `<li>${escapeHtml(it)}</li>`).join('')}
                </ul>`
              : ''}
            ${stage.practicalReference.sampleTemplate
              ? `<pre class="p-3 bg-[#141814] border border-[#2d3a2d] rounded text-xs font-mono text-gray-300 whitespace-pre-wrap overflow-x-auto">${escapeHtml(stage.practicalReference.sampleTemplate)}</pre>`
              : ''}
          </div>`
        : '';

      return `
        <article class="mb-8 p-6 bg-[#141814] rounded-xl border border-[#2d3a2d]">
          <h3 class="text-lg sm:text-xl font-bold text-white mb-2">階段 ${escapeHtml(stage.stageNumber)}｜${escapeHtml(stage.title)}</h3>
          <p class="text-sm text-[#f27d26] mb-3 leading-relaxed">${escapeHtml(stage.summary)}</p>
          <div class="text-xs sm:text-sm text-gray-300 mb-4 p-3 bg-[#0d0f0d] rounded-lg border border-[#2d3a2d]/60">
            <strong class="text-[#7cae7a]">核心目的：</strong>${escapeHtml(stage.corePurpose)}
          </div>
          ${stepsHtml}
          ${leaderNotesHtml}
          ${checklistHtml}
          ${practicalRefHtml}
        </article>
      `;
    }).join('');

    return `
      <section class="mb-12">
        <h2 class="text-xl sm:text-2xl font-bold text-[#7cae7a] mb-1">${escapeHtml(mod.moduleNumber)}｜${escapeHtml(mod.title)}</h2>
        <div class="text-xs sm:text-sm font-semibold text-gray-400 mb-2">${escapeHtml(mod.subtitle)}</div>
        <p class="text-sm text-gray-300 leading-relaxed mb-6">${escapeHtml(mod.description)}</p>
        ${stagesHtml}
      </section>
    `;
  }).join('');

  const footer = `
    <footer class="mt-12 pt-6 border-t border-[#2d3a2d] text-xs text-gray-400">
      <p>最後更新：<time datetime="${escapeHtml(BRAND_INFO.dateModified)}">${escapeHtml(BRAND_INFO.dateModified)}</time></p>
    </footer>
  `;

  return `
    <div class="max-w-4xl mx-auto px-4 py-8 text-slate-100 font-sans">
      ${breadcrumb}
      ${header}
      ${modulesHtml}
      ${footer}
    </div>
  `;
}

function generateJsonLdScript(): string {
  const org: Record<string, unknown> = {
    '@type': 'Organization',
    '@id': `${BRAND_INFO.siteUrl}#organization`,
    'name': BRAND_INFO.organization,
    'alternateName': BRAND_INFO.enName,
    'url': BRAND_INFO.siteUrl,
  };
  if (BRAND_INFO.logoUrl) {
    org.logo = BRAND_INFO.logoUrl;
  }

  const webSite = {
    '@type': 'WebSite',
    '@id': `${BRAND_INFO.siteUrl}#website`,
    'url': BRAND_INFO.siteUrl,
    'name': BRAND_INFO.organization,
    'inLanguage': 'zh-TW',
    'publisher': {
      '@id': `${BRAND_INFO.siteUrl}#organization`,
    },
  };

  const techArticle = {
    '@type': 'TechArticle',
    '@id': `${BRAND_INFO.pageUrl}#article`,
    'mainEntityOfPage': BRAND_INFO.pageUrl,
    'headline': BRAND_INFO.title,
    'description': BRAND_INFO.seoDescription,
    'inLanguage': 'zh-TW',
    'image': BRAND_INFO.ogImage,
    'datePublished': BRAND_INFO.datePublished,
    'dateModified': BRAND_INFO.dateModified,
    'author': {
      '@id': `${BRAND_INFO.siteUrl}#organization`,
    },
    'publisher': {
      '@id': `${BRAND_INFO.siteUrl}#organization`,
    },
    'isPartOf': {
      '@id': `${BRAND_INFO.siteUrl}#website`,
    },
    'articleSection': SOP_MODULES.map((m) => m.title),
    'about': '登山領隊出團標準作業流程',
  };

  const breadcrumb = {
    '@type': 'BreadcrumbList',
    '@id': `${BRAND_INFO.pageUrl}#breadcrumb`,
    'itemListElement': [
      {
        '@type': 'ListItem',
        'position': 1,
        'name': '首頁',
        'item': BRAND_INFO.siteUrl,
      },
      {
        '@type': 'ListItem',
        'position': 2,
        'name': '協會簡介',
        'item': BRAND_INFO.introUrl,
      },
      {
        '@type': 'ListItem',
        'position': 3,
        'name': '出團標準作業流程',
        'item': BRAND_INFO.pageUrl,
      },
    ],
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [org, webSite, techArticle, breadcrumb],
  };

  return `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`;
}

function seoPrerenderPlugin(): Plugin {
  return {
    name: 'vite-plugin-seo-prerender',
    apply: 'build',
    transformIndexHtml(html) {
      const jsonLdTag = generateJsonLdScript();
      const prerenderHtml = generatePrerenderHtml();

      return html
        .replace('<!-- SEO_JSONLD -->', jsonLdTag)
        .replace('<!-- SEO_PRERENDER -->', prerenderHtml);
    },
    generateBundle() {
      const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${BRAND_INFO.pageUrl}</loc>\n    <lastmod>${BRAND_INFO.dateModified}</lastmod>\n  </url>\n</urlset>\n`;

      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: sitemapXml,
      });
    },
  };
}

export default defineConfig(() => {
  return {
    base: '/chapter17/',
    build: {
      outDir: 'dist/chapter17',
    },
    plugins: [react(), tailwindcss(), seoPrerenderPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
