// Names the prerendered files, shared by the build that writes them and the middleware that serves them
// With its extension because the Vite config imports this file, and Node, which
// Vite will load its config with, does not guess extensions.
import { HOME_PAGE_PATH } from "./pagePaths.ts";

export const PRERENDERED_PAGES_ASSETS = "prerendered-pages";
export const PRERENDER_HEADER = "x-nitro-prerender";

const HOME_PAGE_FILE = "index.html";
const PAGE_FILE_EXTENSION = ".html";

export const toPrerenderedPageFile = (path: string) =>
  path === HOME_PAGE_PATH
    ? HOME_PAGE_FILE
    : `${path.slice(1)}${PAGE_FILE_EXTENSION}`;
