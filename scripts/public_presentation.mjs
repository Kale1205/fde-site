import {withJapaneseImsSearchPresentation} from './jp_search_presentation.mjs';
import {withLpDestination} from './lp_navigation.mjs';
import {withPageLoading} from './page_loading_template.mjs';
import {withCampaignPrices} from './campaign_prices.mjs';
import {withSiteChrome} from './site_chrome.mjs';
import {renderBookNews} from './build_book_news.mjs';
import {renderStaticFaq} from './multilingual_content_copy.mjs';
export function pathFor(source,name){return (source.includes('<html lang="ja"')?'ja/':source.includes('<html lang="zh-CN"')?'zh/':'')+name;}
const reviewedNews=(file,source)=>/^(?:(?:ja|zh)\/)?news\.html$/.test(file)&&source.includes('book-news')?renderBookNews(source):/^(?:(?:ja|zh)\/)?contact\.html$/.test(file)?renderStaticFaq(source):source;
export const withPublicPresentation=(file,source)=>withJapaneseImsSearchPresentation(file,withLpDestination(file,withPageLoading(file,withSiteChrome(file,withCampaignPrices(file,reviewedNews(file,source))))));
