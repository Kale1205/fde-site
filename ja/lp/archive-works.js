// The portfolio and the repeating Archive use the same signed-off media.
// A poster is only the cover of its film. A new upload has no photo credit
// merely because it replaced an approved slot or has no associated campaign.
const photos = new Map([
  ['13', 'assets/archive/13/9187e0f65b282277d90e9b45e0098ef50172e4c20a6fbe05e220272f9d40a0d7.jpg'],
  ['18', 'assets/archive/18/1de3f465b01a7e8cdfa1a00fb3b8ddc68c2ec69f3616d45373e1b57e5f2868ed.jpg'],
  ['19', 'assets/archive/19/066da3768cd3344a7e41a2b69c1cb7112671f1d53c571ebc2ee70bdcbfbdab9b.jpg'],
]);
export function archiveWorks(manifest) {
  const works = {};
  for (const [id,entry] of Object.entries(manifest?.archive || {})) {
    if (entry.caseId !== null) continue;
    if (entry.video && entry.poster) {
      const {title,alt,video,poster}=entry;
      works[id]={caseId:null,title,alt,video,poster};
    } else if (!entry.video && entry.photo && photos.get(id) === entry.photo) {
      const {title,alt,photo}=entry;
      works[id]={caseId:null,title,alt,photo};
    }
  }
  return works;
}
