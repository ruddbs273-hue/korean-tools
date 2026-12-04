/* Korean Revised Romanization (Ministry of Culture notice 2000-8) - rule-based converter.
   Runs fully in the browser. No dictionary, no network, no storage. */
(function (root) {
  'use strict';
  var INI = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  var MED = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ'];
  var FIN = ['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  var ONSET_ROM = {'ㄱ':'g','ㄲ':'kk','ㄴ':'n','ㄷ':'d','ㄸ':'tt','ㄹ':'r','ㅁ':'m','ㅂ':'b','ㅃ':'pp','ㅅ':'s','ㅆ':'ss','ㅇ':'','ㅈ':'j','ㅉ':'jj','ㅊ':'ch','ㅋ':'k','ㅌ':'t','ㅍ':'p','ㅎ':'h'};
  var CODA_ROM = {'':'','ㄱ':'k','ㄴ':'n','ㄷ':'t','ㄹ':'l','ㅁ':'m','ㅂ':'p','ㅇ':'ng'};
  var MED_ROM = {'ㅏ':'a','ㅐ':'ae','ㅑ':'ya','ㅒ':'yae','ㅓ':'eo','ㅔ':'e','ㅕ':'yeo','ㅖ':'ye','ㅗ':'o','ㅘ':'wa','ㅙ':'wae','ㅚ':'oe','ㅛ':'yo','ㅜ':'u','ㅝ':'wo','ㅞ':'we','ㅟ':'wi','ㅠ':'yu','ㅡ':'eu','ㅢ':'ui','ㅣ':'i'};
  // cluster -> [first, second]
  var CLUSTER = {'ㄳ':['ㄱ','ㅅ'],'ㄵ':['ㄴ','ㅈ'],'ㄶ':['ㄴ','ㅎ'],'ㄺ':['ㄹ','ㄱ'],'ㄻ':['ㄹ','ㅁ'],'ㄼ':['ㄹ','ㅂ'],'ㄽ':['ㄹ','ㅅ'],'ㄾ':['ㄹ','ㅌ'],'ㄿ':['ㄹ','ㅍ'],'ㅀ':['ㄹ','ㅎ'],'ㅄ':['ㅂ','ㅅ']};
  // single final -> representative sound at end of syllable
  var NEUTRAL = {'ㄱ':'ㄱ','ㄲ':'ㄱ','ㅋ':'ㄱ','ㄴ':'ㄴ','ㄷ':'ㄷ','ㅅ':'ㄷ','ㅆ':'ㄷ','ㅈ':'ㄷ','ㅊ':'ㄷ','ㅌ':'ㄷ','ㅎ':'ㄷ','ㄹ':'ㄹ','ㅁ':'ㅁ','ㅂ':'ㅂ','ㅍ':'ㅂ','ㅇ':'ㅇ'};
  var CLUSTER_CODA = {'ㄳ':'ㄱ','ㄵ':'ㄴ','ㄶ':'ㄴ','ㄺ':'ㄱ','ㄻ':'ㅁ','ㄼ':'ㄹ','ㄽ':'ㄹ','ㄾ':'ㄹ','ㄿ':'ㅂ','ㅀ':'ㄹ','ㅄ':'ㅂ'};
  var ASPIRATE = {'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅈ':'ㅊ','ㅂ':'ㅍ'};
  var NASAL = {'ㄱ':'ㅇ','ㄷ':'ㄴ','ㅂ':'ㅁ'};

  // A few Sino-Korean compounds pronounced n+n instead of l+l (small, hand-made list; not a dictionary)
  var NN_PAIRS = ['문로', '견란', '산량', '단력', '권력'];

  function decompose(ch) {
    var c = ch.charCodeAt(0) - 0xAC00;
    return { i: INI[Math.floor(c / 588)], m: MED[Math.floor((c % 588) / 28)], f: FIN[c % 28], l: false };
  }

  function convertRun(run, opts) {
    var s = [], k;
    for (k = 0; k < run.length; k++) s.push(decompose(run[k]));
    for (k = 0; k < s.length; k++) {
      var cur = s[k], nxt = s[k + 1], f = cur.f, coda = '';
      if (f === '') { cur.coda = ''; continue; }
      var cl = CLUSTER[f] || null;
      if (!nxt) {
        coda = cl ? CLUSTER_CODA[f] : NEUTRAL[f];
      } else if (nxt.i === 'ㅇ') {
        // liaison: the final sound moves to the next syllable
        if (f === 'ㅇ') { coda = 'ㅇ'; }
        else {
          var moved, rest;
          if (cl) { rest = cl[0]; moved = cl[1]; } else { rest = ''; moved = f; }
          if (moved === 'ㅎ') moved = '';
          if ((moved === 'ㄷ' || moved === 'ㅌ') && nxt.m === 'ㅣ') moved = (moved === 'ㄷ') ? 'ㅈ' : 'ㅊ';
          if (moved !== '') { nxt.i = moved; nxt.liaised = true; }
          coda = rest ? NEUTRAL[rest] : '';
        }
      } else {
        var on = nxt.i;
        var hasH = (f === 'ㅎ' || f === 'ㄶ' || f === 'ㅀ');
        coda = cl ? CLUSTER_CODA[f] : NEUTRAL[f];
        if (f === 'ㄺ' && on === 'ㄱ') coda = 'ㄹ';
        if ((f === 'ㄷ' || f === 'ㅌ' || f === 'ㅈ' || f === 'ㅊ') && on === 'ㅎ' && nxt.m === 'ㅣ') {
          coda = ''; nxt.i = 'ㅊ';           // e.g. 맞히다 machida, 닫히다 dachida
        } else if (hasH && ASPIRATE[on]) {
          nxt.i = ASPIRATE[on];             // e.g. 좋고 joko, 낳지 nachi
          if (f === 'ㅎ') coda = '';
        } else if (hasH && (on === 'ㅅ' || on === 'ㅆ')) {
          if (f === 'ㅎ') coda = '';
        }
        if (nxt.i === 'ㄴ' || nxt.i === 'ㅁ') {
          if (NASAL[coda]) coda = NASAL[coda];
          else if (coda === 'ㄹ' && nxt.i === 'ㄴ') { nxt.i = 'ㄹ'; nxt.l = true; }
        } else if (nxt.i === 'ㄹ') {
          if (NASAL[coda]) { coda = NASAL[coda]; nxt.i = 'ㄴ'; }   // 독립 dongnip, 십리 simni
          else if (coda === 'ㅁ' || coda === 'ㅇ') nxt.i = 'ㄴ';    // 담력 damnyeok, 강릉 Gangneung
          else if (coda === 'ㄴ' && NN_PAIRS.indexOf(run[k] + run[k + 1]) >= 0) nxt.i = 'ㄴ'; // 신문로 Sinmunno
          else if (coda === 'ㄴ') { coda = 'ㄹ'; nxt.l = true; }    // 신라 Silla
          else if (coda === 'ㄹ') nxt.l = true;                     // talk: 울릉 Ulleung
        }
      }
      cur.coda = coda;
    }
    var out = [];
    for (k = 0; k < s.length; k++) {
      var y = s[k], onset = (y.i === 'ㄹ' && y.l) ? 'l' : ONSET_ROM[y.i];
      var rom = onset + MED_ROM[y.m] + (CODA_ROM[y.coda || ''] || '');
      if (opts.hyphen && k > 0 && onset === '') rom = '-' + rom;
      out.push(rom);
    }
    var res = out.join('');
    if (opts.capitalize) res = res.charAt(0).toUpperCase() + res.slice(1);
    return res;
  }

  function romanize(text, opts) {
    opts = opts || {};
    return String(text).replace(/[\uAC00-\uD7A3]+/g, function (run) { return convertRun(run, opts); });
  }

  var api = { romanize: romanize };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KoreanRomanizer = api;
})(typeof window !== 'undefined' ? window : this);
