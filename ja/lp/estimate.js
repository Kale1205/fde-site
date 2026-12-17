// One tax-inclusive menu for HTML generation, the live summary, print and the consultation draft.
export const base = 77000;
export const openings = [
  {label:'写真スライド', yen:0, note:'ご支給のメイン写真を3枚まで、順に表示します。'},
  {label:'ホイップ演出', yen:33000, note:'画面を流れるホイップの後ろから、メイン写真が現れます。'},
  {label:'3D開封モーション', yen:88000, note:'リボンがほどけて箱が開き、メイン画面が現れる約3〜5秒の映像です。既存の演出の色とロゴを調整します。'}
];
export const extras = {
  social:{label:'SNS広告画像', yen:5500, note:'1サイズ・1枚'},
  flyer:{label:'A4イベントチラシ', yen:16500, note:'片面PDF・印刷費別'},
  vertical:{label:'縦型広告動画', yen:22000, note:'6〜10秒・無音・1本'},
  products:{label:'商品・企画の追加', yen:5500, unit:'件', note:'1件につき画像1点とタップ説明2か所まで追加できます。'},
  revisions:{label:'軽微な修正の追加', yen:5500, unit:'回', note:'3回目以降の文字や画像の差し替え。構成や企画の変更は対象外です。'},
  install:{label:'既存HPへの設置・公開', yen:22000, note:'1サイトの既存1ページ内に1か所、公開1回。'}
};
export const presets = {
  basic:{}, installed:{install:1}, three:{opening:2}
};
export const initial = {opening:0,social:0,flyer:0,vertical:0,products:0,revisions:0,install:0};
export const yen = n => n.toLocaleString('ja-JP')+'円';
export const disclosure = '表示金額は税込の概算です。正式な金額と納期は、ご依頼内容を確認のうえお知らせします。';

// A fragment contains only the seven menu choices, never free text or a price.
// Version the choices so old links cannot silently become a different quote.
const keys = Object.keys(initial);
export const encode = options => 'v1-'+keys.map(key=>options[key]??0).join('');
export function decode(code) {
  if (typeof code!=='string'||!/^v1-[012][01][01][01][0-3][0-3][01]$/.test(code)) return null;
  return Object.fromEntries(keys.map((key,i)=>[key,Number(code[3+i])]));
}

export function estimate(options={}) {
  const state = {...initial,...options};
  for(const key of keys) {
    const max = key==='opening' ? openings.length-1 : extras[key].unit ? 3 : 1;
    if(!Number.isInteger(state[key])||state[key]<0||state[key]>max) throw new RangeError(key);
  }
  const intro = openings[state.opening];
  const lines = [['基本LP制作',base],[intro.label,intro.yen]];
  for(const [key,item] of Object.entries(extras)) {
    const quantity=state[key];
    if(quantity) lines.push([item.label+(item.unit?' × '+quantity+item.unit:''),quantity*item.yen]);
  }
  const total = lines.reduce((sum,[,amount])=>sum+amount,0);
  const duration = (state.opening===2?'14〜21日':'7〜14日') + (state.install?' ＋ 設置1〜3営業日':'');
  const method = state.install ? 'ファイルと手順書の納品 ＋ 既存HPへの設置・公開（要事前確認）' : '公開用ファイルと手順書を納品。お客様側で公開';
  const ads = ['social','flyer','vertical'].filter(k=>state[k]).map(k=>extras[k].label);
  const delivery=method+(ads.length?'。'+ads.join('・')+'も納品':'');
  const fallback=state.install?'設置できない場合は設置料を除き、ファイル納品で税込'+yen(total-extras.install.yen)+'です。':'';
  return {lines,total,duration,delivery,fallback,code:encode(state)};
}
export function draft(quote) {
  return ['イベント・広告用LP制作のご相談',...quote.lines.map(([label,fee])=>label+'　'+yen(fee)),
    '税込概算　'+yen(quote.total),'納期の目安　'+quote.duration,'納品方法　'+quote.delivery,
    quote.fallback,'素材がそろい制作を開始してからの目安です。お客様のご確認期間は含みません。',disclosure].filter(Boolean).join('\n');
}
