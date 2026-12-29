const a=require('assert'),L=require('./lib.js');
a.equal(L.parseICS('BEGIN:VEVENT\nSUMMARY:Aflevering: Fysik\nDTSTART:20270112T100000\nEND:VEVENT')[0].type,'deadline');
a.equal(L.parseSchoolCSV('titel;dato\nMat;12/01/2027')[0].date,'2027-01-12');
a.equal(L.parseGarminCSV('Activity Type,Date,Distance,Time\nCycling,2027-01-02 10:00:00,"1,234.5",01:00:00')[0].km,1234.5);
a.equal(L.parseTrack('<trkpt lat="55" lon="12"><time>2027-01-02T10:00:00Z</time></trkpt><trkpt lat="55.01" lon="12"><time>2027-01-02T10:10:00Z</time></trkpt>')[0].min,10);
a(!L.plan([], {cleared:false,sessions:3,minutes:30},'2026-12-29').some(x=>x.type==='activity'));
console.log('Alle tests bestået');
