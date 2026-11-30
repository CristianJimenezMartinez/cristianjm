import { DefaultUrlSerializer, UrlTree } from '@angular/router';

/**
 * Preserves canonical trailing slashes on all serialized internal HTML routes
 * (e.g. /proyectos/bentian-erp-bridge/, /servicios/integracion-erp-factusol/, /sobre-mi/).
 * Prevents Angular RouterLink and client hydration from stripping trailing slashes,
 * eliminating 308 crawl redirects on Cloudflare Pages static directory serving.
 */
export class TrailingSlashUrlSerializer extends DefaultUrlSerializer {
  override serialize(tree: UrlTree): string {
    const serialized = super.serialize(tree);
    const match = /^([^?#]*)(.*)$/.exec(serialized);
    if (!match) {
      return serialized;
    }

    const [, pathname, suffix] = match;
    if (
      !pathname ||
      pathname === '/' ||
      pathname.endsWith('/') ||
      /\.[a-z0-9]+$/i.test(pathname)
    ) {
      return serialized;
    }

    return `${pathname}/${suffix}`;
  }
}
