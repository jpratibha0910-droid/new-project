/**
 * Personalize every text, photo, passcode, and audio setting here.
 * Swap the photo paths in `assets/` with your own pictures anytime.
 */
export const BIRTHDAY_CONFIG = {
  passcode: "2167",
  recipientName: "My Love",
  senderName: "Forever Yours",
  waxSealMonogram: "♡",

  intro: {
    touchPrompt: "Touch the blossom",
    passcodeTitle: "For you, my love",
    passcodeSubtitle: "Enter our secret code",
    wrongCodeHint: "Not quite — try again",
    secondTouchPrompt: "Touch the blossom",
    noteGreeting: "Hey Love,",
    noteBody: "I know this isn’t an ordinary birthday gift…",
    noteClosing: "But I made this just for you.",
    noteContinueLabel: "Open your delivery",
  },

  envelope: {
    deliveryLabel: "SPECIAL DELIVERY FOR",
    scrollToOpen: "scroll to open",
    openButtonLabel: "Open envelope",
    cardHeading: "Happy Birthday",
    cardSubline: "YOU ARE SO LOVED & CELEBRATED",
    scrollMore: "scroll, there’s more",
  },

  notecard: {
    header: "my favourite human",
    photo: "assets/photo-1.jpg",
    photoAlt: "Two friends smiling together in black t-shirts under warm glowing lights",
    lines: [
      "thank you for every 2am talk,",
      "every inside joke & every hug.",
      "life is so much brighter with",
      "you in it, today & always ♡",
    ],
    signature: "love you forever, yours always",
  },

  polaroids: {
    leftPhoto: "assets/photo-2.jpg",
    leftAlt: "Adorable childhood baby photo in a white polka-dot bear outfit",
    leftCaption: "more nights like this",
    rightPhoto: "assets/photo-3.jpg",
    rightAlt: "Sweet childhood photo wearing a pink striped cap and blue dress",
    rightCaption: "my favourite chaos",
    sideNote: "us, obviously",
    doodleWord: "xo",
    cutoutWord: "MEMORIES",
  },

  stamp: {
    topLeft: "SPECIAL DELIVERY",
    topRight: "∞",
    message: "to the one who makes every ordinary day feel like a celebration",
    photo: "assets/photo-4.jpg",
    photoAlt: "Two best friends smiling brightly together in sunlit school blazers",
    footer: "FIRST CLASS LOVE",
  },

  audio: {
    // Plays the main chorus loop of "Addicted to You" (falls back to built-in melody if missing).
    customTrackUrl: "assets/addicted-to-you.mp3",
  },
};
