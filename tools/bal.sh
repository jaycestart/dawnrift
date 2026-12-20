#!/bin/bash
# 10 챔피언의 모든 조합 32경기를 네 갈래로 나눠 돌린다: bash tools/bal.sh 난이도 씨앗
D=${1:-1};S=${2:-5}
for k in 0 1 2 3; do node tools/simtest.mjs 8 $D x $S $((k*8)) > shots/bal$k.txt & done; wait
python - <<'P'
import re,collections
c=collections.OrderedDict();w=[0,0];t=[]
for k in range(4):
    for l in open(f'shots/bal{k}.txt',encoding='utf8'):
        if l.startswith('경기'): t+=[float(x) for x in re.findall(r'\d+\.\d',l.split('평균')[0])]
        elif l.startswith('승 '):
            a=re.findall(r'\d+',l);w[0]+=int(a[0]);w[1]+=int(a[1]);print(l.strip())
        else:
            n=l.split()[0];c.setdefault(n,[]).append([float(x) for x in re.findall(r'\d+\.?\d*',l)])
print('시간',min(t),max(t),sum(t)/len(t),'승',w)
for n,v in c.items():
    m=[sum(x[i] for x in v)/4 for i in range(12)];print(n,f'승률 {m[0]:.0f}% KDA {m[1]:.1f}/{m[2]:.1f}/{m[3]:.1f} cs {m[4]:.0f} 골드 {m[5]:.0f} 딜 {m[6]:.0f} Lv {m[7]:.1f} QWER',*[round(x) for x in m[8:12]])
P
