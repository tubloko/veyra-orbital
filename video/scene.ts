import type { Page } from '@playwright/test';
import type { Captions } from './overlay';
import type { Pointer } from './motion';
import type { ThemeColors } from './theme';

export type Scene = {
  page: Page;
  captions: Captions;
  pointer: Pointer;
  siteUrl: string;
  stageUrl: string;
  colors: ThemeColors;
};
