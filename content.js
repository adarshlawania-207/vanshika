/* ============================================================
   CONTENT — edit everything here. Nothing else needs touching.
   Lines marked  top: true  appear in the gold "Best of Aduu"
   section at the top of the page (and get a ⭐ badge in the deck).
   ============================================================ */

(function (w) {
  "use strict";

  /* ---------- what Aduu says when you tap him ---------- */
  w.ADUU_SAYS = [
    "Tum aa gayi, ab site complete lag rahi hai 💕",
    "Ek kiss udhaar de do, badle mein poora din de dunga 💋",
    "Tumhara naam lete hi mera mood full charge ho jaata hai ⚡",
    "Kya tum meri favourite notification banogi? 📱💗",
    "Bas ek smile — meri poori list ka kaam ho jaayega 😊",
    "Aduu ka dil bachpan se tumhare naam pe registered hai 🫶",
    "Tumse pyaar karna meri aadat hai, aur main isse chhodna nahi chahta 💘"
  ];

  /* ---------- the pickup lines ---------- */
  w.PICKUP_LINES = [
    { text: "Tumse pyaar karna meri aadat hai, aur main isse chhodna nahi chahta.", top: true },
    { text: "Tumse baat karke lagta hai, maine free ka therapy session le liya.", top: true },
    { text: "Main tumhe 'perfect' nahi kehta — tum usse better ho, tum meri ho.", top: true },
    { text: "Meri zindagi ka best notification tum ho.", top: true },
    { text: "Tum meri 'ek aur baat' ho jo kabhi khatam nahi hoti.", top: true },
    { text: "Agar main chand hoon, tum wo roshni ho jisse chand bhi chand lagta hai.", top: true },

    { text: "Tum bin mera din waise hi hai jaise chai bin subah — adhoora." },
    { text: "Tumhari smile dekh ke lagta hai, meri saari duayein ek saath qubool ho gayi." },
    { text: "Agar tum WhatsApp ho, toh main notification sound hoon — bas tumhare liye bajta hoon." },
    { text: "Mera dil tumhare naam ka EMI hai — har mahine pyaar ki installment." },
    { text: "Tum 'good morning' bolo toh mera alarm bhi sharma jaye." },
    { text: "Meri playlist mein sirf do gaane hain — 'tum' aur 'tumhari yaad'." },
    { text: "Mujhe Google Maps ki zarurat nahi — tumhari yaad seedha ghar le jaati hai." },
    { text: "Agar pyaar karna exam hota, main top karta — tumhare naam se." },
    { text: "Tumhari hansi ka copyright le loon? Main use roz play karta hoon." },
    { text: "Tumse milne ke baad mera 'single' status permanently expired ho gaya." },
    { text: "Tum mere dil ki wifi ho — password sirf mere paas hai." },
    { text: "Tumhara naam lete hi mera mood 'full charge' ho jaata hai." },
    { text: "Main tumhe kabhi 'time pass' nahi kahunga — tum mera lifetime pass ho." },
    { text: "Tumse door hoke pata chala — 'missing' sirf report nahi, feeling bhi hoti hai." },
    { text: "Meri duaon mein ek line tumhare naam ki fix hai." },
    { text: "Tumhari ek 'hmm' pe main poora paragraph likh sakta hoon." },
    { text: "Mujhe tumhari aadat lag gayi hai — doctor ne bhi mana kar diya chhodne se." },
    { text: "Tum 'good night' bolo toh lagta hai din ka best part ab shuru hua." },
    { text: "Tumse baat karte hue lagta hai, main apni favourite jagah pe hoon." },
    { text: "Tumhari smile mera ringtone hoti, toh main phone kabhi band hi na karta." },
    { text: "Main tumse pyaar nahi karta — main tumse pyaar ka poora course karta hoon." },
    { text: "Tumse milke samajh aaya — 'forever' sirf ek word nahi hota." },
    { text: "Tumhari baaton mein wo nasha hai jo coffee mein nahi." },
    { text: "Mera har plan tumse shuru hota hai aur tumhari 'haan' pe khatam." },
    { text: "Tum 'sorry' mat bolo — tumhare liye mera gussa bhi do minute ka hota hai." },
    { text: "Tumhari ek smile ke liye main poora din 'good boy' ban jaata hoon." },
    { text: "Meri favourite jagah? Tumhare aas-paas ka koi bhi corner." },
    { text: "Tum meri life ki wo line ho jo main baar baar padhna chahta hoon." },
    { text: "Tumse milne se pehle main theek tha; ab main sirf tumhare saath theek hoon." },
    { text: "Mera dil tumhare naam ka permanent address hai — koi second option nahi." },
    { text: "Tumse baat karte hue din chhota lagta hai, aur raat bahut lambi." },
    { text: "Main tumhe roz choose karta hoon, bina kisi second thought ke." },
    { text: "Tum meri wo dua ho jo maine kabhi maangi nahi, par hamesha chahi thi." },
    { text: "Agar pyaar ki spelling poochhi jaaye, main tumhara naam likh dunga." }
  ];

  /* ---------- curious questions (tap a card to open Aduu's answer) ----------
     Make these TRUE for you two — that's what makes her smile. */
  w.QUESTIONS = [
    {
      q: "Tumhe mujhme sabse pehle kya pasand aaya?",
      a: "Tumhari hansi. Baaki sab uske baad dikha — aur uske baad sab pasand aata chala gaya."
    },
    {
      q: "Humara konsa din tum dobara jeena chahoge?",
      a: "Wo din jab humne bina kisi plan ke poora din saath bitaya. Na time dekha, na duniya."
    },
    {
      q: "Main kya karti hoon jo tumhe loved feel karata hai?",
      a: "Tumhara 'khaana kha liya?' — chhoti si line hai, par poora din theek kar deti hai."
    },
    {
      q: "Tum mujhe sabse zyada kab miss karte ho?",
      a: "Jab phone silent ho aur notification tumhara na ho. Uss waqt pata chalta hai, aadat kya hoti hai."
    },
    {
      q: "Koi cheez jo tumne mujhe kabhi batayi nahi?",
      a: "Main tumhari baaton ke screenshots rakhta hoon. Bura din ho toh wahi padh leta hoon."
    },
    {
      q: "Agar aaj raat hum kahin bhi ja sakein, toh kahan?",
      a: "Kisi bhi chhat pe — chai, thandi hawa, aur bina kisi ki nazar."
    },
    {
      q: "Tum mujhpe itna sure kaise ho?",
      a: "Tumhare saath 'sure' hone ka sawaal hi nahi uthta. Ye answer bhi nahi hai, bas sach hai."
    },
    {
      q: "Meri aawaz mein tumhe sabse achha kya lagta hai?",
      a: "Jab tum 'Aduu' bolti ho. Wo tone alag hi hoti hai — wo sirf mere liye hai."
    },
    {
      q: "Aaj se dus saal baad tum kya chahte ho?",
      a: "Wahi chai, wahi shaam, wahi tum. Bas ghar bada ho jaaye, aadat wahi rahe."
    },
    {
      q: "Ek line mein hum — kya hain hum?",
      a: "Wo do log jo ek dusre ke boring din ko bhi yaad rakhne layak bana dete hain."
    }
  ];

  /* ---------- the kiss button at the bottom ---------- */
  w.KISS_MESSAGES = [
    "Ek kiss, kyunki tum ye deserve karti ho 💋",
    "Ye kiss tumhare 'Aduu' ki taraf se 💗",
    "Aur ek — kyunki count kabhi poora nahi hota 💋",
    "Tumhare liye ek extra, bina wajah ke 💞",
    "Ye wali kiss sirf aaj ke liye nahi, har din ke liye 💋"
  ];

  /* ---------- names on the page ---------- */
  w.HER_NAME = "Vanshika";
  w.MY_NAME = "Aduu";

})(typeof window !== "undefined" ? window : this);
