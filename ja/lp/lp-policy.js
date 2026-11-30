// Opening the calendar date never connects an unfinished service.
export const LP_ACCEPTANCE_START='2026-12-01T00:00:00+09:00';
export const LP_FEATURES=Object.freeze({quoteSubmission:false,statistics:false,payments:false,formalEstimate:false});
export const LP_RECEPTION_NOTICE='正規見積の受付は準備中です。制作例と12問の参考診断をご覧いただけます。';
export function canAcceptLpRequests(now=new Date()){
 const time=new Date(now).getTime();
 return Number.isFinite(time)&&time>=Date.parse(LP_ACCEPTANCE_START)&&LP_FEATURES.quoteSubmission&&LP_FEATURES.formalEstimate;
}
