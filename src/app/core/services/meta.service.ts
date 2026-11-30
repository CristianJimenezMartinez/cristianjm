import { Injectable, inject } from '@angular/core';
import { Title, Meta } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';

@Injectable({
  providedIn: 'root'
})
export class MetaService {
  private title = inject(Title);
  private meta = inject(Meta);
  private document = inject(DOCUMENT);

  updateSeo(titleText: string, descriptionText: string, canonicalUrl?: string) {
    this.title.setTitle(titleText);
    this.meta.updateTag({ name: 'description', content: descriptionText });
    this.meta.updateTag({ property: 'og:title', content: titleText });
    this.meta.updateTag({ property: 'og:description', content: descriptionText });

    if (canonicalUrl) {
      const normalizedUrl = this.normalizeUrl(canonicalUrl);
      this.meta.updateTag({ property: 'og:url', content: normalizedUrl });
      this.setCanonicalUrl(normalizedUrl);
      this.updateBreadcrumbSchema(normalizedUrl);
    }
  }

  resetHomeCanonical() {
    const homeUrl = 'https://cristianjm.com/';
    this.meta.updateTag({ property: 'og:url', content: homeUrl });
    this.setCanonicalUrl(homeUrl);
    this.removeBreadcrumbSchema();
  }

  private removeBreadcrumbSchema() {
    const existing = this.document.querySelector('script[data-schema="breadcrumb"]');
    if (existing) {
      existing.remove();
    }
  }

  private updateBreadcrumbSchema(canonicalUrl: string) {
    const baseUrl = 'https://cristianjm.com';
    let pathname = '/';
    try {
      pathname = new URL(canonicalUrl).pathname;
    } catch {
      return;
    }

    const items: Array<{ '@type': string; position: number; name: string; item: string }> = [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Inicio',
        item: `${baseUrl}/`
      }
    ];

    if (pathname.startsWith('/proyectos/')) {
      const slug = pathname.replace('/proyectos/', '').replace(/\/$/, '');
      const projectName = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      items.push(
        { '@type': 'ListItem', position: 2, name: 'Proyectos', item: `${baseUrl}/#proyectos` },
        { '@type': 'ListItem', position: 3, name: projectName, item: canonicalUrl }
      );
    } else if (pathname.startsWith('/servicios/')) {
      const slug = pathname.replace('/servicios/', '').replace(/\/$/, '');
      const serviceName = slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
      items.push(
        { '@type': 'ListItem', position: 2, name: 'Servicios', item: `${baseUrl}/#servicios` },
        { '@type': 'ListItem', position: 3, name: serviceName, item: canonicalUrl }
      );
    } else if (pathname === '/sobre-mi/' || pathname === '/sobre-mi') {
      items.push({ '@type': 'ListItem', position: 2, name: 'Sobre Mí', item: canonicalUrl });
    }

    if (items.length <= 1) {
      this.removeBreadcrumbSchema();
      return;
    }

    let script = this.document.querySelector('script[data-schema="breadcrumb"]') as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.setAttribute('type', 'application/ld+json');
      script.setAttribute('data-schema', 'breadcrumb');
      this.document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items
      },
      null,
      2
    );
  }

  setCanonicalUrl(url: string) {
    const normalizedUrl = this.normalizeUrl(url);
    let link: HTMLLinkElement | null = this.document.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', normalizedUrl);
  }

  private normalizeUrl(url: string): string {
    if (!url) return url;
    // Normalize path to ensure canonical trailing slash on HTML pages
    if (!url.endsWith('/') && !url.includes('?') && !url.includes('#') && !/\.[a-z0-9]+$/i.test(url)) {
      return url + '/';
    }
    return url;
  }

  updateTags(tags: { title: string; description: string; keywords?: string; canonicalUrl?: string }) {
    this.updateSeo(tags.title, tags.description, tags.canonicalUrl);
    if (tags.keywords) {
      this.meta.updateTag({ name: 'keywords', content: tags.keywords });
    }
  }
}

