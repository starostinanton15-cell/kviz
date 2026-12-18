import base64,sys
s=open('src.html',encoding='utf-8').read()
for k,f in [('EXO_CYR','exo2-cyr'),('EXO_LAT','exo2-lat'),('EXOI_CYR','exo2i-cyr'),('EXOI_LAT','exo2i-lat')]:
    s=s.replace('%%'+k+'%%','data:font/woff2;base64,'+base64.b64encode(open('fonts/'+f+'.woff2','rb').read()).decode())
open('rali.html','w',encoding='utf-8').write(s)
