import { RenderMode, ServerRoute } from '@angular/ssr';
// Browser-local demo data is rendered on the client; keep the SSR scaffold without reading storage on the server.
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Client }];
