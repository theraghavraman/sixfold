// Every word pair in the language games. Add a line, run "npm run pairs", and the pairs that could be mistaken for each
// other are worked out again and written to source/clash.js. tests/pairs.test.js checks the rest.
window.PAIRS={
// a word and its twin. Easy ones first, harder ones from the middle on
same:`big large|small tiny|fast quick|begin start|end finish|happy glad|sad unhappy|angry cross|smart clever|
 scared afraid|shut close|sick ill|gift present|rock stone|shout yell|jump leap|road street|simple easy|
 loud noisy|quiet silent|rich wealthy|odd strange|wet damp|choose pick|repair fix|build construct|help assist|
 speak talk|under below|right correct|wrong mistaken|buy purchase|forest woods|kid child|trip journey|tired weary|
 brave bold|calm peaceful|empty vacant|reply answer|funny amusing|lucky fortunate|famous renowned|enemy foe|hide conceal|
 show reveal|enough sufficient|copy imitate|old ancient|new novel|wide broad|hurry hasten|cap hat|couch sofa|
 store shop|car automobile|cook chef|thief robber|boat ship|bag sack|bucket pail|rug carpet|cab taxi|
 dish plate|bunny rabbit|baby infant|doctor physician|lawyer attorney|job occupation|cash money|prize award|test exam|
 error blunder|idea notion|story tale|song tune|picture image|friend buddy|ocean sea|stream brook|storm tempest|
 stop halt|fall tumble|throw toss|catch capture|pull drag|push shove|join connect|cut slice|hit strike|
 cry weep|laugh chuckle|sleep slumber|rest relax|ask inquire|tell inform|teach instruct|win triumph|need require|
 want desire|keep retain|leave depart|try attempt|use employ|change alter|allow permit|refuse decline|send transmit|
 get obtain|own possess|save rescue|hold grasp|follow pursue|lead guide|watch observe|guess estimate|divide split|
 mix blend|burn scorch|shine gleam|shake tremble|dirty filthy|neat tidy|beautiful gorgeous|ugly hideous|cold chilly|
 cheap inexpensive|hard difficult|sudden abrupt|far distant|whole entire|main chief|usual normal|real genuine|perfect flawless|
 dangerous hazardous|safe secure|polite courteous|lazy idle|curious inquisitive|jealous envious|nervous anxious|cruel brutal|foolish silly|
 ordinary common|important significant|necessary essential|extra additional|final last|first initial|instant immediate|often frequently|almost nearly|
 maybe perhaps|edge border|summit peak|pile heap|crowd throng|fight battle|chance opportunity|danger peril|anger rage|
 joy delight|pain ache|home residence|field meadow|path trail|tool implement|clothes garments|dinner supper|drink beverage|
 medicine remedy|illness disease|injury wound|accident mishap|disaster catastrophe|winner victor|boss manager|worker employee|customer client|
 visitor guest|beginner novice|thin slender|rude impolite|goal objective|strong robust|weak feeble|boring tedious|careful cautious|
 eager keen|brief concise|honest candid|stubborn obstinate|generous lavish|clumsy awkward|scatter disperse|shy timid|rare scarce|
 soothe pacify|puzzle perplex|huge colossal|praise commend|forbid prohibit|gather assemble|hinder impede|expand enlarge|shrink dwindle|
 vague unclear|vivid striking|lengthen prolong|careless negligent|friendly amiable|proud haughty|greedy avaricious|talkative loquacious|wise sagacious|
 hardworking diligent|flexible supple|secret covert|harmful detrimental|temporary transient|trustworthy reliable|sharp acute|tasty delicious|abandon desert|
 accurate precise|admire respect|agree concur|annoy irritate|appear emerge|argue quarrel|assess evaluate|ban outlaw|barren infertile|
 beg plead|blame accuse|bother pester|compel coerce|compete contend|complain grumble|confess admit|conquer defeat|considerate thoughtful|
 cunning crafty|customary traditional|damage impair|decay rot|deceive mislead|dedicated devoted|delay postpone|demolish destroy|describe depict|
 despise loathe|determined resolute|drowsy sleepy|elegant graceful|eliminate remove|encourage inspire|endure withstand|entertain amuse|examine inspect|
 explain clarify|extraordinary remarkable|fair impartial|faithful loyal|fake counterfeit|fatal deadly|fragile delicate|frugal thrifty|gaze stare|
 grief sorrow|hesitate falter|humble modest|hungry famished|ignore neglect|imaginary fictional|imprison jail|invisible unseen|isolated secluded|
 legal lawful|limit restrict|luxurious opulent|mandatory compulsory|mysterious enigmatic|naughty mischievous|noticeable conspicuous|obedient dutiful|obsolete outdated|
 obvious evident|optimistic hopeful|origin source|outcome result|persuade convince|plentiful abundant|poisonous toxic|pollute contaminate|ponder contemplate|
 predict foretell|pretend feign|prevent avert|profitable lucrative|protect shield|punctual prompt|random haphazard|ready prepared|recall remember|
 reckless rash|refuge shelter|regret remorse|reluctant unwilling|repeat reiterate|ridiculous absurd|severe harsh|similar alike|spacious roomy|
 suggest propose|surprised astonished|surround encircle|talent flair|tempt entice|thorough exhaustive|trivial petty|urgent pressing|vanish disappear|
 verify confirm|wither shrivel|yearly annual|zealous fervent`,
// opposites, easy ones first
opposite:`hot cold|big small|up down|day night|open shut|fast slow|happy sad|rich poor|early late|
 empty full|first last|hard soft|heavy light|high low|inside outside|left right|loud quiet|old new|
 push pull|rough smooth|safe dangerous|strong weak|tall short|thick thin|true false|wet dry|win lose|
 wide narrow|buy sell|arrive leave|laugh cry|remember forget|north south|love hate|life death|give take|
 begin end|brave afraid|clean dirty|black white|near far|front back|summer winter|lost found|
 yes no|male female|add subtract|multiply divide|top bottom|above below|before after|always never|more less|
 most least|alive dead|asleep awake|forward backward|beautiful ugly|borrow lend|bright dim|careful careless|catch throw|
 cause effect|ceiling floor|common rare|complex simple|create destroy|dawn dusk|defend attack|hope despair|encourage discourage|
 dull shiny|easy difficult|deep shallow|float sink|friend enemy|question answer|war peace|sweet sour|straight bent|
 sharp blunt|public private|victory defeat|ancient modern|expand shrink|increase reduce|import export|accept refuse|major minor|
 permit forbid|scarce plentiful|humble proud|rigid flexible|east west|entrance exit|succeed fail|genuine fake|famous unknown|
 many few|fact fiction|wise foolish|freeze melt|fresh stale|past future|generous stingy|gentle harsh|giant dwarf|
 innocent guilty|healthy sick|hire fire|vertical horizontal|host guest|legal illegal|include exclude|interesting boring|joy sorrow|
 senior junior|knowledge ignorance|local foreign|loose tight|maximum minimum|merge separate|tidy messy|natural artificial|obey disobey|
 occupied vacant|optimist pessimist|parent child|patient impatient|permanent temporary|pleasure pain|polite rude|positive negative|possible impossible|
 present absent|profit loss|raise lower|reward punishment|same different|shout whisper|sit stand|solid liquid|sunrise sunset|
 teach learn|wild tame|together apart|transparent opaque|trust doubt|useful useless|visible invisible|voluntary compulsory|wealth poverty|
 whole part|winner loser|young elderly|ascend descend|amateur professional|convex concave|admit deny|diligent negligent|eternal fleeting|
 hostile friendly|introvert extrovert|inhale exhale|mature immature|misery bliss|modest boastful|nocturnal diurnal|novice veteran|prologue epilogue|
 advance retreat|dense sparse|stationary mobile|superior inferior|vague precise`,
// two words that make one
join:`sun flower|foot ball|rain coat|tooth brush|book shelf|snow man|star fish|pan cake|butter fly|
 fire wood|note book|sand box|water melon|door bell|key board|lip stick|back pack|cup board|
 grass hopper|jelly fish|air port|bath room|birth day|earth quake|finger nail|gold smith|hair cut|
 wind mill|week end|class mate|eye lash|news paper|pop corn|rail way|sea shell|tea spoon|
 wheel chair|honey moon|straw berry|thunder storm|rain bow|moon light|day dream|night fall|fire place|
 water fall|snow flake|foot print|hand shake|eye brow|ear ring|neck lace|head ache|tooth paste|
 knee cap|back ground|arm chair|bed room|home work|house hold|play ground|cow boy|horse shoe|
 dragon fly|lady bird|bull dog|gold fish|blue berry|black board|green house|pea nut|egg plant|
 cheese burger|oat meal|mush room|grape fruit|pine apple|ship wreck|life guard|light house|sea weed|
 air craft|space ship|motor cycle|type writer|paper back|pass word|cross word|key hole|door step|
 stair case|under ground|over coat|out side|some one|every day|any where|no body|with out|
 what ever|pick pocket|scare crow|pony tail|wall paper|table cloth|dish washer|match box|post card|
 skate board|basket ball|touch down|time table|mid night|after noon|grand mother|friend ship|suit case|
 book mark|ear phone|swim suit|lunch box|sail boat|hill side|farm house|road side|bare foot|
 short cut|quick sand|spot light|sweet heart|tread mill|trust worthy|wheel barrow|fore head|book keeper|
 frame work|land mark|nut shell|tea pot|cup cake|gate way|honey comb|bath tub`,
// themes for Hidden Words, three to seven letters each
hunt:`apple mango lemon grape peach guava papaya melon|tiger zebra camel panda otter lion horse monkey|river ocean desert valley forest island beach|
 table chair shelf couch mirror carpet lamp|green yellow purple orange white silver brown|bread butter cheese honey sugar pepper rice|
 pencil paper ruler eraser school teacher|train plane truck bicycle ferry metro|violin guitar drum flute piano trumpet|
 doctor farmer pilot painter singer baker|winter summer spring autumn monsoon|cricket tennis hockey chess rugby|
 rose lily tulip daisy lotus jasmine orchid|shirt jacket scarf socks gloves skirt|carrot potato onion tomato spinach cabbage|
 eagle parrot pigeon owl crow peacock swan|mango cherry plum banana papaya kiwi|gold silver iron copper steel brass|
 circle square oval cube cone star|india japan france egypt brazil kenya nepal|happy proud calm brave merry eager|
 run jump climb swim throw catch|spoon fork knife plate bowl cup|cloud rain storm snow wind thunder|
 hand foot elbow knee nose finger|father mother sister uncle cousin aunt|monday friday sunday tuesday|
 march april june august may|mercury venus earth mars saturn|walk hop crawl dance skip march|
 salt garlic ginger clove cumin mint|soap towel brush comb razor|hammer nail drill saw wrench|
 milk juice water coffee tea soda|kite doll puzzle ball blocks robot|hotel school temple bank office museum|
 key door window roof wall floor|bee ant beetle moth spider wasp|dolphin whale shark crab squid seal`
};
for(const k in PAIRS)PAIRS[k]=PAIRS[k].replace(/\n\s*/g,'').split('|').map(x=>x.split(' '));
