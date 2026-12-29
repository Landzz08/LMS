// Orbit IPAS • Pasang pada spreadsheet kosong khusus kelas.
// Jalankan siapkan() di editor. Jangan bagikan akses editor atau kunci kepada siswa.
function siapkan() {
  const p = PropertiesService.getScriptProperties();
  const secret = p.getProperty("SECRET") || Utilities.getUuid() + Utilities.getUuid();
  p.setProperties({SECRET:secret, ID:SpreadsheetApp.getActiveSpreadsheet().getId()});
  console.log(secret);
}
function doPost(e) {
  const output = ok => ContentService.createTextOutput(JSON.stringify({ok:ok})).setMimeType(ContentService.MimeType.JSON);
  const p = PropertiesService.getScriptProperties();
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    if (!data.secret || data.secret !== p.getProperty("SECRET")) return output(false);
    lock.waitLock(13000);
    const ss = SpreadsheetApp.openById(p.getProperty("ID"));
    const get = name => ss.getSheetByName(name) || ss.insertSheet(name);
    const write = (tab,start,rows) => {
      if (!rows.length) return;
      const width = rows[0].length;
      if (tab.getMaxColumns()<width) tab.insertColumnsAfter(tab.getMaxColumns(),width-tab.getMaxColumns());
      if (tab.getMaxRows()<start+rows.length-1) tab.insertRowsAfter(tab.getMaxRows(),rows.length);
      const safe = rows.map(r=>r.map(x=>typeof x==="string" && /^\s*[=+@-]/.test(x)?"'"+x:x));
      tab.getRange(start,1,rows.length,width).setValues(safe);
      if(start===1) {
        tab.setFrozenRows(1);
        tab.getRange(1,1,1,width).setBackground("#5143bf").setFontColor("white").setFontWeight("bold");
      }
    };
    const history=get("Aktivitas");
    if(!history.getLastRow()) write(history,1,[["ID kejadian","ID pengguna","Waktu UTC","Jenis","Detail JSON"]]);
    const ids = new Set(history.getRange(1,1,history.getLastRow(),1).getValues().flat());
    write(history,history.getLastRow()+1,data.events.filter(a=>!ids.has(a[0])));
    if (data.version >= Number(p.getProperty("VERSION")||0)) {
      const recap=get("Rekap");
      write(recap,1,[data.columns].concat(data.rows));
      SpreadsheetApp.flush();
      p.setProperty("VERSION",String(data.version));
    }
    return output(true);
  } catch(err) {
    console.error(err.message);
    return output(false);
  } finally {
    if(lock.hasLock()){SpreadsheetApp.flush();lock.releaseLock();}
  }
}
