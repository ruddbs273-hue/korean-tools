var R=require('./romanize.js').romanize, C=require('./tests-cases.js');
var pass=0, fail=[], rows=[];
C.forEach(function(c){var got=R(c[0],c[2]);var ok=got===c[1];if(ok)pass++;else fail.push(c[0]+' expected '+c[1]+' got '+got);rows.push('| '+(c[0]||'(empty)')+' | '+(c[1]||'(empty)')+' | '+(got||'(empty)')+' | '+c[3]+' | '+(ok?'PASS':'FAIL')+' |');});
if(process.argv[2]==='md'){console.log('# 한글→로마자 변환기 시험 보고서\n\n- 규칙: 국립국어원/문화체육관광부 로마자 표기법(고시 제2000-8호)\n- 결과: '+pass+' / '+C.length+' 통과\n- 시험 사례 중 official = 표기법 규정에 실린 예시, common = 같은 규칙을 적용하는 일상 단어. 기댓값은 규칙에 따라 손으로 적었고 코드로 만들지 않았어요.\n\n| 입력 | 기댓값 | 결과 | 구분 | 판정 |\n|---|---|---|---|---|\n'+rows.join('\n'));}
else console.log(pass+'/'+C.length+(fail.length?'\n'+fail.join('\n'):''));
process.exit(fail.length?1:0);