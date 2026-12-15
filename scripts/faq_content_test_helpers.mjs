// Historical copy migrations stay pinned; current editable FAQs use schema/render tests.
import {execFileSync} from 'node:child_process';
import {renderStaticFaq} from './multilingual_content_copy.mjs';

const root=new URL('../',import.meta.url);
const approvedFaqRef='4bad916972e570beb2e3e60af22cf461cba43924';
export function readFaqMigrationFixture(file){
 if(!['content/faq-content.json','content/faq-policy-additions.json'].includes(file))throw Error('Not a FAQ migration fixture');
 return execFileSync('git',['show',`${approvedFaqRef}:${file}`],{cwd:root,encoding:'utf8'});
}
export function renderCurrentFaqFixture(file,source){
 return /^(?:ja\/|zh\/)?contact\.html$/.test(file)?renderStaticFaq(source):source;
}

// The entity key, its category and all other labels stay fixed.
export const licenseeLabels = {ja:'契約者・端末', en:'License holders & devices', 'zh-CN':'签约方及设备'};

// Keep historical business-use limits pinned while allowing individual license holders.
const licenseeCopy = {
  "license-devices": [
    ["LicenseとLicense Plusは契約した1法人の内部業務向けです。", "LicenseとLicense Plusは、法人・個人を問わず、契約者自身の業務向けです。"],
    ["the licensed legal entity’s internal business use", "the individual or organization’s own business use"],
    ["签约法人的内部业务", "签约方（个人或法人）自身的业务"],
  ],
  "license-backup": [
    ["契約した法人が社内利用を", "契約者が自身の業務での利用を"],
    ["the licensed entity’s internal use", "the license holder’s own business use"],
    ["签约法人可创建维持内部使用", "签约方可创建维持自身业务使用"],
  ],
  "license-branches": [
    ["契約法人内での社内利用を予定しています。", "法人契約では、契約した法人内での利用を予定しています。"],
    ["Internal use by the licensed legal entity is planned.", "For corporate contracts, use within the contracting organization is planned."],
    ["计划允许签约法人内部使用。", "法人签约时，计划允许在该法人内部使用。"],
  ],
  "no-resale": [
    ["契約法人の社内利用", "契約者自身の業務での利用"],
    ["the licensed legal entity’s internal operations", "the license holder’s own operations"],
    ["签约法人的内部业务", "签约方自身的业务"],
  ],
  "no-transfer": [
    ["契約法人に", "契約者に"],
    ["the licensed legal entity", "the license holder"],
    ["签约法人", "签约方"],
  ],
  "no-sublicense": [
    ["契約企業が", "契約者が"],
    ["the licensed company", "the license holder"],
    ["签约企业", "签约方"],
  ],
  "internal-use-own-business": [
    ["IMSを社内の在庫管理などに使い、自社の", "IMSを自身の業務での在庫管理などに使い、"],
  ],
  "no-false-authorship": [
    ["the licensed company", "the license holder"],
    ["签约企业", "签约方"],
  ],
};
export function withLicenseeCopy(id, text) {
  for (const [previous, current] of licenseeCopy[id] ?? []) text = text.replace(previous, current);
  return text;
}
