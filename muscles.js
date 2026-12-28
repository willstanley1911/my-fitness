/* Works out which muscles an exercise trains, from its name and category.
   Numbers are shares: 1 = main muscle, 0.5 = helping muscle. The first matching rule wins. */
const MUSCLE={chest:'Chest',fdelt:'Front shoulders',rdelt:'Rear shoulders',biceps:'Biceps',triceps:'Triceps',forearm:'Forearms',abs:'Abs',obliques:'Obliques',traps:'Traps',mid:'Upper back',lats:'Lats',low:'Lower back',glutes:'Glutes',quads:'Quads',hams:'Hamstrings',adductors:'Inner thighs',calves:'Calves'};
/* drawing part -> muscle, for each side of the body. A list names each shape of a part in turn */
const PART={front:{chest:'chest',obliques:'obliques',abs:'abs',biceps:'biceps',triceps:'triceps',trapezius:'traps',deltoids:'fdelt',adductors:'adductors',quadriceps:'quads',calves:'calves',forearm:'forearm'},
 back:{trapezius:'traps',deltoids:'rdelt','upper-back':['mid','lats','mid','mid','mid','lats'],triceps:'triceps','lower-back':'low',forearm:'forearm',gluteal:'glutes',adductors:'adductors',hamstring:'hams',calves:'calves'}};
const CAT={
 biceps:['Biceps',{biceps:1,forearm:.4},['Barbell curl','Dumbbell curl','Hammer curl','Preacher curl','Cable curl','Incline dumbbell curl','EZ bar curl','Concentration curl','Reverse curl','Chin ups']],
 triceps:['Triceps',{triceps:1},['Tricep pushdown','Rope pushdown','Skull crushers','Overhead tricep extension','Dips','Assisted dips','Bench dips','Tricep kickback','Close grip bench press','Diamond press ups']],
 back:['Back',{mid:1,lats:.8,rdelt:.5,biceps:.5,traps:.3},['Seated cable row','Bent over row','Single arm dumbbell row','Chest supported row','Machine row','T-bar row','Inverted row','Deadlift','Rack pull','Back extension','Good morning','Face pulls']],
 lats:['Lats',{lats:1,mid:.4,biceps:.5,forearm:.3},['Lat pulldown','Close grip pulldown','Reverse grip pulldown','Straight arm pulldown','Pull ups','Assisted pull ups','Chin ups','Dumbbell pullover']],
 chest:['Chest',{chest:1,fdelt:.4,triceps:.4},['Bench press','Dumbbell bench press','Incline bench press','Incline dumbbell press','Decline bench press','Chest press machine','Cable fly','Pec deck','Dumbbell fly','Press ups','Chest dips']],
 legs:['Legs',{quads:1,glutes:.6,hams:.6,calves:.3},['Squat','Leg press','Romanian deadlift','Leg extension','Leg curl','Calf raise','Lunges','Hip thrust','Hack squat','Goblet squat','Front squat','Bulgarian split squat','Step ups','Seated leg curl','Seated calf raise','Hip abduction','Hip adduction','Glute kickback','Wall sit']],
 cardio:['Cardio',{quads:.7,hams:.6,calves:.7,glutes:.4},['Treadmill','Incline walk','Exercise bike','Rowing machine','Cross trainer','Stairmaster','Outdoor run','Spin class','Ski machine','Swimming','Skipping','Boxing','Battle ropes']],
 shoulders:['Shoulders',{fdelt:1,rdelt:.5,triceps:.4,traps:.3},['Shoulder press','Dumbbell shoulder press','Shoulder press machine','Arnold press','Lateral raise','Cable lateral raise','Front raise','Rear delt fly','Reverse pec deck','Upright row','Shrugs']],
 core:['Core',{abs:1,obliques:.5},['Plank','Side plank','Hollow hold','Crunches','Cable crunch','Sit ups','Hanging leg raise','Lying leg raise','Russian twist','Bicycle crunch','Mountain climbers','Dead bug','Ab wheel rollout']],
 other:['Other',{},['Kettlebell swing','Farmer’s walk','Burpees','Dead hang','Sled push','Thrusters','Box jumps']]};
const CARDIO=[
 [/battle|\bropes\b/,{fdelt:1,abs:.6,forearm:.6,lats:.5,quads:.3}],[/\bski(?!p)/,{lats:1,triceps:.7,abs:.6,mid:.4,hams:.3}],
 [/row/,{lats:.9,mid:1,quads:.7,hams:.6,low:.5,biceps:.4}],[/bike|cycl|spin/,{quads:1,hams:.5,calves:.5,glutes:.5}],
 [/stair|step|climb/,{glutes:1,quads:1,calves:.7,hams:.5}],[/swim/,{lats:1,mid:.5,fdelt:.7,rdelt:.6,triceps:.5,abs:.4,quads:.4}],
 [/skip|rope/,{calves:1,quads:.5,fdelt:.3}],[/cross ?trainer|ellip/,{quads:.8,glutes:.6,hams:.6,calves:.4,lats:.3,chest:.3}],[/box/,{fdelt:1,triceps:.5,abs:.5,calves:.4}],
 [/run|tread|jog|sprint|walk|hike/,{calves:1,quads:.8,hams:.8,glutes:.6}]];
const RULES=[
 [/chest dip/,{chest:1,triceps:.8,fdelt:.4}],[/dead ?hang/,{forearm:1,lats:.4}],[/wall ?sit/,{quads:1,glutes:.4}],[/sled|prowler/,{quads:1,glutes:.8,calves:.6,hams:.5}],[/box jump/,{quads:1,glutes:.8,calves:.6,hams:.4}],[/diamond/,{triceps:1,chest:.7,fdelt:.4}],[/kettlebell clean/,{glutes:.8,hams:.6,fdelt:.5}],
 [/leg curl|hamstring|nordic/,{hams:1,calves:.3}],[/leg ext|quad ext/,{quads:1}],[/calf|calves/,{calves:1}],
 [/adduct|inner thigh/,{adductors:1}],[/abduct|glute|hip thrust|bridge/,{glutes:1,hams:.5}],
 [/romanian|\brdl|stiff|good morning/,{hams:1,glutes:.7,low:.7}],[/swing/,{glutes:1,hams:.8,low:.5,fdelt:.3}],
 [/dead ?lift|rack pull/,{low:1,hams:.8,glutes:.8,traps:.6,mid:.5,lats:.4,forearm:.5,quads:.3}],
 [/leg press|hack/,{quads:1,glutes:.5,hams:.3}],[/lunge|split squat|step.?up/,{quads:1,glutes:.8,hams:.5}],
 [/squat|leg day/,{quads:1,glutes:.7,hams:.4,adductors:.4,low:.3}],[/burpee|thruster/,{quads:.8,chest:.6,fdelt:.7,triceps:.5,abs:.5}],
 [/farmer/,{forearm:1,traps:.7,abs:.4}],[/wrist|forearm/,{forearm:1}],[/hammer|reverse curl|zottman/,{biceps:1,forearm:.8}],
 [/shrug/,{traps:1,forearm:.3}],[/face pull|rear delt|reverse (cable )?fly|reverse pec/,{rdelt:1,mid:.7,traps:.5}],
 [/lateral|side raise|lat raise/,{fdelt:.9,rdelt:.7,traps:.3}],[/front raise/,{fdelt:1}],[/upright row/,{traps:1,fdelt:.7,rdelt:.4}],
 [/russian|oblique|bicycle|side bend|wood ?chop|side plank/,{obliques:1,abs:.5}],[/plank|crunch|sit.?up|leg raise|knee raise|\babs?\b|roll ?out|ab wheel|hollow|mountain climb|dead bug|flutter/,{abs:1,obliques:.4}],
 [/back ext|hyperext|superman/,{low:1,glutes:.5,hams:.4}],[/(close|narrow).?grip.*(bench|press)/,{triceps:1,chest:.6,fdelt:.4}],
 [/\bdips?\b/,{triceps:1,chest:.8,fdelt:.4}],[/skull|push.?down|tricep|french press|kick ?back/,{triceps:1}],
 [/pull.?over|straight.?arm/,{lats:1,chest:.3,triceps:.3}],[/shoulder|overhead press|\bohp\b|military|arnold|push press/,{fdelt:1,triceps:.5,rdelt:.3,traps:.3}],
 [/pull.?ups?\b|chin.?up|pull.?down/,{lats:1,mid:.4,biceps:.5,forearm:.3,rdelt:.3}],[/\brows?\b/,{mid:1,lats:.8,rdelt:.5,biceps:.5,traps:.3}],
 [/curl/,{biceps:1,forearm:.4}],[/fly|flye|pec|crossover/,{chest:1,fdelt:.4}],
 [/bench|chest|press.?up|push.?up/,{chest:1,fdelt:.4,triceps:.4}]];
function musclesFor(cat,name){const n=String(name||'').toLowerCase();
 if(cat==='legs'&&/kick ?back/.test(n))return{glutes:1,hams:.4};
 return((cat==='cardio'?CARDIO:RULES).find(r=>r[0].test(n))||[0,CAT[cat]?.[1]||{}])[1]}
/* yellow at 1 set, red from 10 */
const heat=n=>{const t=Math.max(0,Math.min(1,(n-1)/9)),S=[[255,225,74],[255,146,38],[240,40,30]],i=t<.5?0:1,f=t*2-i;return`rgb(${S[i].map((v,j)=>Math.round(v+(S[i+1][j]-v)*f))})`};
/* ---------- how each exercise is measured ----------
   reps: kg and reps. hold: seconds only. carry: kg and seconds. assist: kg of help and reps, where less help is better. cardio: minutes, distance, kcal, heart rate */
const kind=e=>{const n=String(e.name||'').toLowerCase();return e.cat==='cardio'?'cardio':/assist/.test(n)?'assist':/farmer|carry|carries|suitcase|yoke|sled|prowler/.test(n)?'carry':
 /plank|wall ?sit|dead ?hang|\bl.?sit\b|\bholds?\b|isometric|battle ?rope/.test(n)&&!/tap|jack|row|up.?down|drag/.test(n)?'hold':'reps'};
const byTime=e=>/hold|carry/.test(kind(e));
/* what the distance box holds. Rowers, ski machines and pools count metres */
const dist=e=>{const n=String(e.name||'').toLowerCase();return/stair|step|climb ?mill/.test(n)?'steps':/skip|rope|box|hiit|circuit|class|danc|aerobic|zumba|yoga|pilates/.test(n)?'':/\brow|swim|\bski/.test(n)?'m':'km'};
/* a word on what to type, where it is easy to get wrong */
function tip(e){const n=String(e.name||'').toLowerCase(),k=kind(e),one=/single|one.?arm|lunge|split squat|step.?up|concentration|kick ?back|dead bug|bicycle|side plank|mountain/.test(n),db=!/barbell/.test(n)&&(/dumbbell|hammer|arnold|lateral|front raise|\bfly|concentration|kick ?back|lunge|split squat|step.?up/.test(n)&&!/cable|machine|pullover|glute/.test(n));
 if(k==='cardio')return'Fill in whichever ones you have.';
 if(k==='hold')return'Tap Start to time it, or type the seconds.'+(one?' Time one side.':'');
 if(k==='carry')return(/sled|prowler/.test(n)?'Type the weight on the sled.':'Type the weight you hold in each hand.')+' Tap Start to time it, or type the seconds.';
 if(k==='assist')return'Type how many kg the machine helps you by. Less help is better, so that is what counts as a PR.';
 if(/press.?up|push.?up|pull.?up|chin.?up|\bdips?\b|burpee|sit.?up|crunch(?!.*cable)|leg raise|knee raise|mountain|dead bug|roll ?out|inverted|box jump/.test(n)&&!/cable|machine/.test(n))return'Leave the weight blank, or type any extra you added.'+(one?' Count reps on one side.':'');
 return[db?'Type the weight of one dumbbell.':/bench press|barbell|deadlift|\bsquat|good morning|rack pull|skull|bent over|ez bar/.test(n)&&!/goblet|hack|dumbbell/.test(n)?'Include the bar, usually 20 kg.':'',one?'Count reps on one side.':''].filter(Boolean).join(' ')||'Leave the weight blank for bodyweight.'}
