/* Market Trader — automatic festival greetings.
   Dates: 2027 Gujarat public-holiday notification and public holiday calendars.
   Islamic dates are tentative and may shift with moon sighting/local announcements.
   Review/update this calendar each year. */
(function(){
  const fixed=[
    ["01-01","Happy New Year!","Wishing you a year of learning, clarity and wise decisions. — Team Market Trader","✨"],
    ["01-26","Happy Republic Day!","Celebrating the spirit of unity, progress and responsibility. Jai Hind! — Team Market Trader","🇮🇳"],
    ["08-15","Happy Independence Day!","Honouring freedom, unity and the courage to build a brighter future. Jai Hind! — Team Market Trader","🇮🇳"],
    ["10-02","Remembering Mahatma Gandhi","May truth, peace and responsibility guide our actions. — Team Market Trader","🕊️"],
    ["12-25","Merry Christmas!","Wishing you and your loved ones peace, joy and a bright festive season. — Team Market Trader","🎄"]
  ];
  const dates={
    2026:[["12-25","Merry Christmas!","Wishing you and your loved ones peace, joy and a bright festive season. — Team Market Trader","🎄"]],
    2027:[
      ["01-14","Happy Lohri & Makar Sankranti!","May this festive season bring warmth, happiness and new beginnings. — Team Market Trader","🪁"],
      ["01-15","Happy Pongal!","Wishing you prosperity, gratitude and a season of abundance. — Team Market Trader","🌾"],
      ["02-11","Happy Vasant Panchami!","May knowledge, creativity and new opportunities brighten your path. — Team Market Trader","🌼"],
      ["03-06","Happy Maha Shivratri!","May this sacred occasion bring peace, strength and positivity. — Team Market Trader","🙏"],
      ["03-10","Eid Mubarak!","May this occasion bring peace, kindness and happiness to you and your family. — Team Market Trader","🌙"],
      ["03-22","Happy Holika Dahan!","May positivity triumph and new beginnings bring hope. — Team Market Trader","🔥"],
      ["03-23","Happy Holi!","Wishing you a colourful celebration filled with joy, harmony and fresh beginnings. — Team Market Trader","🎨"],
      ["03-26","Good Friday","Wishing you a day of peace, reflection, compassion and hope. — Team Market Trader","🕊️"],
      ["04-07","Happy Gudi Padwa & Ugadi!","May the new year bring wisdom, growth and new opportunities. — Team Market Trader","🌿"],
      ["04-14","Happy Baisakhi!","Wishing you prosperity, gratitude and joyful new beginnings. — Team Market Trader","🌾"],
      ["04-15","Happy Ram Navami!","May your day be filled with peace, courage and goodness. — Team Market Trader","🙏"],
      ["04-19","Happy Mahavir Jayanti!","May the values of truth, compassion and non-violence inspire us all. — Team Market Trader","🕊️"],
      ["05-17","Eid al-Adha Mubarak!","Wishing you and your family peace, generosity and togetherness. — Team Market Trader","🌙"],
      ["05-20","Happy Buddha Purnima!","May wisdom, compassion and mindfulness light your way. — Team Market Trader","🪷"],
      ["06-16","Peaceful Muharram","Wishing everyone a time of reflection, peace and compassion. — Team Market Trader","🌙"],
      ["07-05","Happy Rath Yatra!","May this auspicious occasion bring harmony, hope and happiness. — Team Market Trader","🙏"],
      ["08-15","Happy Independence Day!","Honouring freedom, unity and the courage to build a brighter future. Jai Hind! — Team Market Trader","🇮🇳"],
      ["08-17","Happy Raksha Bandhan!","Celebrating the bonds of care, trust and togetherness. — Team Market Trader","🎀"],
      ["08-25","Happy Janmashtami!","May wisdom, joy and positivity fill your home and heart. — Team Market Trader","🦚"],
      ["09-04","Happy Ganesh Chaturthi!","May Lord Ganesha bless you with wisdom and success in every new beginning. — Team Market Trader","🐘"],
      ["09-12","Happy Onam!","Wishing you a joyful Onam filled with prosperity and togetherness. — Team Market Trader","🌸"],
      ["09-30","Happy Navratri!","May these nine nights bring strength, positivity and new energy. — Team Market Trader","🪔"],
      ["10-09","Happy Dussehra!","May truth, courage and goodness always triumph. — Team Market Trader","🏹"],
      ["10-29","Happy Diwali!","May the festival of lights bring peace, prosperity and brighter possibilities. — Team Market Trader","🪔"],
      ["10-30","Happy Govardhan Puja!","Wishing you gratitude, abundance and happiness. — Team Market Trader","🌼"],
      ["10-31","Happy Bhai Dooj!","Celebrating the bond of love, care and family. — Team Market Trader","❤️"],
      ["11-04","Happy Chhath Puja!","Wishing you and your family health, gratitude and harmony. — Team Market Trader","☀️"],
      ["11-14","Happy Guru Nanak Jayanti!","May the teachings of kindness, equality and service inspire us all. — Team Market Trader","🙏"],
      ["12-25","Merry Christmas!","Wishing you and your loved ones peace, joy and a bright festive season. — Team Market Trader","🎄"]
    ]
  };
  const now=new Date(),year=now.getFullYear(),key=String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
  const list=[...fixed.filter(x=>x[0]===key),...(dates[year]||[]).filter(x=>x[0]===key)];
  if(!list.length)return;
  const [date,title,message,emoji]=list[list.length-1];
  const id="mt-festival-wish-"+year+"-"+date;
  try{if(sessionStorage.getItem(id)==="dismissed")return;}catch(e){}
  const style=document.createElement("style");
  style.textContent=`
  #mt-festival-wish{position:relative;z-index:20;display:flex;align-items:center;justify-content:center;gap:16px;padding:13px 48px 13px 18px;margin:0;background:linear-gradient(100deg,#0b121d,#14233a);color:#fff;border-bottom:3px solid #B7791F;text-align:left;font-family:"Manrope",system-ui,sans-serif}
  #mt-festival-wish .mt-fw-emoji{font-size:30px;line-height:1}
  #mt-festival-wish .mt-fw-copy{max-width:1000px}
  #mt-festival-wish strong{display:block;color:#F4E7C7;font-size:19px;line-height:1.2;margin-bottom:3px}
  #mt-festival-wish p{margin:0;color:#d6e2f1;font-size:15px;line-height:1.35}
  #mt-festival-wish small{display:block;margin-top:4px;color:#93a3b8;letter-spacing:.08em;font-size:10px;font-weight:bold}
  #mt-festival-wish button{position:absolute;right:12px;top:10px;width:30px;height:30px;border:1px solid rgba(255,255,255,.4);border-radius:50%;background:transparent;color:#fff;font-size:20px;cursor:pointer}
  @media(max-width:600px){#mt-festival-wish{justify-content:flex-start;padding:12px 42px 12px 12px;gap:10px}#mt-festival-wish .mt-fw-emoji{font-size:25px}#mt-festival-wish strong{font-size:17px}#mt-festival-wish p{font-size:13px}}
  `;
  const banner=document.createElement("aside");
  banner.id="mt-festival-wish";banner.setAttribute("role","status");banner.setAttribute("aria-label","Market Trader festival greeting");
  const icon=document.createElement("span");icon.className="mt-fw-emoji";icon.setAttribute("aria-hidden","true");icon.textContent=emoji;
  const copy=document.createElement("div");copy.className="mt-fw-copy";
  const heading=document.createElement("strong");heading.textContent=title;
  const paragraph=document.createElement("p");paragraph.textContent=message;
  const brand=document.createElement("small");brand.textContent="MARKET TRADER · LEARN • ANALYSE • GROW";
  copy.append(heading,paragraph,brand);
  const close=document.createElement("button");close.type="button";close.setAttribute("aria-label","Close festival greeting");close.textContent="×";
  close.addEventListener("click",()=>{try{sessionStorage.setItem(id,"dismissed");}catch(e){}banner.remove();});
  banner.append(icon,copy,close);style.id="mt-festival-wish-style";document.head.appendChild(style);
  const mount=()=>{const nav=document.querySelector(".nav");if(nav&&nav.parentNode)nav.parentNode.insertBefore(banner,nav.nextSibling);else document.body.prepend(banner);};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();