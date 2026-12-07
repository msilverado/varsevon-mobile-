import type { ArticleSummary } from './lib/articles';

export type HomeStackParams = { HomeMain: undefined };
export type ArticlesStackParams = { ArticleList: { category?: string; q?: string } | undefined; Article: { article: ArticleSummary } };
export type MoreStackParams = { MoreMain: undefined; Lab: undefined; Survey: undefined; Settings: undefined; Web: { url: string; title: string } };
export type TabParams = {
  HomeTab: undefined;
  ArticlesTab: { screen?: 'ArticleList'; params?: { category?: string; q?: string } } | undefined;
  FirstCarTab: undefined;
  GameTab: undefined;
  MoreTab: { screen?: keyof MoreStackParams } | undefined;
};
