/* Works out which muscles an exercise trains, from its name and category.
   Numbers are shares: 1 = main muscle, 0.5 = helping muscle. The first matching rule wins. */
const MUSCLE={chest:'Chest',fdelt:'Front shoulders',rdelt:'Rear shoulders',biceps:'Biceps',triceps:'Triceps',forearm:'Forearms',abs:'Abs',obliques:'Obliques',traps:'Traps',lats:'Upper back',low:'Lower back',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',adductors:'Inner thighs',calves:'Calves'};
/* drawing part -> muscle, for each side of the body */
const PART={front:{chest:'chest',obliques:'obliques',abs:'abs',biceps:'biceps',triceps:'triceps',trapezius:'traps',deltoids:'fdelt',adductors:'adductors',quadriceps:'quads',calves:'calves',forearm:'forearm'},
 back:{trapezius:'traps',deltoids:'rdelt','upper-back':'lats',triceps:'triceps','lower-back':'low',forearm:'forearm',gluteal:'glutes',adductors:'adductors',hamstring:'hams',calves:'calves'}};
const CAT={
 biceps:['Biceps',{biceps:1,forearm:.4},['Barbell curl','Dumbbell curl','Hammer curl','Preacher curl','Cable curl','Incline dumbbell curl']],
 triceps:['Triceps',{triceps:1},['Tricep pushdown','Skull crushers','Overhead tricep extension','Dips','Close grip bench press']],
 back:['Back',{lats:1,traps:.5,rdelt:.4,biceps:.4},['Lat pulldown','Pull ups','Seated cable row','Bent over row','Deadlift','Face pulls']],
 chest:['Chest',{chest:1,fdelt:.4,triceps:.4},['Bench press','Incline dumbbell press','Chest press machine','Cable fly','Press ups']],
 legs:['Legs',{quads:1,glutes:.6,hams:.6,calves:.3},['Squat','Leg press','Romanian deadlift','Leg extension','Leg curl','Calf raise','Lunges']],
 cardio:['Cardio',{quads:.7,hams:.6,calves:.7,glutes:.4},['Treadmill','Exercise bike','Rowing machine','Cross trainer','Stairmaster']],
 shoulders:['Shoulders',{fdelt:1,rdelt:.5,triceps:.4,traps:.3},['Shoulder press','Lateral raise','Front raise','Rear delt fly','Shrugs']],
 core:['Core',{abs:1,obliques:.5},['Plank','Cable crunch','Hanging leg raise','Russian twist']],
 other:['Other',{},['Kettlebell swing','Farmer’s walk','Burpees']]};
const CARDIO=[
 [/row/,{lats:1,quads:.7,hams:.6,low:.5,biceps:.4}],[/bike|cycl|spin/,{quads:1,hams:.5,calves:.5,glutes:.5}],
 [/stair|step|climb/,{glutes:1,quads:1,calves:.7,hams:.5}],[/swim/,{lats:1,fdelt:.7,rdelt:.6,triceps:.5,abs:.4,quads:.4}],
 [/skip|rope/,{calves:1,quads:.5,fdelt:.3}],[/cross ?trainer|ellip/,{quads:.8,glutes:.6,hams:.6,calves:.4,lats:.3,chest:.3}],[/box/,{fdelt:1,triceps:.5,abs:.5,calves:.4}],
 [/run|tread|jog|sprint|walk|hike/,{calves:1,quads:.8,hams:.8,glutes:.6}]];
const RULES=[
 [/leg curl|hamstring|nordic/,{hams:1,calves:.3}],[/leg ext|quad ext/,{quads:1}],[/calf|calves/,{calves:1}],
 [/adduct|inner thigh/,{adductors:1}],[/abduct|glute|hip thrust|bridge/,{glutes:1,hams:.5}],
 [/romanian|\brdl|stiff|good morning/,{hams:1,glutes:.7,low:.7}],[/swing/,{glutes:1,hams:.8,low:.5,fdelt:.3}],
 [/dead ?lift|rack pull/,{low:1,hams:.8,glutes:.8,traps:.6,lats:.5,forearm:.5,quads:.3}],
 [/leg press|hack/,{quads:1,glutes:.5,hams:.3}],[/lunge|split squat|step.?up/,{quads:1,glutes:.8,hams:.5}],
 [/squat|leg day/,{quads:1,glutes:.7,hams:.4,adductors:.4,low:.3}],[/burpee|thruster/,{quads:.8,chest:.6,fdelt:.7,triceps:.5,abs:.5}],
 [/farmer/,{forearm:1,traps:.7,abs:.4}],[/wrist|forearm/,{forearm:1}],[/hammer|reverse curl|zottman/,{biceps:1,forearm:.8}],
 [/shrug/,{traps:1,forearm:.3}],[/face pull|rear delt|reverse (cable )?fly|reverse pec/,{rdelt:1,traps:.5,lats:.3}],
 [/lateral|side raise|lat raise/,{fdelt:.9,rdelt:.7,traps:.3}],[/front raise/,{fdelt:1}],[/upright row/,{traps:1,fdelt:.7,rdelt:.4}],
 [/russian|oblique|side bend|wood ?chop|side plank/,{obliques:1,abs:.5}],[/plank|crunch|sit.?up|leg raise|knee raise|\babs?\b|roll ?out|hollow/,{abs:1,obliques:.4}],
 [/back ext|hyperext|superman/,{low:1,glutes:.5,hams:.4}],[/(close|narrow).?grip.*(bench|press)/,{triceps:1,chest:.6,fdelt:.4}],
 [/\bdips?\b/,{triceps:1,chest:.8,fdelt:.4}],[/skull|push.?down|tricep|french press|kick ?back/,{triceps:1}],
 [/pull.?over/,{lats:1,chest:.5}],[/shoulder|overhead press|\bohp\b|military|arnold|push press/,{fdelt:1,triceps:.5,rdelt:.3,traps:.3}],
 [/pull.?ups?\b|chin.?up|pull.?down/,{lats:1,biceps:.5,forearm:.3,rdelt:.3}],[/\brows?\b/,{lats:1,traps:.5,rdelt:.5,biceps:.5}],
 [/curl/,{biceps:1,forearm:.4}],[/fly|flye|pec|crossover/,{chest:1,fdelt:.4}],
 [/bench|chest|press.?up|push.?up/,{chest:1,fdelt:.4,triceps:.4}]];
function musclesFor(cat,name){const n=String(name||'').toLowerCase();
 if(cat==='legs'&&/kick ?back/.test(n))return{glutes:1,hams:.4};
 return((cat==='cardio'?CARDIO:RULES).find(r=>r[0].test(n))||[0,CAT[cat]?.[1]||{}])[1]}
/* yellow at 1 set, red from 10 */
const heat=n=>{const t=Math.max(0,Math.min(1,(n-1)/9)),S=[[255,225,74],[255,146,38],[240,40,30]],i=t<.5?0:1,f=t*2-i;return`rgb(${S[i].map((v,j)=>Math.round(v+(S[i+1][j]-v)*f))})`};
