/* Korean number reader: Sino-Korean and native Korean numbers, counters, prices, dates, times, digit strings.
   Runs fully in the browser. No dictionary, no network, no storage.
   Romanization uses romanize.js (Revised Romanization, MCST notice 2000-8). */
(function (root) {
  'use strict';
  var Rom = (typeof module !== 'undefined' && module.exports) ? require('./romanize.js') : root.KoreanRomanizer;

  var SD = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  var BIG = ['', '만', '억', '조', '경'];
  var NT = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  var NO = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  var NOC = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  var MAXDIGITS = 20;

  function fail(code, msg) { var e = new Error(msg); e.code = code; throw e; }

  function cleanDigits(input) {
    var s = String(input == null ? '' : input).replace(/[\s,_]/g, '');
    if (s === '') fail('EMPTY', 'Type a number.');
    if (!/^[0-9]+$/.test(s)) fail('NOTNUM', 'Use digits 0-9 only (whole numbers).');
    s = s.replace(/^0+(?=\d)/, '');
    if (s.length > MAXDIGITS) fail('TOOBIG', 'Numbers up to 20 digits are supported.');
    return s;
  }

  function group4(g) {
    g = ('0000' + g).slice(-4);
    var units = ['천', '백', '십', ''], out = '';
    for (var i = 0; i < 4; i++) {
      var d = +g.charAt(i);
      if (!d) continue;
      if (d === 1 && i < 3) out += units[i]; else out += SD[d] + units[i];
    }
    return out;
  }

  // returns array of group words, e.g. 10001 -> ['만', '일']
  function sinoGroups(s) {
    if (/^0+$/.test(s)) return ['영'];
    var groups = [], i = s.length, k = 0;
    while (i > 0) { groups.unshift(s.slice(Math.max(0, i - 4), i)); i -= 4; }
    var res = [];
    for (var j = 0; j < groups.length; j++) {
      var unit = BIG[groups.length - 1 - j], g = groups[j];
      if (/^0+$/.test(g)) continue;
      var v = +g;
      if (unit === '만' && v === 1) res.push('만'); else res.push(group4(g) + unit);
    }
    return res;
  }

  function nativeStandalone(n) { return NT[Math.floor(n / 10)] + NO[n % 10]; }
  function nativeAdnominal(n) {
    var t = Math.floor(n / 10), o = n % 10;
    if (n === 20) return '스무';
    return NT[t] + NOC[o];
  }

  // Sound change used in speech: 십/백/천/만 + 육 is pronounced with an inserted n (십육 = [심뉵]).
  // Native tens + 여섯/여덟/일곱 also get an inserted n/l sound (열여섯 = [열려섣], 서른여섯 = [서른녀섣]).
  var NINS = { '여섯': ['려섯', '녀섯'], '여덟': ['려덟', '녀덟'], '일곱': ['릴곱', '닐곱'] };
  function pronounce(seg) {
    return seg.replace(/([십백천만])육/g, '$1뉵')
      .replace(/(열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(여섯|여덟|일곱)/g, function (m, t, o) {
        return t + NINS[o][(t === '열' || t === '스물') ? 0 : 1];
      });
  }
  function romSegs(segs) { return segs.map(function (s) { return Rom.romanize(pronounce(s)); }).join(' '); }

  // ---- Number ----
  function readNumber(input) {
    var s = cleanDigits(input), g = sinoGroups(s);
    var out = { digits: s, sino: { hangul: g.join(' '), rom: romSegs(g) }, native: null };
    var n = s.length <= 2 ? +s : 100;
    if (n >= 1 && n <= 99) {
      var st = nativeStandalone(n), ad = nativeAdnominal(n);
      out.native = { hangul: st, rom: romSegs([st]), beforeCounter: ad, beforeCounterRom: romSegs([ad]) };
    }
    return out;
  }

  // ---- Counters ----
  var COUNTERS = [
    { k: '개', sys: 'native', en: 'things, items' },
    { k: '명', sys: 'native', en: 'people (polite/formal)' },
    { k: '사람', sys: 'native', en: 'people (everyday)' },
    { k: '살', sys: 'native', en: 'age (years old)' },
    { k: '마리', sys: 'native', en: 'animals' },
    { k: '병', sys: 'native', en: 'bottles' },
    { k: '잔', sys: 'native', en: 'cups, glasses' },
    { k: '그릇', sys: 'native', en: 'bowls (of rice, soup)' },
    { k: '권', sys: 'native', en: 'books' },
    { k: '장', sys: 'native', en: 'sheets, tickets, cards' },
    { k: '대', sys: 'native', en: 'cars, machines' },
    { k: '켤레', sys: 'native', en: 'pairs of shoes or socks' },
    { k: '번', sys: 'native', en: 'times (once, twice)', id: '번-times' },
    { k: '시간', sys: 'native', en: 'hours (duration)' },
    { k: '달', sys: 'native', en: 'months (duration, e.g. one month)' },
    { k: '원', sys: 'sino', en: 'won (money)' },
    { k: '달러', sys: 'sino', en: 'dollars' },
    { k: '층', sys: 'sino', en: 'floor' },
    { k: '호', sys: 'sino', en: 'room or number' },
    { k: '번', sys: 'sino', en: 'number (No. 3 exit, bus 7)', id: '번-no' },
    { k: '분', sys: 'sino', en: 'minutes' },
    { k: '초', sys: 'sino', en: 'seconds' },
    { k: '일', sys: 'sino', en: 'days (date or duration)' },
    { k: '박', sys: 'sino', en: 'nights of a stay (2 nights)' },
    { k: '주', sys: 'sino', en: 'weeks' },
    { k: '개월', sys: 'sino', en: 'months (duration)' },
    { k: '월', sys: 'sino', en: 'month of the year (1-12)' },
    { k: '년', sys: 'sino', en: 'years' },
    { k: '세', sys: 'sino', en: 'age (formal)' },
    { k: '학년', sys: 'sino', en: 'school year' },
    { k: '인분', sys: 'sino', en: 'servings (restaurant)' },
    { k: '퍼센트', sys: 'sino', en: 'percent' }
  ];
  function counterId(c) { return c.id || c.k; }
  function findCounter(id) {
    for (var i = 0; i < COUNTERS.length; i++) if (counterId(COUNTERS[i]) === id) return COUNTERS[i];
    fail('NOCOUNTER', 'Unknown counter.');
  }

  function counter(input, id) {
    var s = cleanDigits(input), c = findCounter(id), note = '';
    var isSmall = s.length <= 2, n = +s;
    var segs, words, system = c.sys;
    if (c.k === '월') {
      if (!(n >= 1 && n <= 12)) fail('RANGE', 'Months are 1 to 12.');
      var m = monthWord(n);
      return { hangul: m, rom: Rom.romanize(m), system: 'sino', note: (n === 6 || n === 10) ? 'Irregular: 6 is 유 and 10 is 시 in month names.' : '' };
    }
    if (system === 'native') {
      if (n === 0 || !isSmall) {
        system = 'sino';
        note = n === 0 ? 'Zero has no native form, so the Sino-Korean 영 is used.' : 'Native numbers are normally used only up to 99, so 100 and above use Sino-Korean numbers.';
      }
    }
    if (system === 'native') {
      var w = nativeAdnominal(n);
      words = [w]; segs = [w + c.k];
      note = (n === 20 ? '20 becomes 스무 before a counter (스물 on its own). ' : '') + ((n % 10 >= 1 && n % 10 <= 4) ? '1, 2, 3, 4 become 한, 두, 세, 네 before a counter. ' : '');
      note = note.trim();
    } else {
      words = sinoGroups(s);
      segs = words.slice(); segs[segs.length - 1] += c.k;
    }
    return { hangul: words.join(' ') + ' ' + c.k, rom: romSegs(segs), system: system, note: note };
  }

  // ---- Price ----
  function price(input) {
    var s = cleanDigits(input), g = sinoGroups(s), segs = g.slice();
    segs[segs.length - 1] += '원';
    return { hangul: g.join(' ') + ' 원', rom: romSegs(segs) };
  }

  // ---- Date ----
  function monthWord(m) { return m === 6 ? '유월' : (m === 10 ? '시월' : sinoGroups(String(m)).join('') + '월'); }
  var NATIVE_DAYS = [null, '하루', '이틀', '사흘', '나흘', '닷새', '엿새', '이레', '여드레', '아흐레', '열흘'];
  var WEEKDAYS = [
    { ko: '일요일', en: 'Sunday' }, { ko: '월요일', en: 'Monday' }, { ko: '화요일', en: 'Tuesday' },
    { ko: '수요일', en: 'Wednesday' }, { ko: '목요일', en: 'Thursday' }, { ko: '금요일', en: 'Friday' }, { ko: '토요일', en: 'Saturday' }
  ];
  function isLeap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function daysIn(y, m) { return [31, isLeap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function intIn(v, name, lo, hi) {
    var s = String(v == null ? '' : v).trim();
    if (!/^[0-9]+$/.test(s)) fail('NOTNUM', name + ': use whole numbers.');
    var n = +s;
    if (n < lo || n > hi) fail('RANGE', name + ' must be between ' + lo + ' and ' + hi + '.');
    return n;
  }
  function date(y, m, d, opts) {
    opts = opts || {};
    var hasYear = !(y === '' || y == null);
    var yy = hasYear ? intIn(y, 'Year', 1, 9999) : null;
    var mm = intIn(m, 'Month', 1, 12);
    var dd = intIn(d, 'Day', 1, 31);
    if (dd > daysIn(hasYear ? yy : 2000, mm)) fail('RANGE', 'That month does not have ' + dd + ' days' + (hasYear ? ' in ' + yy : '') + '.');
    var words = [], segs = [];
    if (hasYear) { var ys = sinoGroups(String(yy)).join(''); words.push(ys + ' 년'); segs.push(ys + '년'); }
    var ms = monthWord(mm);
    if (mm === 6 || mm === 10) { words.push(ms); } else { words.push(sinoGroups(String(mm)).join('') + ' 월'); }
    segs.push(ms);
    var ds = sinoGroups(String(dd)).join('');
    words.push(ds + ' 일'); segs.push(ds + '일');
    var res = { hangul: words.join(' '), rom: romSegs(segs), weekday: null, nativeDay: null };
    if (hasYear) {
      var dt = new Date(0); dt.setUTCFullYear(yy, mm - 1, dd);
      var wd = WEEKDAYS[dt.getUTCDay()];
      res.weekday = { ko: wd.ko, rom: Rom.romanize(wd.ko), en: wd.en };
    }
    if (dd >= 1 && dd <= 10) res.nativeDay = { hangul: NATIVE_DAYS[dd], rom: Rom.romanize(NATIVE_DAYS[dd]) };
    return res;
  }

  // ---- Time ----
  function time(h, m) {
    var hh = intIn(h, 'Hour', 0, 23), mi = intIn(m == null || m === '' ? '0' : m, 'Minute', 0, 59);
    var h12 = hh % 12 === 0 ? 12 : hh % 12;
    var ap = hh < 12 ? '오전' : '오후';
    var hourW = nativeAdnominal(h12);
    var minW = mi ? sinoGroups(String(mi)).join('') : '';
    var words = [ap, hourW + ' 시'], segs = [ap, hourW + '시'];
    if (mi) { words.push(minW + ' 분'); segs.push(minW + '분'); }
    var res = { hangul: words.join(' '), rom: romSegs(segs), alt: [], h24: null };
    if (mi === 30) {
      var w2 = [ap, hourW + ' 시', '반'], s2 = [ap, hourW + '시', '반'];
      res.alt.push({ label: 'with 반 (half past)', hangul: w2.join(' '), rom: romSegs(s2) });
    }
    if (mi === 0) {
      var w3 = [ap, hourW + ' 시', '정각'], s3 = [ap, hourW + '시', '정각'];
      res.alt.push({ label: 'with 정각 (exactly, sharp)', hangul: w3.join(' '), rom: romSegs(s3) });
      if (hh === 0) res.alt.push({ label: 'midnight', hangul: '자정', rom: Rom.romanize('자정') });
      if (hh === 12) res.alt.push({ label: 'noon', hangul: '정오', rom: Rom.romanize('정오') });
    }
    var h24 = hh === 0 ? '영' : nativeAdnominal(hh);
    var w4 = [h24 + ' 시'], s4 = [h24 + '시'];
    if (mi) { w4.push(minW + ' 분'); s4.push(minW + '분'); }
    res.h24 = { hangul: w4.join(' '), rom: romSegs(s4) };
    return res;
  }

  // ---- Digit by digit (phone numbers, room numbers, bus numbers) ----
  function digits(input, zero) {
    var s = String(input == null ? '' : input);
    var parts = s.split(/[^0-9]+/).filter(function (p) { return p !== ''; });
    if (!parts.length) fail('EMPTY', 'Type a number such as 010-1234-5678.');
    if (parts.join('').length > 40) fail('TOOBIG', 'Up to 40 digits are supported.');
    var z = zero === 'yeong' ? '영' : '공';
    var hg = [], rm = [];
    parts.forEach(function (p) {
      var w = p.split('').map(function (c) { return c === '0' ? z : SD[+c]; });
      hg.push(w.join(''));
      rm.push(w.map(function (x) { return Rom.romanize(x); }).join('-'));
    });
    return { hangul: hg.join(' '), rom: rm.join(' ') };
  }

  var api = {
    readNumber: readNumber, counter: counter, price: price, date: date, time: time, digits: digits,
    sinoGroups: sinoGroups, nativeStandalone: nativeStandalone, nativeAdnominal: nativeAdnominal,
    COUNTERS: COUNTERS, counterId: counterId, MAXDIGITS: MAXDIGITS
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.KoreanNumbers = api;
})(typeof window !== 'undefined' ? window : this);
