/**
 * Personal Space Data — Edit this file anytime to add books, reviews, series, games, or writing notes.
 */
window.PERSONAL_DATA = {
  books: [
    // --- READ ---
    {
      title: "The First Law Trilogy",
      author: "Joe Abercrombie",
      status: "read",
      statusLabel: "Read",
      isbn: "9780575077850",
      note: "" // Add your short thoughts/rating here anytime
    },
    {
      title: "Best Served Cold",
      author: "Joe Abercrombie",
      status: "read",
      statusLabel: "Read",
      isbn: "9780316044967",
      note: ""
    },
    {
      title: "Dune (Books I & II)",
      author: "Frank Herbert",
      status: "read",
      statusLabel: "Read",
      isbn: "9780441172665",
      note: "Dune & Dune Messiah"
    },
    {
      title: "Red Rising Trilogy",
      author: "Pierce Brown",
      status: "read",
      statusLabel: "Read",
      isbn: "9780345539786",
      note: ""
    },
    {
      title: "Kings of the Wyld",
      author: "Nicholas Eames",
      status: "read",
      statusLabel: "Read",
      isbn: "9780316362474",
      note: ""
    },
    {
      title: "1984",
      author: "George Orwell",
      status: "read",
      statusLabel: "Read",
      isbn: "9780451524935",
      olid: "OL26636184M",
      note: ""
    },
    {
      title: "Animal Farm",
      author: "George Orwell",
      status: "read",
      statusLabel: "Read",
      isbn: "9780451526342",
      olid: "OL7577246M",
      note: ""
    },
    {
      title: "Great Expectations",
      author: "Charles Dickens",
      status: "read",
      statusLabel: "Read",
      isbn: "9780141439563",
      olid: "OL43721591M",
      note: ""
    },
    {
      title: "Dharmayoddha Kalki: Avatar of Vishnu",
      author: "Kevin Missal",
      status: "read",
      statusLabel: "Read",
      isbn: "9788193503300",
      note: "Kalki Trilogy · Book 1"
    },

    // --- CURRENTLY READING ---
    {
      title: "Crime and Punishment",
      author: "Fyodor Dostoevsky",
      status: "reading",
      statusLabel: "Reading",
      isbn: "9780099981909",
      note: ""
    },
    {
      title: "The Way of Kings",
      author: "Brandon Sanderson",
      status: "reading",
      statusLabel: "Reading",
      isbn: "9780765365279",
      note: ""
    },

    // --- UP NEXT ---
    {
      title: "Dungeon Crawler Carl",
      author: "Matt Dinniman",
      status: "upnext",
      statusLabel: "Up Next",
      isbn: "9798217287161",
      olid: "OL60638628M",
      note: ""
    },
    {
      title: "Mistborn: The Final Empire",
      author: "Brandon Sanderson",
      status: "upnext",
      statusLabel: "Up Next",
      isbn: "9780765311788",
      note: ""
    },
    {
      title: "Assassin's Apprentice",
      author: "Robin Hobb",
      status: "upnext",
      statusLabel: "Up Next",
      isbn: "9780553573398",
      note: ""
    }
  ],

  series: [
    { title: "Fullmetal Alchemist: Brotherhood", kind: "Anime", pinned: true, note: "" },
    { title: "Naruto", kind: "Anime", pinned: true, note: "" },
    { title: "Star Wars", kind: "Sci-Fi Saga", pinned: true, note: "" }
  ],

  games: [
    { title: "The Witcher 3: Wild Hunt", genre: "Action RPG", note: "" },
    { title: "Cyberpunk 2077", genre: "Action RPG", note: "" },
    { title: "Clair Obscur: Expedition 33", genre: "Turn-Based RPG", note: "" },
    { title: "The Last of Us Part II", genre: "Story Action", note: "" },
    { title: "Minecraft", genre: "Sandbox", note: "" },
    { title: "Valorant", genre: "Tactical FPS", note: "" }
  ],

  // Poems (add new poems directly to this list anytime)
  poems: [
    {
      title: "रंग और यारी (Holi)",
      lang: "hi",
      tag: "Hindi Poetry",
      lines: [
        "उतरे थे आज यारो के संग,",
        "खेलने हम खूब सारे रंग,",
        "चिलचिलाती गर्मी हो या कड़कती धूप,",
        "लेकिन पैचान में नहीं आ रहा था किसी का रूप।",
        "झूम उठा माहोल गीत और गुलाल से,",
        "लगा रहे थे सभी ठुमके कमाल के,",
        "लाल पीला हरा या हो गुलाबी,",
        "नाचे ऐसा मानो अंदाज हो नवाबी,",
        "शीतल जल से जो ठंडक जो आई,",
        "कर दिया हमारे चेहरे की सफाई,",
        "चर्चा में आए नाम अनेक,",
        "जिन्हे रंग नहीं लगा सका कोई भी एक,",
        "इससे पहले कुछ भी हम कह सके,",
        "मज़बूत कंधो पर उठा लिया हमें,",
        "मीठी ठंडाई से हमने अपनी प्यास बुझाई,",
        "वरना पता नही कितने देर और खेलते भाई,"
      ]
    }
  ],

  // Open expandable shelves for adding your own writing, quotes, or tinkering logs later
  openSlots: [
    {
      kicker: "STORIES & WORLD-BUILDING",
      title: "Fiction & Fantasy Drafts",
      body: "Space reserved for short story drafts, lore notes, or chapter links."
    },
    {
      kicker: "NOTES & QUOTES",
      title: "Lines & Ideas Worth Keeping",
      body: "Space reserved for memorable passages from books, series, or late-night thoughts."
    },
    {
      kicker: "PHOTOGRAPHY & MEMORIES",
      title: "Campus & Travel Snaps",
      body: "Space reserved for favorite photos between Jaipur, Pune, and campus events."
    }
  ]
};
