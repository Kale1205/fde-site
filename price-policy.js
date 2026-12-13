// Pre-release website pricing. Only License Plus has a one-time launch offer.
const offer = {durationMonths:6, actualLaunchDate:null, startDate:null, endDate:null};
export const JPY_CAMPAIGN = Object.freeze({
  currency:'JPY', taxIncluded:true,
  license:{monthly:4900, freeMonths:1},
  plus:{...offer, standard:149800, launch:99800},
});
export const USD_CAMPAIGN = Object.freeze({
  currency:'USD', taxIncluded:null,
  license:{monthly:31, freeMonths:1},
  plus:{...offer, standard:1043, launch:699},
});
export const priceBook = locale => locale === 'ja' ? JPY_CAMPAIGN : USD_CAMPAIGN;
export const money = (number,locale,{word=false}={}) => locale === 'ja' && word
  ? number.toLocaleString('en-US') + '円'
  : (locale === 'ja' ? '¥' : '$') + number.toLocaleString('en-US');

export const subscriptionCopy = {
  ja: {
    free:'初月無料', from:'2か月目から', unit:'/月（税込）',
    access:'月額料金にIMSの利用料とUpdatesが含まれます。契約期間が終了すると、IMS Licenseの利用と更新の提供も終了します。',
  },
  en: {
    free:'First month free', from:'From month 2', unit:'/month',
    access:'The monthly fee covers IMS access and Updates. Both end when your License subscription expires.',
  },
  zh: {
    free:'首月免费', from:'第2个月起', unit:'/月',
    access:'月费包含 IMS 使用权和 Updates 更新服务。订阅期满后，IMS License 使用权和更新服务同时终止。',
  },
};
for (const [locale,copy] of Object.entries(subscriptionCopy)) {
  copy.rate = money(priceBook(locale).license.monthly,locale) + copy.unit;
}
export const campaignCopy = {
  ja: {
    launch:'発売記念', off:'約33% OFF', standard:'通常予定価格', tax:'税込',
    duration:'発売から6か月間・キャンペーン予定価格',
    terms:'表示価格は日本円・税込の予定価格です。発売記念価格はLicense Plusのみ、発売から6か月間適用する予定です。通常予定価格はキャンペーン終了後の予定価格です。実際の発売日とキャンペーン期間は未確定です。販売開始前のため、購入受付はまだ行っていません。',
  },
  en: {
    launch:'Launch offer', off:'About 33% OFF', standard:'Planned standard price', tax:'tax status pending',
    duration:'Planned launch price · first 6 months after launch',
    terms:'All prices are planned in USD. The launch offer applies only to License Plus for the first six months after launch. The standard price is planned for after the offer ends. Launch dates and tax treatment are not yet confirmed. Purchasing is not available.',
  },
  zh: {
    launch:'上市优惠', off:'约33% OFF', standard:'计划常规价格', tax:'税务处理未定',
    duration:'上市后前6个月・计划优惠价格',
    terms:'以上均为美元计划价格。上市优惠仅适用于 License Plus，计划在上市后前6个月内提供。常规价格为优惠结束后的计划价格。实际上市日期、优惠时间和税务处理尚未确定，目前不能购买。',
  },
};
export const isPriceHistory = item => item?.id === 'ims-license-updates-policy-20260819';
export function currentPriceNotice(locale) {
  const {free,from,rate} = subscriptionCopy[locale];
  const {plus} = priceBook(locale);
  const standard = money(plus.standard, locale), launch = money(plus.launch, locale);
  return `IMS License · ${free} · ${from} ${rate}. License Plus · ${standard} → ${launch}. ${campaignCopy[locale].terms}`;
}
