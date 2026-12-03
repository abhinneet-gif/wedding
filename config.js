/* =====================================================================
   THE DIVINE LOTUS GARDEN — INVITATION CONFIGURATION
   ---------------------------------------------------------------------
   This is the only file you need to edit to personalise the invitation.

   • Leave a field as "" (empty) and the invitation shows a clearly
     marked placeholder such as [Groom’s Name] or "To be added".
   • Never put invented details here — only confirmed information.
   • Dates use YYYY-MM-DD. Weekday names are worked out automatically.
   ===================================================================== */

window.INVITATION_CONFIG = {

  /* ---------- Family ---------------------------------------------- */
  family: {
    groomFullName: "",          // e.g. "Full name of the groom"
    brideFullName: "",          // e.g. "Full name of the bride"
    groomParents: "",           // e.g. "Names of the groom’s parents"
    familyName: "",             // e.g. "The ______ Family"
  },

  /* ---------- RSVP ------------------------------------------------ */
  rsvp: {
    name: "",                   // contact person
    phone: "",                  // e.g. "+91 98xxxxxxx" (shown and dialable)
    note: "",                   // optional, e.g. "Kindly confirm by 20 January"
  },

  /* ---------- Ceremonies ------------------------------------------
     time:    free text, e.g. "11:00 am onwards"  ("" → To be added)
     venue:   free text, e.g. "Garden lawn, …"    ("" → To be added)
     mapsUrl: optional Google Maps link — shows a “View on map” link   */
  ceremonies: {
    bhaat:   { date: "2027-02-04", time: "", venue: "", mapsUrl: "" },
    teeka:   { date: "2027-02-07", time: "", venue: "", mapsUrl: "" },
    mehendi: { date: "2027-02-09", time: "", venue: "", mapsUrl: "" },
    wedding: { date: "2027-02-11", time: "", venue: "", mapsUrl: "" },
  },

  /* ---------- Sharing ---------------------------------------------
     url: the public address of the invitation once hosted.
          Leave "" to share whatever address the guest opened.        */
  share: {
    url: "",
    title: "The Divine Lotus Garden — A Wedding Invitation",
    text: "With love from the groom’s family — you are warmly invited to our wedding celebrations, 4–11 February 2027.",
  },

  /* ---------- Music ---------------------------------------------
     The invitation includes its own original instrumental score
     (music.js): tanpura drone, bansuri and soft shehnai phrases, temple
     bells, and a light tabla for Mehendi — each ceremony with its own
     character. It is muted until the guest taps the music button and
     never plays automatically.

     score:  true  → use the built-in score;  false → chimes only
     src:    optional — to use your own recording instead, place an
             original or properly licensed file in /assets and set e.g.
             src: "assets/ambient.mp3" (this replaces the built-in score)
     volume: 0 – 1                                                    */
  music: {
    autoplay: true,
    score: true,
    src: "",
    volume: 0.6,
  },

  /* ---------- Placeholder labels (shown while a field is empty) --- */
  placeholders: {
    groom: "[Groom’s Name]",
    bride: "[Bride’s Name]",
    parents: "[Groom’s Parents & Family]",
    contact: "[Contact Details]",
    tbd: "To be added",
  },

  /* ---------- Screen wording --------------------------------------
     All wording is from the groom’s family. {groom} and {bride} are
     replaced with the names above (or their placeholders).           */
  screens: [
    {
      id: "welcome",
      eyebrow: "From the Groom’s Family, With Love",
      hindi: "कमल वाटिका",
      title: "The Divine Lotus Garden",
      tagline: "Every bloom carries a blessing.",
      cta: "Let the lotus bloom",
      next: "Discover the first bloom",
      panel: {
        heading: "सप्रेम निमंत्रण",
        intro: "With the blessings of our elders, we joyfully invite you to celebrate the wedding of",
        dateText: "4–11 February 2027",
        message: "Your presence will make these celebrations even more beautiful.",
      },
    },
    {
      id: "bhaat",
      ceremony: "bhaat",
      eyebrow: "First Bloom · The Blessings",
      hindi: "भात",
      title: "Bhaat Ceremony",
      tagline: "The warmth of family, in full bloom.",
      cta: "Unveil the Bhaat",
      next: "Discover the next bloom",
      panel: {
        label: "First Bloom",
        heading: "भात समारोह",
        message: "Join us as we celebrate the cherished bonds of family, love, and blessings.",
      },
    },
    {
      id: "teeka-godh",
      ceremony: "teeka",
      eyebrow: "Second Bloom · The Traditions",
      hindi: "टीका एवं गोद",
      title: "Teeka & Godh Ceremony",
      tagline: "Petals of love, blessings from our elders.",
      cta: "Unveil Teeka & Godh",
      next: "Discover the next bloom",
      panel: {
        label: "Second Bloom",
        heading: "टीका एवं गोद समारोह",
        message: "Share in our family’s cherished traditions as blessings surround the couple.",
      },
    },
    {
      id: "mehendi",
      ceremony: "mehendi",
      eyebrow: "Third Bloom · The Colours",
      hindi: "मेहंदी",
      title: "Mehendi Ceremony",
      tagline: "A garden of colour, laughter and love.",
      cta: "Unveil the Mehendi",
      next: "Discover the final bloom",
      panel: {
        label: "Third Bloom",
        heading: "मेहंदी समारोह",
        message: "Join us for an evening of henna, laughter, music, and beautiful memories.",
      },
    },
    {
      id: "wedding",
      ceremony: "wedding",
      eyebrow: "Fourth Bloom · The Union",
      hindi: "शुभ विवाह",
      title: "The Wedding",
      tagline: "Two hearts. Two families. A lifetime together.",
      cta: "Unveil the Wedding",
      next: "A final blessing",
      panel: {
        label: "Fourth Bloom",
        heading: "शुभ विवाह",
        intro: "With the blessings of our elders, we invite you to celebrate the wedding of",
        message: "We look forward to celebrating this beautiful beginning with you.",
      },
    },
    {
      id: "blessings",
      eyebrow: "From the Groom’s Family · With Love",
      hindi: "सप्रेम निमंत्रण",
      title: "Your Presence Is Our Greatest Joy",
      tagline: "Every celebration blossoms brighter with you.",
      cta: "Open our invitation",
      next: "Return to the garden",
      panel: {
        heading: "आप सपरिवार आमंत्रित हैं",
        intro: "With the blessings of our elders, we warmly invite you and your family to celebrate this beautiful new beginning.",
        signoff: "With love and regards,",
      },
    },
  ],
};
