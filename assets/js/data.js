/* Synapse Slots game catalogue.
   Demo launch URLs are retained from the supplied source file. */
(() => {
  const inspired = id => `https://marketingdemo.stg-uk.inspiredvirgo.com/tpi-game/marketing?parentredirect=false&rgsId=virgo&igpId=demo&brandId=marketing&skinId=default&gameId=${id}&channelType=mobile&presentType=HTML5&secureToken=sampleToken&playerId=*&accountId=*&localeCode=en-GB&currencyCode=XXX&IGG_currency=XXX&IGG_language=en-GB&IGG_channel=mobile&IGG_token=sampleToken&IGG_jurisdiction=GB&IGG_homeUrl=https://inseinc.com`;
  window.SYNAPSE_GAMES = [
    {name:"Neon Nights",season:"Year-round",key:"synapse-neon-nights",symbol:"✦",tag:"NEW",art:"linear-gradient(145deg,#ff4fa3,#1a1040)",url:"games/neon-nights.html",cover:"games/assets/neon-nights/cover.svg",provider:"Synapse Originals"},
    {name:"Cyber Pharaoh",season:"Year-round",key:"synapse-cyber-pharaoh",symbol:"☥",tag:"NEW",art:"linear-gradient(145deg,#f4c84c,#3a1c55)",url:"games/cyber-pharaoh.html",cover:"games/assets/cyber-pharaoh/cover.svg",provider:"Synapse Originals"},
    {name:"Lucky Lanterns",season:"Year-round",key:"synapse-lucky-lanterns",symbol:"❖",tag:"NEW",art:"linear-gradient(145deg,#e8483f,#3d0d1c)",url:"games/lucky-lanterns.html",cover:"games/assets/lucky-lanterns/cover.svg",provider:"Synapse Originals"},
    {name:"Deep Synapse",season:"Year-round",key:"synapse-deep-synapse",symbol:"✺",tag:"NEW",art:"linear-gradient(145deg,#35d9d1,#0a1a3d)",url:"games/deep-synapse.html",cover:"games/assets/deep-synapse/cover.svg",provider:"Synapse Originals"},
    {name:"Stardust Express",season:"Year-round",key:"synapse-stardust-express",symbol:"☄",tag:"NEW",art:"linear-gradient(145deg,#7184da,#120f33)",url:"games/stardust-express.html",cover:"games/assets/stardust-express/cover.svg",provider:"Synapse Originals"},
    {name:"Pirots 5",season:"Year-round",key:"pirots5",symbol:"☠",tag:"NEW",art:"linear-gradient(145deg,#2c8ab7,#14214d)",url:"https://gamelauncher-stage.contentmedia.eu/1.0/game/?gameid=10266&operatorid=44&mode=demo&currency=EUR&device=desktop&token=EUR_1597926622061&language=en_gb&xdm=0",provider:"ELK Studios"},
    {name:"Hand of Anubis",season:"Year-round",key:"hand-of-anubis",symbol:"𓂀",tag:"NEW",art:"linear-gradient(145deg,#d9a83b,#492b0c)",url:"https://static-live.hacksawgaming.com/3068/1.6.3/index.html?language=en&channel=mobile&gameid=3068&mode=2&token=123131&lobbyurl=https%3A%2F%2Fwww.hacksawgaming.com&currency=EUR&partner=demo&env=https://rgs-demo.hacksawgaming.com/api&realmoneyenv=https://rgs-demo.hacksawgaming.com/api&disabledfullscreen=true",provider:"Hacksaw Gaming"},
    {name:"Golden Winner Grand Chance",season:"Year-round",key:"IGG_goldenwinnergrandchance94",symbol:"✦",tag:"HOT",art:"linear-gradient(145deg,#f4c84c,#80410d)"},
    {name:"Reel King Grand Chance",season:"Year-round",key:"IGG_reelkinggrandchance94",symbol:"♛",tag:"HOT",art:"linear-gradient(145deg,#a77cff,#35205e)"},
    {name:"Big Fishing Net Fortune",season:"Year-round",key:"IGG_bigfishingnetfortune94",symbol:"♧",art:"linear-gradient(145deg,#35d9d1,#104d61)"},
    {name:"Gold Cash Free Spins Two",season:"Year-round",key:"IGG_goldcashfreespinstwo94",symbol:"▤",art:"linear-gradient(145deg,#58d68d,#164c35)"},
    {name:"Golden Winner Bonus Cherries",season:"Year-round",key:"IGG_goldenwinnerbonuscherries94",symbol:"🍒",tag:"HOT",art:"linear-gradient(145deg,#fa5c79,#59162e)"},
    {name:"The Great Egg-scape",season:"Easter",key:"IGG_thegreateggscape94",symbol:"◇",tag:"NEW",art:"linear-gradient(145deg,#b7e875,#39754b)"},
    {name:"Bigger Piggy Christmas Bank 3 Reeler",season:"Christmas",key:"IGG_biggerpiggychristmasbank3reeler94",symbol:"🐷",art:"linear-gradient(145deg,#f39cbd,#742e65)"},
    {name:"Cops 'n' Robbers Grand Chance Christmas",season:"Christmas",key:"IGG_copsnrobbersgrandchancechristmas94",symbol:"★",art:"linear-gradient(145deg,#5284ed,#172e67)"},
    {name:"Golden Winner Grand Chance Christmas",season:"Christmas",key:"IGG_goldenwinnergrandchancechristmas94",symbol:"🎁",tag:"HOT",art:"linear-gradient(145deg,#ef5365,#155b42)"},
    {name:"Wolf It Up! Again Christmas",season:"Christmas",key:"IGG_wolfitupagainchristmas94",symbol:"☾",art:"linear-gradient(145deg,#7184da,#202b60)"},
    {name:"Kong It Up! Large Christmas",season:"Christmas",key:"IGG_kongituplargechristmas94",symbol:"🎄",art:"linear-gradient(145deg,#39a879,#123c35)"},
    {name:"Kong It Up! Gorilla Spinner",season:"Year-round",key:"IGG_kongitupgorillaspinner94",symbol:"◉",art:"linear-gradient(145deg,#f28a45,#652c19)"},
    {name:"Wolf It Up! Howlin' Wheel",season:"Year-round",key:"IGG_wolfitupagainhowlinwheel94",symbol:"☾",art:"linear-gradient(145deg,#6975c4,#22234d)"},
    {name:"Cops 'n' Robbers Bigger Big Money Unleashed",season:"Year-round",key:"IGG_copsnrobbersbiggerbigmoneyunleashed94",symbol:"★",art:"linear-gradient(145deg,#4d86dc,#182b58)"},
    {name:"Bigger Piggy Bank Squeal Wheel",season:"Year-round",key:"IGG_biggerpiggybanksquealwheel94",symbol:"🐷",art:"linear-gradient(145deg,#ed9abd,#692f62)"},
    {name:"Golden Winner Grand Chance Rising",season:"Year-round",key:"IGG_goldenwinnergrandchancerising94",symbol:"✧",art:"linear-gradient(145deg,#f5c64c,#84430e)"},
    {name:"Apollo Legends of Olympus",season:"Year-round",key:"IGG_apollolegendsofolympus94",symbol:"☀",art:"linear-gradient(145deg,#ffbd55,#7e360d)"},
    {name:"Bigger Thanksgiving Bank",season:"Autumn",key:"IGG_biggerthanksgivingbank94",symbol:"❧",art:"linear-gradient(145deg,#d88b45,#592b19)"},
    {name:"Halloween Golden Winner Grand Chance",season:"Halloween",key:"IGG_halloweengoldenwinnergrandchance94",symbol:"☠",art:"linear-gradient(145deg,#ff8739,#38204d)"},
    {name:"Bigger Piggy Halloween Bank",season:"Halloween",key:"IGG_biggerpiggyhalloweenbank94",symbol:"🐷",art:"linear-gradient(145deg,#ee874c,#54204d)"},
    {name:"Werewolf It Up! Again",season:"Halloween",key:"IGG_werewolfitupagain94",symbol:"☾",art:"linear-gradient(145deg,#7a83c8,#242044)"},
    {name:"Franken-Kong It Up! Large",season:"Halloween",key:"IGG_frankenkongituplarge92",symbol:"ϟ",art:"linear-gradient(145deg,#8bd56b,#1d4b37)"}
  ];
  window.SYNAPSE_INSPIRED_URL = inspired;
})();